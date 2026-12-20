# 🐉 SHADOW DRAGON: NGŨ NGUYÊN CHIẾN

Game đối kháng 2D điều khiển bằng **Bàn tay qua Webcam** (MediaPipe HandLandmarker) kết hợp chế độ **Bàn phím** dự phòng (`[K]`). Hỗ trợ **Đánh Đơn (Vượt Ải 3 Chương × 9 Quái)** và **Đánh Đôi (Solo 2 Người)** với cốt truyện truyện tranh, thoại tự động trước trận, 25 kỹ năng VFX riêng biệt, chấm hạng `SS–C` và hiệu ứng âm thanh thật.

---

## 🚀 Cách Mở Game Nhanh
- **1-Click (Windows):** Nháy đúp file **`Play_Shadow_Dragon.bat`**.
- **Chạy từ VS Code / Terminal:** Chạy `python no_cache_server.py 8765` rồi mở `http://localhost:8765`.

> **Phím tiện ích:** **`K`** (Đổi Webcam CV / Bàn phím) · **`V`** (Ẩn/Hiện Camera) · **`M`** (Bật/Tắt tiếng) · **`🔴 Quay Video`** (Lưu video thao tác).

---

## 🎮 Hai Chế Độ Chơi & Cốt Truyện Truyện Tranh
- **Đánh Đơn (Vượt Ải 3 Chương):**
  - **Truyện tranh mở đầu (4 trang/Rồng)**, **truyện chuyển chương** và **hồi kết riêng (2 trang/Rồng)** chạy chữ từng ký tự theo khung comic.
  - **Đối thoại tự động 3 câu trước trận** (không cần ra cử chỉ) giải thích rõ mâu thuẫn giữa từng Rồng và 9 Quái vật thần thoại.
  - **Màn chuyển giao 3 quái/chương:** Quái bị hạ bị rạch **vết cào 3 móng từ trên xuống**, khi sang chương mới trượt mượt từ phải sang trái.
  - Tự động dùng **1 Camera toàn khung** và độ khó NPC đã tinh chỉnh phù hợp chơi bằng cử chỉ tay.
- **Đánh Đôi (Solo 2 Người):**
  - 2 người chơi P1 (Trái) & P2 (Phải) đối kháng trực tiếp, Camera chia đôi 2 bên.
  - **10 cốt truyện ân oán riêng + Mirror Match**, **5 đấu trường** ngẫu nhiên theo từng hiệp và thoại tự động trước trận.

---

## 🖐️ Điều Khiển Bằng Bàn Tay (Webcam CV) & Phím Dự Phòng
- **Di chuyển cổ tay Trái / Phải:** Chạy theo cổ tay; chia **3 tầng độ cao**: `1/3 Dưới` (Đất) · `1/3 Giữa` (Nhảy) · `1/3 Trên` (Bay).
- **Cử chỉ chiến đấu:**
  - `☝️ 1 ngón trỏ`: Đánh thường tức thì (`✊ Nắm đấm` để nạp lại / Chốt Rồng)
  - `👍 1 ngón cái`: **S1** (định hướng, né được)
  - `🤘 Trỏ + Út`: **S2** (phá thủ / khống chế)
  - `🖖 Giữa + Áp út`: **S3** (diện rộng / truy kích)
  - `🖕 1 ngón giữa`: **S4** (Tuyệt kỹ tương tác sàn đấu + Cut-In)
  - `🖐️ Xòe 5 ngón + Lùi sát mép`: Đỡ đòn (Guard) / Perfect Parry
- **Bàn phím (`[K]`):** P1 (`WASD`, `F`, `1–4`) · P2 (`←↑↓→`, `L`, `7–0`).

---

## ⚡ Hệ Thống Chiến Đấu, HUD & Tổng Kết
- **5 Chiến Long thuần hệ & 25 Kỹ năng VFX:** Xích Viêm Long (Hỏa), Hàn Sương Long (Băng), Lôi Đế Long (Sét), Thanh Phong Long (Gió), Nham Thạch Long (Đất) — cân bằng không khắc chế cứng, có Ultimate Cut-In cho cả 5 Rồng & 9 NPC.
- **HUD chiến đấu nâng cấp:** Thanh HP/Mana vát chéo phát sáng kèm **Avatar khuôn mặt** cho đủ 5 Rồng & 9 NPC, thanh công cụ tách hẳn phía trên không che máu P2, **bộ đếm Combo Arcade (`X HIT COMBO!`)** và chữ hiệu ứng (`PERFECT PARRY!`, `PHÁ GIÁP!`, `CHÍ MẠNG!`).
- **Bảng tổng kết & Chấm hạng `SS / S / A / B / C`:** Hiển thị 6 chỉ số chiến đấu, điểm số, lưu kỷ lục tự động vào `localStorage` và gắn huy hiệu hạng ngay trên Sảnh chọn Rồng.
- **Âm thanh Hybrid (`assets/sounds/`):** 12 file `.mp3` thật (tiếng rồng gầm khi tung chiêu & S4, 5 nguyên tố, va chạm, Parry, Guard, Gong) kết hợp nhạc nền Taiko/Ngũ Cung.

---

## 📁 Cấu Trúc Dự Án
- `assets/`: `arenas/`, `dragons/`, `npcs/`, `sounds/`, `ui/`, `vfx_heroes/`, `vfx_npcs/`
- `js/`: `audio/`, `combat/`, `config/`, `core/`, `cv/`, `entities/`, `render/`, `main.js`
- `css/`: `style.css`
- Gốc: `index.html`, `Play_Shadow_Dragon.bat`, `no_cache_server.py`, `Shadow_Dragon_Thuyet_Trinh.pptx`, `README.md`
