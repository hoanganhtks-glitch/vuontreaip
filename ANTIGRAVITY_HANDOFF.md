# Vườn Trẻ AIP — Interactive Virtual Tour (Antigravity Handoff Guide)

Ứng dụng tham quan tương tác trực tuyến cho **Trường Mầm non Vườn Trẻ AIP** (Tây Ninh — *"Giáo dục vì sự sống"*, cảm hứng Montessori & Steiner–Waldorf).

## 1. Công nghệ & Lệnh chạy Local

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS v4 (giao diện **Liquid Glass**, font **Nunito**, tông kem/xanh rêu dịu Steiner).
- **Backend / Database**: Firebase Authentication (Google Sign-In) & Cloud Firestore (`firebase-applet-config.json`, `firestore.rules`).
- **Âm thanh môi trường**: Web Audio API tổng hợp trực tiếp (`src/lib/ambientAudioEngine.ts`) — không phụ thuộc file MP3 ngoài.

```bash
npm install
npm run dev      # Chạy dev server (cổng 3000)
npm run build    # Build bản production
npm run lint     # Kiểm tra TypeScript (tsc --noEmit)
```

## 2. Cấu trúc chính trong `src/`

- `src/data/schoolData.ts`: Toàn bộ dữ liệu trường, 10 điểm dừng góc nhìn người đi bộ (`WALKTHROUGH_NODES`), 9 phân khu chức năng (`CAMPUS_ZONES`), đường dẫn 9+ tranh màu nước Steiner (`SCENE_MEDIA`), thực đơn 4 bữa, biểu phí & hàm tự động đổi ánh sáng `getAutoTimeOfDay()` (`06:00–19:00` → `morning`, `19:00–06:00` → `sunset`).
- `src/components/CampusMapStage.tsx`: Sân khấu đi bộ tương tác 10 điểm dừng, chuyển cảnh hòa tan dịu nhẹ, hiệu ứng hạt sáng/lá nhẹ (`AtmosphereCanvas.tsx`) và thanh điều khiển Sáng sớm / Hoàng hôn tự động theo giờ.
- `src/components/CampusDirectorySection.tsx`: Lưới 9 phân khu chức năng + khu tóm tắt học phí.
- `src/components/ZoneExplorerModal.tsx` & `src/components/zones/*`: Nội dung chi tiết 9 phân khu:
  1. `cong-truong` — Cổng Trường & Bảng Tin (Nguồn Facebook + CRUD bài viết cho Quản trị).
  2. `lop-vung` — Lớp Vững (13–36 tháng, kịch chiếu bóng).
  3. `lop-nang` — Lớp Năng (3–5 tuổi, học cụ Montessori & Piano).
  4. `lop-thanh` — Lớp Thành (5–6 tuổi, kể chuyện Kamishibai & tiền tiểu học).
  5. `lop-ngoai-troi` — Lớp Học Ngoài Trời (Thứ 4 & Thứ 6 hàng tuần).
  6. `bep-an` — Bếp Ăn Bán Trú (Thực đơn 4 bữa T2–T6).
  7. `van-phong` — Văn Phòng Tuyển Sinh (Công cụ tính học phí & đặt lịch thăm trường lưu Firestore).
  8. `san-choi` — Sân Chơi Thiên Nhiên (5 điểm chạm đồ chơi gỗ & vườn rau).
  9. `trung-bay` — Khu Lưu Bút & Kỷ Niệm (Tranh bé, Sổ lưu bút trực tuyến & Lễ hội).
- `src/lib/ambientAudioEngine.ts`, `src/hooks/useAmbientAudio.ts`, `src/components/AmbientSoundControl.tsx`: Hệ thống âm thanh môi trường (tiếng gió xào xạc, tiếng chim hót, piano cổ tích) với 3 thanh trượt độc lập và 3 chế độ hòa âm nhanh.
- `src/components/GuestbookSection.tsx`: Sổ lưu bút công khai đồng bộ thời gian thực qua Firestore.

## 3. Bộ tranh màu nước Steiner đang sử dụng (`src/assets/images/`)

- `steiner_v2_gate_welcome_1797586198227.jpg` — Cổng Số 33 & Bảng tin
- `steiner_v2_office_welcome_1797586197712.jpg` — Văn phòng tuyển sinh
- `steiner_v2_kitchen_happy_1797586201277.jpg` — Bếp ăn bán trú
- `steiner_v3_lop_vung_wide_1797587112480.jpg` — Lớp Vững
- `steiner_v3_lop_nang_montessori_1797587117560.jpg` — Lớp Năng
- `steiner_v3_lop_thanh_distinct_1797587121765.jpg` — Lớp Thành
- `steiner_v2_outdoor_gallery_1797586207296.jpg` — Lớp Học Ngoài Trời
- `steiner_v3_luu_but_ky_niem_1797587124328.jpg` — Khu Lưu Bút & Kỷ Niệm
- `steiner_v3_san_choi_lively_1797587123023.jpg` — Sân Chơi Thiên Nhiên
- `steiner_lobby_office_1797580809203.jpg` — Sảnh Chính Mái Kính

## 4. Collections trên Firestore (`firebase-blueprint.json`)

- `guestbook_entries`: Lời nhắn sổ lưu bút phụ huynh & khách ghé thăm.
- `tour_bookings`: Lịch hẹn tham quan & tư vấn học phí gửi từ Văn phòng.
- `school_news`: Bản tin cập nhật hiển thị tại Bảng tin Cổng trường.
