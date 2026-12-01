import argparse
import json
import os
import re

from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
app.json.ensure_ascii = False
CORS(app)  # Access-Control-Allow-Origin: *

STUDENT_ID_PATTERN = re.compile(r'^B\d{2}[A-Z]{4}\d{3}$')
DATA_FILE = os.path.join(os.path.dirname(__file__), 'mock_finance.json')


def load_tuitions():
    with open(DATA_FILE, 'r', encoding='utf-8-sig') as f:
        return json.load(f)


def error(code, message):
    # Cùng định dạng với Academic API (SV1) để Portal xử lý thống nhất
    return jsonify({'status': 'error', 'code': code, 'message': message}), code


@app.route('/api/v1/finance/tuition/<student_id>', methods=['GET'])
def get_tuition(student_id):
    student_id = student_id.strip()
    if not STUDENT_ID_PATTERN.match(student_id):
        return error(400, 'Mã sinh viên không đúng định dạng (^B\\d{2}[A-Z]{4}\\d{3}$)')
    try:
        tuition = next((t for t in load_tuitions() if t['student_id'] == student_id), None)
        if not tuition:
            return error(404, f'Không tìm thấy dữ liệu học phí của sinh viên {student_id}')
        return jsonify({'status': 'success', 'code': 200, 'data': tuition}), 200
    except Exception as e:
        return error(500, f'Lỗi hệ thống: {str(e)}')


@app.route('/api/v1/finance/tuition', methods=['GET'])
def list_tuitions():
    try:
        tuitions = load_tuitions()
        return jsonify({'status': 'success', 'code': 200, 'total': len(tuitions), 'data': tuitions}), 200
    except Exception as e:
        return error(500, f'Lỗi hệ thống: {str(e)}')


@app.route('/api/v1/finance/health', methods=['GET'])
def health():
    return jsonify({'status': 'success', 'code': 200, 'service': 'finance-api', 'state': 'UP'}), 200


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--port', type=int, default=5002)
    args = parser.parse_args()
    app.run(host='0.0.0.0', port=args.port, debug=True)
