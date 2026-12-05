"use client";
// Lưu file MP3 của giáo trình NGAY TRÊN ĐIỆN THOẠI (IndexedDB) để nghe trong từng bài.
// File không được tải lên máy chủ hay chia sẻ cho ai: chỉ người dùng tự chọn file của mình.

export type BookKind = "gt" | "bt"; // gt = sách giáo khoa (giáo trình), bt = sách bài tập

export interface AudioMeta {
  key: string;
  level: number;
  book: BookKind;
  lesson: number; // 0 = phần mở đầu; 99 = đề thi thử
  track: number;
  name: string;
  size: number;
  addedAt: number;
}

interface AudioRecord extends AudioMeta {
  blob: Blob;
}

const DB = "zwxkt-audio";
const STORE = "files";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("no-indexeddb"));
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const s = db.createObjectStore(STORE, { keyPath: "key" });
        s.createIndex("lesson", ["level", "lesson"]);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> {
  return open().then(
    (db) =>
      new Promise<T | undefined>((resolve, reject) => {
        const t = db.transaction(STORE, mode);
        const s = t.objectStore(STORE);
        const r = fn(s);
        t.oncomplete = () => resolve(r ? (r.result as T) : undefined);
        t.onerror = () => reject(t.error);
        t.onabort = () => reject(t.error);
      }),
  );
}

/** Đọc số bài và số track từ tên file, ví dụ "03-2.mp3" → bài 3, track 2 */
export function parseTrackName(fileName: string): { lesson: number; track: number } | null {
  const base = fileName.split("/").pop()!.replace(/\.[a-z0-9]+$/i, "");
  if (/模拟|thi thử|mock/i.test(base)) return { lesson: 99, track: 1 };
  const m = base.match(/^(?:bai|bài|lesson|L)?\s*(\d{1,2})\s*[-_.\s]\s*(\d{1,2})(?!\d)/i);
  if (m) return { lesson: Number(m[1]), track: Number(m[2]) };
  const m2 = base.match(/^(?:bai|bài|lesson|L)?\s*(\d{1,2})(?!\d)/i);
  if (m2) return { lesson: Number(m2[1]), track: 0 };
  return null;
}

export async function importFiles(
  files: File[],
  level: number,
  book: BookKind,
  onProgress?: (done: number, total: number) => void,
): Promise<{ saved: number; skipped: string[] }> {
  const skipped: string[] = [];
  let saved = 0;
  let i = 0;
  for (const f of files) {
    i++;
    const parsed = parseTrackName(f.name);
    if (!parsed || !/audio|mpeg|mp3|m4a|aac|wav/i.test(f.type || f.name)) {
      skipped.push(f.name);
      onProgress?.(i, files.length);
      continue;
    }
    const rec: AudioRecord = {
      key: `${level}|${book}|${parsed.lesson}|${parsed.track}`,
      level,
      book,
      lesson: parsed.lesson,
      track: parsed.track,
      name: f.name,
      size: f.size,
      addedAt: Date.now(),
      blob: f,
    };
    await tx("readwrite", (s) => s.put(rec));
    saved++;
    onProgress?.(i, files.length);
  }
  return { saved, skipped };
}

export async function listAudio(level?: number): Promise<AudioMeta[]> {
  const all = ((await tx<AudioRecord[]>("readonly", (s) => s.getAll())) ?? []) as AudioRecord[];
  return all
    .filter((r) => level === undefined || r.level === level)
    .map(({ blob: _blob, ...meta }) => {
      void _blob;
      return meta;
    })
    .sort((a, b) => a.level - b.level || a.book.localeCompare(b.book) || a.lesson - b.lesson || a.track - b.track);
}

export async function getAudioBlob(key: string): Promise<Blob | null> {
  const r = (await tx<AudioRecord>("readonly", (s) => s.get(key))) as AudioRecord | undefined;
  return r?.blob ?? null;
}

export async function deleteAudio(filter: { level: number; book?: BookKind }): Promise<number> {
  const metas = (await listAudio(filter.level)).filter((m) => !filter.book || m.book === filter.book);
  for (const m of metas) await tx("readwrite", (s) => s.delete(m.key));
  return metas.length;
}

export async function storageEstimate(): Promise<{ usage: number; quota: number } | null> {
  try {
    const e = await navigator.storage?.estimate?.();
    if (!e) return null;
    return { usage: e.usage ?? 0, quota: e.quota ?? 0 };
  } catch {
    return null;
  }
}

/** Xin trình duyệt giữ dữ liệu lâu dài (tránh bị xoá khi máy thiếu dung lượng) */
export async function requestPersist() {
  try {
    await navigator.storage?.persist?.();
  } catch {
    /* bỏ qua */
  }
}

export function formatMB(bytes: number) {
  return `${(bytes / 1024 / 1024).toFixed(bytes > 100 * 1024 * 1024 ? 0 : 1)} MB`;
}
