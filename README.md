# Nhóm 19 — Chủ đề 04: Tích hợp Ứng dụng thông qua REST API và Cổng thông tin Portal

## 1. Thành viên & Phân công
- **SV1 (Nhóm trưởng):** Vũ Trọng Hiếu — Quản trị GitHub, phát triển Academic API (Port 5001) & triển khai hệ thống (Deployment)
- **SV2:** Dương Minh Vũ — Phát triển Finance API (Port 5002)
- **SV3:** Ngô Thọ Duy — Phát triển Portal Web Interface & tích hợp hệ thống

## 2. Triển khai trực tuyến (Production Deployment — Render)
Hệ thống đã được triển khai trực tuyến trên nền tảng đám mây Render để phục vụ kiểm thử và chấm bài mà không cần cài đặt môi trường cục bộ:
- **Cổng thông tin Sinh viên (Web Portal):** https://nhom19-student-portal.onrender.com
- **Dịch vụ Đào tạo (Academic API):** https://nhom19-academic-api.onrender.com/api/v1/academic/student/B24DCCC001
- **Dịch vụ Tài chính (Finance API):** https://nhom19-finance-api.onrender.com/api/v1/finance/tuition/B24DCCC001
- **Lưu ý vận hành (Free Tier Cold Start):** Do sử dụng gói miễn phí của Render, nếu sau 15 phút không có truy cập, hai dịch vụ backend sẽ tạm nghỉ và mất khoảng 15–30 giây ở lần gọi đầu tiên để khởi động lại; các lần tra cứu tiếp theo phản hồi tức thì.

## 3. Cấu trúc thư mục
- `academic-api/`: Python Flask REST API Dịch vụ Đào tạo (Port 5001)
- `finance-api/`: Python Flask REST API Dịch vụ Tài chính (Port 5002)
- `portal/`: Frontend Web Portal (HTML/CSS/JS) gọi song song hai REST API
- `postman/`: Bộ sưu tập kiểm thử tự động Postman Collection & Environment
- `docs/`: Sơ đồ luồng yêu cầu (Sequence/Flow Diagram) và báo cáo nhóm

## 4. Quy chuẩn API Contract & Dữ liệu mẫu
- **Định dạng Mã sinh viên (Regex):** `^B\d{2}[A-Z]{4}\d{3}$` (Ví dụ: `B24DCCC001`)
- **Academic Endpoint:** `GET /api/v1/academic/student/<student_id>`
- **Finance Endpoint:** `GET /api/v1/finance/tuition/<student_id>`
- **HTTP Status Codes:** `200` (Success), `400` (Bad Request), `404` (Not Found), `500` (Server Error)
- **Bộ mã sinh viên mẫu hỗ trợ kiểm thử:**
  - `B24DCCC001` — Đang theo học, đã hoàn thành học phí (`200 OK`)
  - `B24DCCC002` — Đang theo học, còn nợ học phí (`200 OK`)
  - `B24DCCC003`, `B24DCCC004` — Dữ liệu sinh viên hợp lệ (`200 OK`)
  - `B24DCCC005` — Trạng thái bảo lưu (`200 OK`)
  - `12345` — Sai định dạng Regex (`400 Bad Request`)
  - `B99XXXX999` — Đúng định dạng nhưng không tồn tại trong cơ sở dữ liệu (`404 Not Found`)

## 5. Hướng dẫn chạy cục bộ (Local Development)
- **Academic API:** `cd academic-api` -> `pip install -r requirements.txt` -> `python app.py --port=5001`
- **Finance API:** `cd finance-api` -> `pip install -r requirements.txt` -> `python app.py --port=5002`
- **Portal:** Mở file `portal/index.html` bằng trình duyệt hoặc Live Server (đổi `baseUrl` trong `portal/app.js` về `http://localhost:5001` và `http://localhost:5002` nếu chạy cục bộ).