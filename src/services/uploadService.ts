import { apiRequest, getApiBaseUrl, TOKEN_STORAGE_KEY } from './api';

export interface UploadedImage {
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  relativeUrl: string;
}

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/avif'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export function validateImageFiles(files: File[]): string | null {
  for (const file of files) {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return `Unsupported file type "${file.name}". Use JPEG, PNG, WEBP, or AVIF.`;
    }
    if (file.size > MAX_SIZE_BYTES) {
      return `"${file.name}" exceeds the 5 MB limit.`;
    }
  }
  return null;
}

function uploadWithProgress<T>(
  endpoint: string,
  formData: FormData,
  onProgress?: (percent: number) => void
): Promise<T> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${getApiBaseUrl()}${endpoint}`);

    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const parsed = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && parsed.success) {
          resolve(parsed.data as T);
        } else {
          reject(new Error(parsed.message || 'Upload failed'));
        }
      } catch {
        reject(new Error('Invalid server response during upload'));
      }
    };

    xhr.onerror = () => reject(new Error('Network error during upload'));
    xhr.send(formData);
  });
}

export const uploadService = {
  uploadSingle: (file: File, onProgress?: (percent: number) => void) => {
    const formData = new FormData();
    formData.append('image', file);
    return uploadWithProgress<UploadedImage>('/uploads/single', formData, onProgress);
  },

  uploadMultiple: (files: File[], onProgress?: (percent: number) => void) => {
    const formData = new FormData();
    files.forEach((file) => formData.append('images', file));
    return uploadWithProgress<UploadedImage[]>('/uploads/multiple', formData, onProgress);
  },

  deleteFile: (publicId: string) =>
    apiRequest<{ filename: string; publicId: string; deleted: boolean }>(
      `/uploads?publicId=${encodeURIComponent(publicId)}`,
      {
        method: 'DELETE',
      }
    ),
};
