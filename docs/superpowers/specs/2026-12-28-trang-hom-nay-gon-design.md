# Trang Hôm nay gọn: mở lên là biết hôm nay cần làm gì, đang vướng gì

Ngày 28/12/2026. Anh Thắng duyệt.

## Mục đích
Trang mở đầu đang có nhiều lớp trùng số liệu (thanh chữ, 7 ô, dòng kết nối, đoạn tóm tắt, thanh 11 ngày, 3 cột, khối hạt). Người mới khó dùng.
Mục tiêu: mở phần mềm là thấy ngay **hôm nay cần làm gì** và **đang vướng chỗ nào**, không cần hướng dẫn.

## Bố cục (anh duyệt)
- Dòng chào: tên, thứ, ngày; nhắc hạn; khai báo (khi chưa khai báo).
- 3 số lớn bấm được: Hôm nay cần làm, Quá hạn, Sắp tới (bấm thì cuộn tới khối đó).
- Ô tìm (giữ như cũ).
- Một danh sách chung, chia 3 khối, mỗi dòng có nhãn màu [Chính] [Phối hợp] [QLCV] [Phiếu] [Giao việc] [Báo cáo] [Đăng nhập]:
  - **Hôm nay cần làm**: hạn hôm nay hoặc trong 2 ngày LV; khẩn/hỏa tốc chưa ghi hạn; phiếu chờ duyệt; văn bản chờ giao (Trưởng phòng); báo cáo đến kỳ.
  - **Đang vướng**: quá hạn (trong 20 ngày LV); QLVB/QLCV cần đăng nhập lại; cuối khối: Tồn cũ, Để biết (bấm để mở).
  - **Sắp tới và chưa ghi hạn**: thu gọn, bấm để xem.
- Bấm một dòng là mở việc như cũ.

## Bỏ
Thanh chữ trên cùng, 7 ô (có ô Đồng bộ), dòng "đã kết nối", đoạn tóm tắt, thanh 11 ngày, 3 cột, khối hạt.
Không đồng bộ bằng nút trên trang: phần mềm tự lấy khi mở / F5. Chỉ hiện dòng khi cần đăng nhập lại.

## Giữ nguyên
`hnUuTien`, `hnBanTin`, `HN_COT`, `HN_MUC` (hộp hỏi đáp `chat.js` và `noi.js` dùng). Trang khác không đổi.

## Cách làm (em chọn)
Chỉ sửa `homnay.js` (phần hàng đợi và `veHomNay`) và thêm CSS `.hnGon` ở cuối `app.css`. Phân loại dùng lại `hnUuTien()`.
Văn bản chờ giao lấy từ `gxChoGiao()`, chỉ hiện khi chức vụ có "trưởng"/"cục" hoặc đã từng mở Giao xử lý.
