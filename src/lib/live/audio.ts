"use client";
// Âm thanh cho cuộc gọi: micro (16 kHz PCM) và phát giọng cô giáo (24 kHz PCM).
// Dùng MỘT AudioContext cho cả hai để iPhone Safari mở khoá âm thanh trong lần chạm đầu tiên.

export function bytesToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = "";
  const CH = 0x8000;
  for (let i = 0; i < bytes.length; i += CH) bin += String.fromCharCode(...bytes.subarray(i, i + CH));
  return btoa(bin);
}

function base64ToInt16(b64: string): Int16Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Int16Array(bytes.buffer, 0, Math.floor(bytes.length / 2));
}

export class LiveAudio {
  ctx: AudioContext;
  private stream: MediaStream | null = null;
  private node: AudioWorkletNode | null = null;
  private src: MediaStreamAudioSourceNode | null = null;
  private out: GainNode;
  readonly analyser: AnalyserNode;
  private nextAt = 0;
  private playing = new Set<AudioBufferSourceNode>();
  private lastEnd = 0;
  onChunk: ((b64: string, peak: number) => void) | null = null;

  constructor() {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AC();
    this.out = this.ctx.createGain();
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 512;
    this.out.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
  }

  /** Gọi trong lúc người dùng chạm nút (iPhone yêu cầu) */
  async start() {
    if (this.ctx.state === "suspended") await this.ctx.resume();
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
    });
    await this.ctx.audioWorklet.addModule("/live-mic-worklet.js");
    this.src = this.ctx.createMediaStreamSource(this.stream);
    this.node = new AudioWorkletNode(this.ctx, "mic-capture");
    this.node.port.onmessage = (e: MessageEvent<{ pcm: ArrayBuffer; peak: number }>) => {
      this.onChunk?.(bytesToBase64(e.data.pcm), e.data.peak);
    };
    // nối qua gain = 0 để worklet luôn chạy mà không phát tiếng micro ra loa
    const mute = this.ctx.createGain();
    mute.gain.value = 0;
    this.src.connect(this.node);
    this.node.connect(mute);
    mute.connect(this.ctx.destination);
  }

  /** Cô giáo đang nói (hoặc vừa nói xong chưa tới 0,4 giây) */
  get speaking() {
    return this.playing.size > 0 || this.ctx.currentTime < this.lastEnd + 0.4;
  }

  play(b64: string, rate = 24000) {
    const pcm = base64ToInt16(b64);
    if (!pcm.length) return;
    const buf = this.ctx.createBuffer(1, pcm.length, rate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < pcm.length; i++) ch[i] = pcm[i] / 32768;
    const node = this.ctx.createBufferSource();
    node.buffer = buf;
    node.connect(this.out);
    const at = Math.max(this.ctx.currentTime + 0.04, this.nextAt);
    node.start(at);
    this.nextAt = at + buf.duration;
    this.lastEnd = this.nextAt;
    this.playing.add(node);
    node.onended = () => this.playing.delete(node);
  }

  /** Người học ngắt lời → dừng ngay phần cô giáo đang nói */
  interrupt() {
    for (const n of this.playing) {
      try {
        n.stop();
      } catch {
        /* đã dừng */
      }
    }
    this.playing.clear();
    this.nextAt = 0;
    this.lastEnd = 0;
  }

  /** Mức âm lượng giọng cô giáo 0–1 để làm hiệu ứng nhân vật */
  level(): number {
    const arr = new Uint8Array(this.analyser.fftSize);
    this.analyser.getByteTimeDomainData(arr);
    let sum = 0;
    for (const v of arr) sum += Math.abs(v - 128);
    return Math.min(1, sum / arr.length / 30);
  }

  async close() {
    this.interrupt();
    this.node?.port.close();
    this.node?.disconnect();
    this.src?.disconnect();
    this.stream?.getTracks().forEach((t) => t.stop());
    try {
      await this.ctx.close();
    } catch {
      /* bỏ qua */
    }
  }
}
