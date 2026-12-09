import {
  AlertTriangle,
  Download,
  FileJson,
  FileSpreadsheet,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { t } from '../i18n/translations';
import { Language } from '../types/finance';

interface DataUtilitiesModalProps {
  isOpen: boolean;
  language: Language;
  onClose: () => void;
  onExportCSV: () => void;
  onExportJSON: () => void;
  onImportJSON: (raw: string) => void;
  onLoadDemo: () => void;
  onResetAll: () => void;
}

export function DataUtilitiesModal({
  isOpen,
  language,
  onClose,
  onExportCSV,
  onExportJSON,
  onImportJSON,
  onLoadDemo,
  onResetAll,
}: DataUtilitiesModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setConfirmReset(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportJSON(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="data-modal-title"
        className="w-full max-w-lg bg-(--bg-surface) border border-(--border-subtle) rounded-2xl shadow-xl p-6 flex flex-col gap-5"
      >
        <div className="flex items-center justify-between">
          <h2 id="data-modal-title" className="text-lg font-extrabold text-(--text-primary)">
            {t(language, 'dataUtilitiesTitle')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(language, 'close')}
            className="p-1.5 rounded-lg text-(--text-secondary) hover:bg-(--bg-surface-muted) cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-(--text-secondary) leading-relaxed">
          {t(language, 'dataUtilitiesDesc')}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              onExportCSV();
              onClose();
            }}
            className="flex items-center justify-between p-3.5 rounded-xl border border-(--border-subtle) hover:border-teal-500 bg-(--bg-surface-muted)/60 text-left cursor-pointer transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <FileSpreadsheet className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span className="text-xs font-bold text-(--text-primary)">
                {t(language, 'exportCsv')}
              </span>
            </span>
            <Download className="w-3.5 h-3.5 text-(--text-secondary)" />
          </button>

          <button
            type="button"
            onClick={() => {
              onExportJSON();
              onClose();
            }}
            className="flex items-center justify-between p-3.5 rounded-xl border border-(--border-subtle) hover:border-teal-500 bg-(--bg-surface-muted)/60 text-left cursor-pointer transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <FileJson className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span className="text-xs font-bold text-(--text-primary)">
                {t(language, 'exportJson')}
              </span>
            </span>
            <Download className="w-3.5 h-3.5 text-(--text-secondary)" />
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-between p-3.5 rounded-xl border border-(--border-subtle) hover:border-teal-500 bg-(--bg-surface-muted)/60 text-left cursor-pointer transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <Upload className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span className="text-xs font-bold text-(--text-primary)">
                {t(language, 'importJson')}
              </span>
            </span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => {
              onLoadDemo();
              onClose();
            }}
            className="flex items-center justify-between p-3.5 rounded-xl border border-(--border-subtle) hover:border-teal-500 bg-(--bg-surface-muted)/60 text-left cursor-pointer transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span className="text-xs font-bold text-(--text-primary)">
                {t(language, 'loadDemoBtn')}
              </span>
            </span>
          </button>
        </div>

        <div className="pt-3 border-t border-(--border-subtle)">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-bold cursor-pointer transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t(language, 'resetData')}</span>
            </button>
          ) : (
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 flex flex-col gap-3">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-extrabold text-red-900 dark:text-red-200">
                    {t(language, 'resetConfirmTitle')}
                  </p>
                  <p className="text-xs text-red-700 dark:text-red-300 mt-1">
                    {t(language, 'resetConfirmDesc')}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 rounded-lg bg-(--bg-surface) border border-(--border-subtle) text-xs font-bold text-(--text-primary) cursor-pointer"
                >
                  {t(language, 'cancel')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setConfirmReset(false);
                    onClose();
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                >
                  {t(language, 'confirmReset')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
