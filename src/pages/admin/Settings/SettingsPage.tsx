import { useState, type FormEvent } from 'react';
import { Save, RotateCcw } from 'lucide-react';
import { API_URL_STORAGE_KEY, getApiBaseUrl } from '../../../services/api';
import { useToast } from '../../../context/ToastContext';

export function SettingsPage() {
  const { showToast } = useToast();
  const [apiUrl, setApiUrl] = useState(getApiBaseUrl());

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = apiUrl.trim().replace(/\/$/, '');
    if (!cleaned) return;
    localStorage.setItem(API_URL_STORAGE_KEY, cleaned);
    showToast('API base URL saved', 'success');
  };

  const handleReset = () => {
    localStorage.removeItem(API_URL_STORAGE_KEY);
    setApiUrl(getApiBaseUrl());
    showToast('Reset to default environment API URL', 'info');
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <form onSubmit={handleSave} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Backend API Connection</h2>
          <p className="mt-1 text-xs text-slate-500">
            Configure the REST API base URL used by all dashboard modules.
          </p>
        </div>

        <div>
          <label htmlFor="api-base-url" className="mb-1 block text-xs font-medium text-slate-700">
            API Base URL
          </label>
          <input
            id="api-base-url"
            type="url"
            required
            value={apiUrl}
            onChange={(e) => setApiUrl(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Default
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Save className="h-4 w-4" />
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}
