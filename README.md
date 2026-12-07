# 中文小课堂 – AI Chinese Speaking Buddy

Website luyện nói tiếng Trung với gia sư AI, dành cho người Việt mới bắt đầu (ưu tiên người trung niên, dùng trên điện thoại).

**Chi phí: 0 đồng.** Web chạy trên Vercel (miễn phí), AI dùng Google Gemini (gói miễn phí), giọng nói dùng tính năng có sẵn của điện thoại.

---

## HƯỚNG DẪN ĐƯA WEB LÊN MẠNG (khoảng 20–30 phút, làm trên máy tính)

### Bước 1 – Lấy khoá AI miễn phí (Google Gemini)
1. Mở https://aistudio.google.com/apikey và đăng nhập bằng tài khoản Gmail.
2. Bấm **Create API key** (Tạo khoá API). Nếu được hỏi chọn dự án, chọn dự án mặc định hoặc tạo mới.
3. Sao chép dãy ký tự bắt đầu bằng `AIza…` và lưu tạm vào ghi chú. **Không gửi khoá này cho ai.**
4. Không cần nhập thẻ, không cần nạp tiền. Gói miễn phí có giới hạn số lượt mỗi phút/ngày — một người luyện mỗi ngày thường đủ dùng.

> (Tuỳ chọn, nên làm) Khoá dự phòng **Groq** — cũng miễn phí, không cần thẻ: https://console.groq.com/keys → **Create API Key**. Khi Gemini hết lượt, web tự chuyển sang Groq.

### Bước 2 – Đưa mã nguồn lên GitHub
1. Tạo tài khoản miễn phí tại https://github.com (nếu chưa có).
2. Bấm dấu **+** góc trên bên phải → **New repository**. Đặt tên, ví dụ `hoc-tieng-trung`, chọn **Private**, bấm **Create repository**.
3. Trên trang vừa tạo, bấm dòng chữ **uploading an existing file**.
4. Giải nén file `.zip`, mở thư mục `zhongwen-xiaoketang`, **chọn tất cả file và thư mục bên trong** rồi kéo thả vào trang GitHub. Chờ tải xong, bấm **Commit changes**.

### Bước 3 – Đưa web lên Vercel và lấy đường link
1. Mở https://vercel.com → **Sign Up** → chọn **Continue with GitHub** (gói Hobby, miễn phí).
2. Bấm **Add New… → Project**, chọn kho `hoc-tieng-trung` → **Import**.
3. Mở mục **Environment Variables**, thêm:
   - Name: `GEMINI_API_KEY` — Value: khoá `AIza…` ở Bước 1
   - (nếu có) Name: `GROQ_API_KEY` — Value: khoá Groq
4. Bấm **Deploy**, chờ 1–2 phút. Vercel cho bạn đường link dạng `https://hoc-tieng-trung-xxxx.vercel.app`.

### Bước 4 – Cài lên iPhone của mẹ
1. Mở đường link bằng **Safari** trên iPhone.
2. Bấm nút **Chia sẻ** (hình vuông có mũi tên) → **Thêm vào MH chính**. Web sẽ có biểu tượng như một ứng dụng.
3. Lần đầu luyện nói, iPhone hỏi quyền micro → chọn **Cho phép**.
4. Nếu micro không nghe được: vào **Cài đặt → Cài đặt chung → Bàn phím → bật “Đọc chính tả”**, và **Cài đặt → Safari → Micro → Cho phép**.
5. Nếu AI chỉ hiện chữ mà không đọc: **Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Trung** và tải một giọng đọc (ví dụ Tingting).

### (Tuỳ chọn) Đặt mã truy cập
Nếu sợ người lạ có link dùng hết lượt miễn phí: trên Vercel vào **Settings → Environment Variables**, thêm `ACCESS_CODE` = một mã bất kỳ (ví dụ `me2026`), rồi **Redeploy**. Trên điện thoại, vào **Cài đặt** của web, nhập mã đó một lần.

---

## Giáo trình HSK

- Mục **Giáo trình HSK**: đủ HSK 1–6 (146 bài) theo đúng thứ tự bài của *Giáo trình chuẩn HSK*. Mỗi bài có từ vựng (giản/phồn thể, pinyin, nghĩa, câu ví dụ), ngữ pháp, mẫu hỏi–đáp, **luyện nghe 4 dạng** (nghe từ chọn nghĩa, nghe câu chọn chữ, nghe hỏi chọn trả lời, nghe hội thoại ngắn) và **luyện nói với AI theo đúng bài**.
- **Trang chủ kiểu Duolingo**: bản đồ bài học zig-zag cho HSK 1–6. Mỗi bài gồm các nút ~6 từ mới → 🎧 Luyện nghe (4 dạng nghe) → ✍️ Luyện tập câu → 🏆 Ôn cả bài. **Không khoá bài**, học vượt thoải mái; nút/bài/cấp chưa học hiển thị không màu, đã học mới có màu.
- **Màn học từng nút**: thẻ TỪ MỚI (câu mẫu tô sáng + ngữ pháp liên quan) → câu hỏi nghe/nghĩa/chữ → điền từ vào câu → mẫu ngữ pháp → sắp xếp câu → chọn pinyin. Đáp án đúng tô **xanh lá**, đáp án chọn sai tô **đỏ** (không dùng icon ✓/✗), có âm thanh (tắt được trong Cài đặt), câu sai được hỏi lại 1 lần cuối lượt. Mỗi màn làm bài gọn trong một màn hình điện thoại.
- **Chuỗi ngày học + mục tiêu ngày** tính bằng số phần học (1/2/3/5 phần, chỉnh trong Cài đặt); không dùng XP.
- **UI Color & Style Guide v2.4 (Modern · Friendly · Soft Glass)**: Navy `#0B1529` · Blue `#4F7FD6` · Sky `#8EC8FF` · Mint `#55C8A2` · Amber `#F7B844` · Pink `#FF9BB3` · Lavender `#B8A3F2`; nền BG Cream `#FFF6EC`, Surface 2 `#F4FAFF`, Glass `rgba(255,255,255,0.7)`; màu ngữ nghĩa Success `#55C8A2` · Warning `#F7B844` · Info `#4F7FD6` · Error `#F04452` · Learning `#B8A3F2`. Nút chính dùng gradient xanh `#8EC8FF → #4F7FD6`. Token trong `src/app/globals.css` (`@theme`, `.glass`, `.card-gradient`, `.btn-primary`…), màu từng cấp HSK trong `src/lib/level-theme.ts`.
- **Font**: Be Vietnam Pro (giao diện), Noto Sans SC (tiếng Trung), **LXGW WenKai** viết tay cho lời chào/động viên. Font viết tay chỉ chứa các chữ trong `src/lib/hand-phrases.ts` (≈11KB); thêm câu mới thì chạy `npm run font:hand`. Giấy phép SIL OFL ở `public/fonts/`.
- **Linh vật Trúc Trúc (竹竹)** — gấu trúc 3D đội nón lá (vui vẻ, tự tin, suy nghĩ, học bài, hoàn thành, thích thú, ngạc nhiên, nghỉ ngơi, luyện nghe, học online, luyện nói, đạt thành tích, dáng đứng) ở `public/brand/panda/`; **bộ icon 3D** (chức năng, huy hiệu HSK 1–6, chủ đề, tiện ích) ở `public/brand/icons/`. Thanh tab dùng icon nét theo design system.
- **Luyện giao tiếp** (gọi điện với cô giáo Trúc Trúc): nền xanh trời pastel, vòng tròn mint + sóng âm theo giọng nói, phụ đề trong thẻ kính, hàng nút tròn Nói chậm · Giải thích · Nói lại · Tắt micro · Kết thúc.
- **Học từ vựng**: phần chính là từ vựng HSK 1–6 theo từng bài; chủ đề đời sống là phần phụ.
- Tab **📚 Học qua câu** (mặc định khi mở bài): học từng nhóm 4 từ — nghĩa → câu mẫu có tô sáng từ mới → ngữ pháp liên quan → điền từ vào câu → xem mẫu ngữ pháp → tự xếp câu theo mẫu.
- Tab **🎯 Luyện tập**: 8 dạng bài (nhìn chữ chọn nghĩa, nghe nghĩa chọn chữ, chọn pinyin, điền từ vào câu, sắp xếp thành câu, chọn câu đúng ngữ pháp, dịch Việt → Trung, hỏi – đáp), mỗi lượt 10 câu, có giải thích và *Làm lại câu sai*.
- **File MP3 của sách**: vào *Giáo trình HSK → File nghe của sách*, chọn cấp + loại sách, chọn các file MP3 trên điện thoại. Web tự xếp theo tên file (`03-2.mp3` → Bài 3, phần 2). File chỉ lưu trên điện thoại (IndexedDB), không tải lên mạng.
- Câu ví dụ, giải thích ngữ pháp và bài nghe do web tự soạn; không sao chép nội dung sách. Dữ liệu nằm trong `scripts/hsk/hsk*.txt`, tạo lại bằng `node --experimental-strip-types scripts/build-hsk.mjs`.
- HSK 4–6: đang soạn.

## Tính năng

| Phân hệ | Nội dung |
|---|---|
| **Luyện nói với AI** (ưu tiên số 1) | 4 chế độ: Trò chuyện tự do, Theo tình huống (12 tình huống), Có hướng dẫn, Phản xạ nhanh. AI nói trước, nghe người học, phân loại câu trả lời (A–E), sửa lỗi có chọn lọc (câu đã nói → câu đúng + pinyin + nghĩa + giải thích + câu luyện thêm), gợi ý từ khi bí, hỏi lại khi nghe không rõ. Nghe lại, nói chậm, tạm dừng, gõ chữ khi micro lỗi. Báo cáo sau mỗi buổi. |
| **Học từ vựng** | 197 từ / 13 chủ đề, có giản thể, phồn thể, pinyin, từ loại, nghĩa, câu ví dụ (pinyin + nghĩa), nghe phát âm. Thẻ lật, đánh dấu nhớ/chưa nhớ, tìm kiếm, lọc. |
| **Luyện đặt câu** | Sắp xếp câu, điền từ, chọn câu đúng, dịch Việt→Trung, tự đặt câu (AI chấm), nói thành câu bằng micro. Có giải thích ngữ pháp. |
| **Ôn tập** | Lặp lại ngắt quãng (Mới học / Đang ghi nhớ / Đã nhớ / Cần ôn tập), bài ôn hằng ngày, lỗi cần ôn, chủ đề còn yếu. Từ hay quên được đưa vào hội thoại AI. |
| **Lộ trình** | 4 giai đoạn, 19 bài, có bài Pinyin & thanh điệu. |
| **Tiến độ** | Từ đã học/đã nhớ, chuỗi ngày, phút luyện nói, số buổi, chủ đề hoàn thành, lỗi thường gặp, biểu đồ theo tuần, **Khả năng giao tiếp** theo 6 tiêu chí (ghi rõ “Chưa đủ dữ liệu”, không tạo điểm giả). |

## Kiến trúc

```
src/
  app/                 Giao diện (Next.js App Router) + API
    api/tutor          AI gia sư: mở đầu, trả lời, gợi ý, báo cáo
    api/sentence-check AI chấm câu
    api/status         Cho biết AI đã kết nối chưa (không lộ khoá)
  lib/ai/              Lớp AI – Gemini, Groq, Claude; tự chuyển khi một bên lỗi/hết lượt
  lib/ai/tutor.ts      Lời dặn (system prompt) của AI Tutor + kiểm tra dữ liệu AI trả về
  lib/speech/          Lớp giọng nói (nhận diện + đọc). Đổi nhà cung cấp tại speech/index.ts
  lib/chinese.ts       Pinyin + chuyển giản/phồn thể (chạy trên máy, không dùng AI)
  lib/store.ts         Lưu dữ liệu học (localStorage). Thay bằng Supabase chỉ cần sửa file này
  lib/srs.ts           Ôn tập ngắt quãng
  data/                Từ vựng, tình huống, bài tập, lộ trình
scripts/               Sinh dữ liệu từ vựng (node --experimental-strip-types scripts/build-vocab.mjs)
```

- Khoá API chỉ nằm ở máy chủ (biến môi trường), không có trong mã giao diện.
- Không lưu âm thanh. Hội thoại (dạng chữ) và tiến độ lưu trên điện thoại.

## Chạy thử trên máy tính (cho người biết lập trình)

```bash
npm install
cp .env.example .env.local   # điền GEMINI_API_KEY
npm run dev                  # mở http://localhost:3000
```

## Giới hạn hiện tại
- Dữ liệu lưu trên từng điện thoại (chưa có đăng nhập/đồng bộ nhiều máy). Có nút Sao lưu/Khôi phục trong Cài đặt.
- Hội thoại theo lượt (nói xong mới đến lượt AI), không ngắt lời AI giữa chừng.
- Chất lượng nhận diện và giọng đọc phụ thuộc điện thoại (iPhone: iOS 14.5+, Safari).
- Gói miễn phí có giới hạn lượt; khi hết, web báo “AI đã dùng hết lượt miễn phí tạm thời”.

## 📞 Gọi điện với cô giáo (thời gian thực)

Mục **Luyện nói → Gọi điện với cô giáo** (và nút trong tab “Nói” của từng bài HSK): nói chuyện liên tục như gọi điện, dùng Gemini Live API (gói miễn phí, cùng `GEMINI_API_KEY`).

- Máy chủ (`/api/live-token`) chỉ tạo **vé dùng một lần** (ephemeral token) đã khoá sẵn lời dặn cho cô giáo; điện thoại kết nối thẳng tới Google qua WebSocket. Khoá API không bao giờ gửi xuống điện thoại.
- Có phụ đề chữ Hán + pinyin, nút “Nói chậm / Giải thích bằng tiếng Việt / Nói lại”, chọn cấp độ và giọng; cô giáo “nhớ” bài đang học, từ hay quên, lỗi gần đây và tóm tắt các buổi trước. Kết thúc cuộc gọi sẽ có báo cáo như buổi luyện nói thường.
- Biến tuỳ chọn: `GEMINI_LIVE_MODEL` (mặc định `gemini-3.1-flash-live-preview`).
- Ý tưởng kiến trúc tham khảo [ThirtyTutors](https://github.com/wiss84/thirtytutors) (PolyForm Noncommercial); mã trong web này được viết mới, không sao chép mã của dự án đó.
