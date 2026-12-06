const STUDENT_ID_REGEX = /^B\d{2}[A-Z]{4}\d{3}$/;
const REQUEST_TIMEOUT_MS = 30000;

const SERVICES = {
  academic: {
    name: 'Dịch vụ Đào tạo',
    baseUrl: 'https://nhom19-academic-api.onrender.com/api/v1/academic/student',
    offlineMessage: 'Dịch vụ Đào tạo hiện tạm thời không phản hồi',
  },
  finance: {
    name: 'Dịch vụ Tài chính',
    baseUrl: 'https://nhom19-finance-api.onrender.com/api/v1/finance/tuition',
    offlineMessage: 'Dịch vụ Tài chính hiện tạm thời không phản hồi',
  },
};

const lookupForm = document.getElementById('lookupForm');
const studentIdInput = document.getElementById('studentIdInput');
const searchBtn = document.getElementById('searchBtn');
const validationError = document.getElementById('validationError');
const sampleChips = document.querySelectorAll('.sample-chip');

const academicBody = document.getElementById('academicBody');
const academicStatusBadge = document.getElementById('academicStatusBadge');
const financeBody = document.getElementById('financeBody');
const financeStatusBadge = document.getElementById('financeStatusBadge');

function showValidationError(message) {
  validationError.textContent = message;
  validationError.classList.remove('hidden');
  studentIdInput.classList.add('is-invalid');
}

function clearValidationError() {
  validationError.textContent = '';
  validationError.classList.add('hidden');
  studentIdInput.classList.remove('is-invalid');
}

function setStatusBadge(badgeEl, text, variant) {
  badgeEl.textContent = text;
  badgeEl.className = `status-pill status-pill--${variant}`;
}

function formatDate(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return '—';
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : isoDate;
}

function formatCurrency(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return '—';
  return `${amount.toLocaleString('vi-VN')} VNĐ`;
}

function createInfoTable(rows) {
  const table = document.createElement('table');
  table.className = 'info-table';
  const tbody = document.createElement('tbody');

  rows.forEach(({ label, value, valueClass, badgeVariant }) => {
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = label;

    const td = document.createElement('td');
    if (badgeVariant) {
      const badge = document.createElement('span');
      badge.className = `inline-badge inline-badge--${badgeVariant}`;
      badge.textContent = value;
      td.appendChild(badge);
    } else {
      td.textContent = value ?? '—';
      if (valueClass) {
        td.className = valueClass;
      }
    }

    tr.appendChild(th);
    tr.appendChild(td);
    tbody.appendChild(tr);
  });

  table.appendChild(tbody);
  return table;
}

function createAlertBox(title, detail, variant = 'danger') {
  const box = document.createElement('div');
  box.className = `alert alert-${variant}`;
  box.style.marginTop = '0';

  const titleEl = document.createElement('span');
  titleEl.className = 'alert-title';
  titleEl.textContent = title;
  box.appendChild(titleEl);

  if (detail) {
    const detailEl = document.createElement('p');
    detailEl.className = 'alert-detail';
    detailEl.textContent = detail;
    box.appendChild(detailEl);
  }

  return box;
}

function renderLoadingState(bodyEl, badgeEl) {
  setStatusBadge(badgeEl, 'Đang tải...', 'loading');
  bodyEl.replaceChildren();
  const p = document.createElement('p');
  p.className = 'loading-state';
  p.textContent = 'Đang gửi yêu cầu tới dịch vụ...';
  bodyEl.appendChild(p);
}

/**
 * Gọi REST API với timeout để xử lý khi service không phản hồi.
 * Nếu mất kết nối hoặc timeout sẽ ném lỗi để Promise.allSettled đánh dấu rejected.
 */
async function fetchService(serviceKey, studentId) {
  const service = SERVICES[serviceKey];
  const url = `${service.baseUrl}/${encodeURIComponent(studentId)}`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    const payload = await response.json().catch(() => null);
    return {
      httpStatus: response.status,
      ok: response.ok,
      payload,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

function renderAcademicSuccess(data) {
  setStatusBadge(academicStatusBadge, '200 OK', 'ok');
  const statusVariant = data.status === 'Đang học'
    ? 'success'
    : data.status === 'Tốt nghiệp'
      ? 'info'
      : 'warning';

  const table = createInfoTable([
    { label: 'Mã sinh viên', value: data.student_id },
    { label: 'Họ và tên', value: data.full_name },
    { label: 'Ngày sinh', value: formatDate(data.dob) },
    { label: 'Lớp hành chính', value: data.class_name },
    { label: 'Ngành học', value: data.major },
    { label: 'Trạng thái học tập', value: data.status, badgeVariant: statusVariant },
  ]);

  academicBody.replaceChildren(table);
}

function renderFinanceSuccess(data) {
  setStatusBadge(financeStatusBadge, '200 OK', 'ok');
  const isPaidFull = data.debt_amount === 0 || data.payment_status === 'Đã nộp đủ';

  const table = createInfoTable([
    { label: 'Mã sinh viên', value: data.student_id },
    { label: 'Học kỳ', value: data.semester },
    { label: 'Tổng tiền phải nộp', value: formatCurrency(data.total_amount), valueClass: 'money' },
    { label: 'Số tiền đã nộp', value: formatCurrency(data.paid_amount), valueClass: 'money money--paid' },
    {
      label: 'Số tiền còn nợ',
      value: formatCurrency(data.debt_amount),
      valueClass: data.debt_amount > 0 ? 'money money--debt' : 'money money--paid',
    },
    {
      label: 'Tình trạng thanh toán',
      value: data.payment_status,
      badgeVariant: isPaidFull ? 'success' : 'danger',
    },
  ]);

  financeBody.replaceChildren(table);
}

function handleServiceSettledResult(serviceKey, settledResult, bodyEl, badgeEl, onSuccess) {
  const service = SERVICES[serviceKey];

  // Trường hợp 1: Mất kết nối / Server Down / Timeout -> Promise bị rejected
  if (settledResult.status === 'rejected') {
    setStatusBadge(badgeEl, 'Mất kết nối', 'error');
    const isTimeout = settledResult.reason && settledResult.reason.name === 'AbortError';
    const detail = isTimeout
      ? `Quá thời gian chờ (${REQUEST_TIMEOUT_MS / 1000}s) khi kết nối tới ${service.baseUrl}.`
      : `Không thể kết nối tới ${service.baseUrl}. Vui lòng kiểm tra dịch vụ đã được khởi chạy chưa.`;

    bodyEl.replaceChildren(createAlertBox(service.offlineMessage, detail, 'danger'));
    return;
  }

  const { httpStatus, ok, payload } = settledResult.value;

  // Trường hợp 2: Thành công (HTTP 200)
  if (ok && payload && payload.status === 'success' && payload.data) {
    onSuccess(payload.data);
    return;
  }

  // Trường hợp 3: Không tìm thấy dữ liệu (HTTP 404)
  if (httpStatus === 404) {
    setStatusBadge(badgeEl, '404 Not Found', 'notfound');
    const msg = payload?.message || `Không tìm thấy dữ liệu tại ${service.name}.`;
    bodyEl.replaceChildren(createAlertBox('Không tìm thấy dữ liệu (404)', msg, 'warning'));
    return;
  }

  // Trường hợp 4: Lỗi nghiệp vụ / hệ thống từ API (HTTP 400 / 500)
  setStatusBadge(badgeEl, `${httpStatus} Error`, 'error');
  const errMsg = payload?.message || `Dịch vụ trả về mã lỗi HTTP ${httpStatus}.`;
  bodyEl.replaceChildren(createAlertBox(`Lỗi từ ${service.name} (HTTP ${httpStatus})`, errMsg, 'danger'));
}

async function performLookup(rawStudentId) {
  const studentId = rawStudentId.trim().toUpperCase();

  // Client-side Validation theo Regex chuẩn của nhóm: ^B\d{2}[A-Z]{4}\d{3}$
  if (!studentId) {
    showValidationError('Vui lòng nhập Mã sinh viên trước khi tra cứu.');
    return;
  }

  if (!STUDENT_ID_REGEX.test(studentId)) {
    showValidationError(
      `Mã sinh viên "${studentId}" không hợp lệ! Định dạng bắt buộc: ^B\\d{2}[A-Z]{4}\\d{3}$ (Ví dụ: B24DCCC001 hoặc B21DCCN001).`
    );
    return;
  }

  clearValidationError();
  searchBtn.disabled = true;
  renderLoadingState(academicBody, academicStatusBadge);
  renderLoadingState(financeBody, financeStatusBadge);

  // Gọi đồng thời cả 2 API bằng Promise.allSettled để đảm bảo Fault Tolerance
  const [academicResult, financeResult] = await Promise.allSettled([
    fetchService('academic', studentId),
    fetchService('finance', studentId),
  ]);

  handleServiceSettledResult(
    'academic',
    academicResult,
    academicBody,
    academicStatusBadge,
    renderAcademicSuccess
  );

  handleServiceSettledResult(
    'finance',
    financeResult,
    financeBody,
    financeStatusBadge,
    renderFinanceSuccess
  );

  searchBtn.disabled = false;
}

lookupForm.addEventListener('submit', (event) => {
  event.preventDefault();
  performLookup(studentIdInput.value);
});

studentIdInput.addEventListener('input', () => {
  if (!validationError.classList.contains('hidden')) {
    clearValidationError();
  }
});

sampleChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    const sampleId = chip.dataset.id || '';
    studentIdInput.value = sampleId;
    performLookup(sampleId);
  });
});
