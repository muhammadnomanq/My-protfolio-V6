'use client';

import { useRef, useState } from 'react';
import { Upload, FileText, Loader2, CheckCircle2, AlertTriangle, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export type UploadResult = {
  sessionId: string;
  chunks: number;
  textLength: number;
  preview: string;
  fullText: string;
  fileName: string;
};

type Props = {
  onUploaded: (r: UploadResult) => void;
  onCleared?: () => void;
  uploaded?: UploadResult | null;
  compact?: boolean;
};

export default function PdfUploader({ onUploaded, onCleared, uploaded, compact }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [drag, setDrag] = useState(false);

  async function handleFile(file: File) {
    setErr('');
    if (file.size > 8 * 1024 * 1024) {
      setErr('File too large (max 8 MB).');
      return;
    }
    if (!file.type.includes('pdf')) {
      setErr('Only PDF files are supported.');
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Upload failed');
      onUploaded({ ...data, fileName: file.name });
    } catch (e: any) {
      setErr(e?.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  }

  if (uploaded) {
    return (
      <div className="card p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-accent/10 text-accent flex items-center justify-center">
          <FileText size={18} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium truncate">{uploaded.fileName}</div>
          <div className="text-xs text-ink-muted">
            {uploaded.chunks} chunks · {uploaded.textLength.toLocaleString()} chars
            indexed
          </div>
        </div>
        <button
          onClick={() => onCleared?.()}
          className="text-ink-muted hover:text-accent p-2"
          aria-label="Remove file"
        >
          <X size={16} />
        </button>
      </div>
    );
  }

  return (
    <div>
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          const f = e.dataTransfer.files?.[0];
          if (f) handleFile(f);
        }}
        className={cn(
          'relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed transition cursor-pointer',
          compact ? 'p-6' : 'p-10',
          drag
            ? 'border-accent bg-accent/5'
            : 'border-ink-line hover:border-accent/50 bg-bg-soft/30'
        )}
      >
        <input
          ref={input}
          type="file"
          accept="application/pdf"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
          }}
        />
        {loading ? (
          <>
            <Loader2 className="animate-spin text-accent" size={24} />
            <p className="mt-3 text-sm text-ink-muted">
              Extracting text & embedding chunks…
            </p>
          </>
        ) : (
          <>
            <Upload className="text-ink-muted" size={22} />
            <p className="mt-3 text-sm">
              <span className="text-ink">Drop a CV PDF here</span>{' '}
              <span className="text-ink-muted">or click to browse</span>
            </p>
            <p className="mt-1 text-xs text-ink-dim">PDF only · max 8 MB</p>
          </>
        )}
      </label>
      {err ? (
        <div className="mt-3 flex items-center gap-2 text-sm text-accent">
          <AlertTriangle size={14} />
          {err}
        </div>
      ) : null}
    </div>
  );
}
