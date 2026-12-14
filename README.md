# 🐉 SHADOW DRAGON: NGŨ NGUYÊN CHIẾN

Game đối kháng 2D điều khiển bằng **Bàn tay qua Webcam** (MediaPipe HandLandmarker) kết hợp chế độ **Bàn phím** dự phòng. Hỗ trợ **Đánh Đơn (Vượt Ải 4 Chương)** và **Đánh Đôi (Solo 2 Người)** với 5 Chiến Long, hệ thống 25 kỹ năng VFX riêng biệt và hiệu ứng âm thanh thật.

---

## 🚀 Cách Mở Game Nhanh (1-Click)
1. Vào thư mục `D:\Game comvision computer`.
2. Nháy đúp file **`Play_Shadow_Dragon.bat`**.
3. Game tự khởi chạy server cục bộ và mở toàn màn hình.

> **Phím tiện ích:** **`K`** (Đổi Webcam CV / Bàn phím) · **`V`** (Ẩn/Hiện Camera) · **`M`** (Bật/Tắt tiếng) · **`🔴 Quay Video`** (Lưu video thao tác).

---

## 🎮 Hai Chế Độ Chơi & Đấu Trường
- **Đánh Đơn (Vượt Ải):**
  - Mở khóa cốt truyện riêng của từng Rồng, chiến đấu qua **4 Chương** (3 NPC quái vật thần thoại mỗi chương, kèm cốt truyện & cảnh chiến trường cố định theo chương).
  - Tự động dùng **1 Camera toàn khung** cho người chơi P1.
- **Đánh Đôi (Solo 2 Người):**
  - 2 người chơi P1 (Trái) & P2 (Phải) đối kháng trực tiếp, Camera chia đôi 2 bên.
  - **5 Bản đồ đấu trường** thay đổi ngẫu nhiên theo từng hiệp.

---

## 🖐️ Điều Khiển Bằng Bàn Tay (Webcam CV)

### 1. Di Chuyển & 3 Vùng Độ Cao (Chia Đều 1/3 Khung Camera)
- **Di chuyển cổ tay Trái / Phải:** Nhân vật di chuyển trực tiếp theo cổ tay.
- **1/3 Dưới khung camera (`ĐẤT`):** Chiến đấu trên mặt đất.
- **1/3 Giữa khung camera (`NHẢY`):** Nhảy cao linh hoạt (né Chiêu 1 hoặc né sàn băng/lửa).
- **1/3 Trên khung camera (`BAY`):** Bay lượn trên không (`✦ BAY`).

### 2. Bảng Cử Chỉ Chiến Đấu
| Cử chỉ bàn tay | Tác dụng | Ghi chú |
| :--- | :--- | :--- |
| **☝️ Giơ 1 ngón trỏ** | **Đánh thường Tức Thì** | Nắm tay rồi trỏ ra lại để đánh đòn tiếp theo |
| **✊ Nắm đấm** | **Nạp lại Đánh thường** / Chốt chọn ở Sảnh | Chấm xanh lá trên cổ tay báo hiệu sẵn sàng |
| **👍 Giơ 1 ngón cái** | **Chiêu 1 (S1)** — Tấn công định hướng | Có thể Nhảy / Bay để né |
| **🤘 Ngón trỏ + Ngón út** | **Chiêu 2 (S2)** — Kỹ năng đặc biệt / Khống chế | Tự động nhắm mục tiêu |
| **🖖 Ngón giữa + Áp út** | **Chiêu 3 (S3)** — Kỹ năng diện rộng / Truy kích | Tự động nhắm mục tiêu |
| **🖕 Giơ 1 ngón giữa** | **Chiêu 4 (S4 — Tuyệt Kỹ)** | Tự động nhắm mục tiêu & tương tác sàn đấu |
| **🖐️ Xòe 5 ngón + Lùi sát mép** | **Đỡ đòn (Guard) / Perfect Parry** | Căn chuẩn thời điểm để phản công |

---

## ⌨️ Chế Độ Bàn Phím Dự Phòng (Nhấn `K` để bật)
| Hành động | Player 1 (Trái) | Player 2 (Phải) |
| :--- | :---: | :---: |
| Di chuyển Trái / Phải | `A` / `D` | `←` / `→` |
| Nhảy / Giữ để Bay | `W` | `↑` |
| Đỡ đòn / Perfect Parry | Giữ `S` | Giữ `↓` |
| Đánh thường / Chốt Rồng | `F` | `L` |
| **Chiêu 1 / 2 / 3 / 4** | `1` / `2` / `3` / `4` | `7` / `8` / `9` / `0` |

---

## 🐉 5 Chiến Binh Rồng & 25 Kỹ Năng Thuần Hệ
Mỗi Rồng có bộ sprite riêng (`assets/dragons/`), 5 hiệu ứng VFX tách nền riêng (`assets/vfx_heroes/`) và tuyệt kỹ S4 tương tác trực tiếp với sàn đấu:

1. **Xích Viêm Long (Hệ Hỏa):** Cào lửa (`Đánh thường`), Cầu lửa (`S1`), Kết ấn bốc cháy thiêu đốt (`S2`), Thiên thạch giáng xuống (`S3`), **Khạc lửa diện rộng thiêu rụi sàn đấu** (`S4`).
2. **Hàn Sương Long (Hệ Băng):** Phi mảnh băng (`Đánh thường`), Cầu băng lớn (`S1`), Kết ấn băng trồi (`S2`), Đóng băng 2s (`S3`), **Đóng băng toàn sàn với hàng loạt mũi băng nhọn** (`S4`).
3. **Lôi Đế Long (Hệ Sét):** Lao đánh tia sét (`Đánh thường`), Vùng sét dưới chân (`S1`), Dịch chuyển giật điện choáng (`S2`), Lướt xuyên 3 lần bất tử (`S3`), **Kết ấn thiên lôi giật 3 đợt toàn sàn + tăng tốc hồi mana/chiêu** (`S4`).
4. **Thanh Phong Long (Hệ Gió):** Phi lông vũ (`Đánh thường`), Cầu gió (`S1`), Lướt cào gió (`S2`), Quất đuôi đẩy lùi choáng (`S3`), **Bay tạo lốc xoáy hất tung & ngắt chiêu địch** (`S4`).
5. **Nham Thạch Long (Hệ Đất):** Nham quyền (`Đánh thường`), Vết nứt vách đá (`S1`), Vòm đất nhốt địch (`S2`), Đấm đất hất văng (`S3`), **Dựng bức tường đá cao chặn mọi đòn đánh** (`S4`).

---

## 🔊 Âm Thanh & Cấu Trúc Dự Án
- **Âm thanh thật (`assets/sounds/`):** 12 file `.mp3` (tiếng rồng gầm khi tung chiêu & S4, 5 nguyên tố, va chạm nhẹ/nặng, Parry, Guard, Gong) kết hợp xử lý Web Audio (cắt khoảng lặng đầu, chuẩn hóa âm lượng, bass boost) và nhạc nền Taiko/Ngũ Cung tự động chuyển theo bối cảnh.
- **Cấu trúc thư mục:**
  - `assets/`: `arenas/`, `dragons/`, `npcs/`, `sounds/`, `vfx_heroes/`, `vfx_npcs/`
  - `js/`: `audio/`, `combat/`, `config/`, `core/`, `cv/`, `entities/`, `render/`, `main.js`
  - `css/`: `style.css`
  - Gốc: `index.html`, `Play_Shadow_Dragon.bat`, `no_cache_server.py`, `README.md`
