# Trợ lý Cục 2 (Quách Đình Thắng - P.CNTT)

Phần mềm hỗ trợ công văn đến, QLCV/KPI, báo cáo tuần/tháng, tra cứu văn bản, phiếu trực tuyến cho Cục 2 VKSND tối cao.
Trao đổi bằng tiếng Việt, gọi người dùng là "anh".

## Cấu trúc
- `index.html`: bản đã đóng gói, chạy trên GitHub Pages. KHÔNG sửa tay: sửa mã nguồn rồi chạy `python dong_goi.py`.
- `ma-nguon/tro-ly-van-ban/src/*.js, *.css, index.html`: phần chính (Công văn đến, Báo cáo, Tra cứu, AI...). Thứ tự ghép ở `build.py`.
  - `noi.js` gọi cầu nối, `cau2.js` cách đọc QLVB/QLCV, `ngoai.js` trang Công văn đến, `congvan.js` phân tích công văn,
    `baocao.js` báo cáo, `tracuu.js` tra cứu, `ai.js` trợ lý AI tùy chọn, `thethuc.js` thể thức NĐ 30, `app.js` khung.
- `ma-nguon/vo-ung-dung/build.py`: vỏ ngoài (menu chung, màu giao diện, sao lưu/khôi phục), ghép cả phiếu trực tuyến.
- `ma-nguon/phieu-truc-tuyen/index.html`: phiếu xe, nghỉ phép.
- `ma-nguon/tien-ich-chrome/`: tiện ích Chrome (cầu nối chỉ đọc). `bg.js` là nguồn duy nhất của cầu nối.
- `ma-nguon/phan-mem-may/`: phần mềm cài máy Windows (Electron). Dùng lại `bg.js` của tiện ích qua lớp chrome giả lập trong `app/main.js`.
  Đóng gói: `npm install` rồi `npm run dist` (ra `dist/*.exe`). Chạy thử: `npm start`.

## Quy trình sửa
1. Sửa trong `ma-nguon/...`
2. `python dong_goi.py`
3. Mở `index.html` bằng trình duyệt để xem.
4. `git add -A && git commit -m "..." && git push` → web tự cập nhật sau 1-2 phút.
   Phần mềm cài máy (từ 1.2.0) mỗi lần mở / F5 tải giao diện mới nhất từ web (GitHub Pages), mất mạng thì chạy bản kèm theo (`app/offline/index.html`):
   sửa giao diện chỉ cần push, người dùng tắt bật lại là có. Sửa phần lõi (`app/main.js`, `preload.js`, `bg.js`) thì phải tăng `version` trong
   `ma-nguon/phan-mem-may/package.json`, `npm run dist`, gửi bản cài mới; giao diện mới phải chạy được với lõi cũ (kiểm tra `C2APP.xxx` có rồi mới gọi).
Sửa `bg.js` của tiện ích thì người dùng phải cài lại tiện ích / đóng gói lại phần mềm máy, nên ưu tiên sửa cách đọc ở `cau2.js` (web).

## Quy tắc bắt buộc
- Văn bản MẬT (do_mat khác "Thường", hoặc nội dung có dấu MẬT/TỐI MẬT/TUYỆT MẬT) không bao giờ đọc, lưu hay gửi đi.
- Chỉ ghi lên QLVB/QLCV (tạo việc, nạp tài liệu) khi người dùng bấm nút.
- Không lưu, không nhập mật khẩu của người dùng. Không giữ phiên QLVB bằng cách gọi định kỳ.
- AI ngoài (Claude/GPT) là tùy chọn, mặc định tắt; hiện đúng đoạn chữ sẽ gửi, bấm Gửi mới đi. Khóa API chỉ ở localStorage `c2_aiKhoa`, KHÔNG BAO GIỜ đưa khóa vào mã (repo công khai).
- Thể thức văn bản theo Nghị định 30/2020/NĐ-CP.
- Không bịa số liệu; số liệu mẫu phải ghi "(mẫu)".
- Ghi "Quách Đình Thắng - P.CNTT" ở màn khởi động, Giúp › Thông tin và thẻ author; không đặt trên thanh menu (anh Thắng yêu cầu 12/12/2026).
