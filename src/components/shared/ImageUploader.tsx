import { useRef, useState, type ChangeEvent } from 'react';
import { Upload, Trash2, Image as ImageIcon } from 'lucide-react';
import { uploadService, validateImageFiles, type UploadedImage } from '../../services/uploadService';
import { useToast } from '../../context/ToastContext';

interface ImageUploaderProps {
  label?: string;
  value?: { url?: string; filename?: string };
  multiple?: boolean;
  onUploaded: (files: UploadedImage[]) => void;
  onRemoved?: () => void;
}

export function ImageUploader({
  label = 'Upload Image',
  value,
  multiple = false,
  onUploaded,
  onRemoved,
}: ImageUploaderProps) {
  const { showToast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const fileList = Array.from(e.target.files || []);
    if (fileList.length === 0) return;

    const validationError = validateImageFiles(fileList);
    if (validationError) {
      showToast(validationError, 'error');
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      if (multiple) {
        const uploaded = await uploadService.uploadMultiple(fileList, setProgress);
        onUploaded(uploaded);
        showToast(`${uploaded.length} image(s) uploaded`, 'success');
      } else {
        const uploaded = await uploadService.uploadSingle(fileList[0], setProgress);
        onUploaded([uploaded]);
        showToast('Image uploaded successfully', 'success');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleRemove = async () => {
    if (value?.filename) {
      await uploadService.deleteFile(value.filename).catch(() => {});
    }
    onRemoved?.();
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-700">{label}</span>
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple={multiple}
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-60"
          >
            <Upload className="h-3.5 w-3.5" />
            {uploading ? `Uploading ${progress}%` : value?.url ? 'Replace Image' : multiple ? 'Upload Images' : 'Upload Image'}
          </button>
          {value?.url && onRemoved && (
            <button
              type="button"
              onClick={handleRemove}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </button>
          )}
        </div>
      </div>

      {uploading && (
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {!multiple && value?.url ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          <img src={value.url} alt={label} className="h-44 w-full object-cover" />
        </div>
      ) : !multiple ? (
        <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500">
          <ImageIcon className="mr-2 h-4 w-4 text-slate-400" />
          JPEG, PNG, WEBP, AVIF up to 5 MB
        </div>
      ) : null}
    </div>
  );
}
