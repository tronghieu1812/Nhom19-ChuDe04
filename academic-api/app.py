import argparse
import json
import os
import re
from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
app.json.ensure_ascii = False
CORS(app)

STUDENT_ID_PATTERN = re.compile(r'^B\d{2}[A-Z]{4}\d{3}$')
DATA_FILE = os.path.join(os.path.dirname(__file__), 'mock_academic.json')

def load_students():
    with open(DATA_FILE, 'r', encoding='utf-8-sig') as f:
        return json.load(f)

@app.route('/api/v1/academic/student/<student_id>', methods=['GET'])
def get_student(student_id):
    student_id = student_id.strip()
    if not STUDENT_ID_PATTERN.match(student_id):
        return jsonify({'status': 'error', 'code': 400, 'message': 'Mã sinh viên không đúng định dạng (^B\\d{2}[A-Z]{4}\\d{3}$)'}), 400
    try:
        students = load_students()
        student = next((s for s in students if s['student_id'] == student_id), None)
        if not student:
            return jsonify({'status': 'error', 'code': 404, 'message': f'Không tìm thấy hồ sơ sinh viên {student_id}'}), 404
        return jsonify({'status': 'success', 'code': 200, 'data': student}), 200
    except Exception as e:
        return jsonify({'status': 'error', 'code': 500, 'message': f'Lỗi hệ thống: {str(e)}'}), 500

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--port', type=int, default=5001)
    args = parser.parse_args()
    app.run(host='0.0.0.0', port=args.port, debug=True)
