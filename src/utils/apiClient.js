const API_BASE_URL = (import.meta.env?.VITE_API_BASE_URL || '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'API_ERROR' } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export async function apiGet(path, { signal, timeoutMs = 15000 } = {}) {
  const controller = new AbortController();
  let timedOut = false;

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const forwardAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timer);
      throw new DOMException('Request aborted', 'AbortError');
    }
    signal.addEventListener('abort', forwardAbort, { once: true });
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    const contentType = response.headers.get('content-type') || '';
    const payload = contentType.includes('application/json')
      ? await response.json()
      : null;

    if (!response.ok || !payload?.ok) {
      throw new ApiError(
        payload?.error?.message || `HTTP ${response.status} requesting ${path}`,
        {
          status: response.status,
          code: payload?.error?.code || 'HTTP_ERROR',
        }
      );
    }

    return payload;
  } catch (err) {
    if (err?.name === 'AbortError') {
      if (timedOut) {
        throw new ApiError(`Request timed out after ${timeoutMs}ms (${path})`, {
          status: 408,
          code: 'TIMEOUT',
        });
      }
      throw err;
    }
    if (err instanceof ApiError) throw err;
    throw new ApiError(err?.message || `Network failure requesting ${path}`, {
      status: 0,
      code: 'NETWORK_ERROR',
    });
  } finally {
    clearTimeout(timer);
    if (signal) {
      signal.removeEventListener('abort', forwardAbort);
    }
  }
}

export function fetchBackendHealth(opts) {
  return apiGet('/api/health', opts);
}

export function fetchSchools({ registration, analytics } = {}, opts) {
  const params = new URLSearchParams();
  if (registration) params.set('registration', 'true');
  if (analytics) params.set('analytics', 'true');
  const qs = params.toString();
  return apiGet(`/api/schools${qs ? `?${qs}` : ''}`, opts);
}

export function fetchCompetencies(opts) {
  return apiGet('/api/competencies', opts);
}

export function fetchStudents({ schoolId, caseStudy } = {}, opts) {
  const params = new URLSearchParams();
  if (schoolId) params.set('schoolId', schoolId);
  if (typeof caseStudy === 'boolean') params.set('caseStudy', String(caseStudy));
  const qs = params.toString();
  return apiGet(`/api/students${qs ? `?${qs}` : ''}`, opts);
}

export function fetchStudentDetail(studentId, opts) {
  return apiGet(`/api/students/${encodeURIComponent(studentId)}`, opts);
}

export function fetchStudentAssessments(studentId, opts) {
  return apiGet(`/api/students/${encodeURIComponent(studentId)}/assessments`, opts);
}
