import axios, { AxiosError } from 'axios';
import { API_BASE_URL } from '@/lib/constants';

export class ApiError extends Error {
  status: number | null;
  code: string | null;

  constructor(message: string, options: { status?: number | null; code?: string | null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = options.status ?? null;
    this.code = options.code ?? null;
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
  },
});

export function normalizeApiError(err: unknown): ApiError {
  if (err instanceof ApiError) {
    return err;
  }

  if (axios.isCancel(err)) {
    return new ApiError('Request was cancelled.', { code: 'CANCELLED' });
  }

  const axiosErr = err as AxiosError<{ error?: string; details?: string }>;

  if (!axiosErr || !axiosErr.response) {
    if (axiosErr?.code === 'ECONNABORTED') {
      return new ApiError('Request timed out while waiting for TranscodeX API.', {
        code: 'TIMEOUT',
      });
    }
    return new ApiError(
      'Unable to connect to TranscodeX API. Verify that the backend and Redis services are running.',
      { code: 'NETWORK_ERROR' }
    );
  }

  const { status, data } = axiosErr.response;
  const serverMsg = typeof data?.error === 'string' ? data.error : '';

  switch (status) {
    case 400: {
      const lower = serverMsg.toLowerCase();
      if (lower.includes('profile')) {
        return new ApiError('Unsupported target resolution selected.', {
          status,
          code: 'UNSUPPORTED_PROFILE',
        });
      }
      if (
        lower.includes('video') ||
        lower.includes('extension') ||
        lower.includes('empty') ||
        lower.includes('file')
      ) {
        return new ApiError(serverMsg || 'Invalid video file uploaded.', {
          status,
          code: 'INVALID_FILE',
        });
      }
      return new ApiError(serverMsg || 'Invalid request parameters.', {
        status,
        code: 'BAD_REQUEST',
      });
    }
    case 404:
      return new ApiError(serverMsg || 'Requested job or output was not found.', {
        status,
        code: 'NOT_FOUND',
      });
    case 409:
      return new ApiError(serverMsg || 'Transcoded output is not ready for download yet.', {
        status,
        code: 'NOT_READY',
      });
    case 413:
      return new ApiError(serverMsg || 'Uploaded file exceeds the backend upload size limit.', {
        status,
        code: 'PAYLOAD_TOO_LARGE',
      });
    case 503:
      return new ApiError(
        serverMsg || 'Backend health check failed. Verify Redis and storage volume availability.',
        { status, code: 'SERVICE_UNAVAILABLE' }
      );
    default:
      return new ApiError(
        serverMsg || 'An unexpected server error occurred while processing the request.',
        { status, code: 'SERVER_ERROR' }
      );
  }
}

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(normalizeApiError(error))
);
