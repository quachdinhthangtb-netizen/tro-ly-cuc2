"""Đóng gói Trợ lý Cục 2 sau khi sửa mã nguồn.
Chạy:  python dong_goi.py
 1) ghép ma-nguon/tro-ly-van-ban/src/*.js  -> dist/Tro_ly_van_ban_den.html
 2) ghép vỏ ứng dụng (menu, phiếu trực tuyến) -> ma-nguon/vo-ung-dung/dist/Ung_dung_Cuc2.html
 3) chép thành index.html (trang web GitHub Pages) và bản dự phòng cho phần mềm cài máy
 4) chép cầu nối (bg.js, manifest.json) của tiện ích sang phần mềm cài máy
Sau đó: git add, commit, push -> web tự cập nhật sau 1-2 phút.
Phần mềm cài máy dùng giao diện kèm theo: tăng version, npm run dist, sửa phien-ban.json."""
import pathlib, shutil, subprocess, sys
G = pathlib.Path(__file__).resolve().parent
M = G / "ma-nguon"
subprocess.run([sys.executable, "build.py"], cwd=M / "tro-ly-van-ban", check=True)
subprocess.run([sys.executable, "build.py"], cwd=M / "vo-ung-dung", check=True)
ra = M / "vo-ung-dung" / "dist" / "Ung_dung_Cuc2.html"
shutil.copy(ra, G / "index.html")
app = M / "phan-mem-may" / "app"
(app / "offline").mkdir(parents=True, exist_ok=True)
shutil.copy(ra, app / "offline" / "index.html")
for f in ("bg.js", "manifest.json"):
    shutil.copy(M / "tien-ich-chrome" / f, app / f)
print("Xong: index.html đã cập nhật. Nhớ commit + push.")
