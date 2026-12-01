# Nhóm 19 — Chủ đề 04: Tích hợp Ứng dụng thông qua REST API và Cổng thông tin Portal

## 1. Thành viên & Phân công
- **SV1 (Nhóm trưởng):** Vũ Trọng Hiếu — Quản trị GitHub & Phát triển Academic API (Port 5001)
- **SV2:** Dương Minh Vũ — Phát triển Finance API (Port 5002)
- **SV3:** Ngô Thọ Duy — Phát triển Portal Web Interface & Tích hợp hệ thống

## 2. Cấu trúc thư mục
- academic-api/: Python Flask REST API Dịch vụ Đào tạo (Port 5001)
- finance-api/: Python Flask REST API Dịch vụ Tài chính (Port 5002)
- portal/: Frontend Web Portal HTML/CSS/JS

## 3. Quy chuẩn API Contract
- Định dạng Mã sinh viên: ^B\d{2}[A-Z]{4}\d{3}$ (Ví dụ: B21DCCN001)
- Academic Endpoint: GET http://localhost:5001/api/v1/academic/student/<student_id>
- Finance Endpoint: GET http://localhost:5002/api/v1/finance/tuition/<student_id>
- HTTP Status Codes: 200 (Success), 400 (Bad Request), 404 (Not Found), 500 (Server Error)

## 4. Hướng dẫn chạy
- Academic API: cd academic-api -> pip install -r requirements.txt -> python app.py --port=5001
- Finance API: cd finance-api -> pip install -r requirements.txt -> python app.py --port=5002
- Portal: Mở file portal/index.html bằng trình duyệt hoặc Live Server
