import React, { useState, useRef, useEffect } from 'react';
import { parseCSV, ParseResult } from '../lib/csv';

interface CsvUploaderProps {
  onUploadSuccess: (result: ParseResult) => void;
  onClear: () => void;
  hasContacts: boolean;
  persistedCount?: number;
}

export default function CsvUploader({
  onUploadSuccess,
  onClear,
  hasContacts,
  persistedCount = 0,
}: CsvUploaderProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [stats, setStats] = useState<ParseResult | null>(null);
  const [parsingError, setParsingError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state if contacts are already loaded from storage
  useEffect(() => {
    if (hasContacts && persistedCount > 0 && !fileName) {
      setFileName('imported_contacts.csv');
      setStats({
        contacts: [], // not used directly in display once loaded from storage
        totalImported: persistedCount,
        duplicatesRemoved: 0,
        invalidRemoved: 0,
        errors: [],
      });
    } else if (!hasContacts) {
      setFileName(null);
      setStats(null);
      setParsingError(null);
    }
  }, [hasContacts, persistedCount]);

  const processFile = (file: File) => {
    if (!file.name.endsWith('.csv')) {
      setParsingError('Invalid file format. Please upload a standard CSV file.');
      setStats(null);
      return;
    }

    setFileName(file.name);
    setParsingError(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      try {
        const result = parseCSV(text);
        if (result.errors.length > 0 && result.contacts.length === 0) {
          setParsingError(result.errors[0]);
          setStats(null);
        } else {
          setStats(result);
          onUploadSuccess(result);
        }
      } catch (err: any) {
        setParsingError(err.message || 'Error parsing the CSV file.');
        setStats(null);
      }
    };
    reader.readAsText(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleReset = () => {
    setFileName(null);
    setStats(null);
    setParsingError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    onClear();
  };

  return (
    <div className="rounded-2xl border border-slate-150 bg-white p-6 shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <h3 className="text-base font-bold tracking-wide text-slate-800 dark:text-slate-100">
        1. Import Contacts
      </h3>
      <p className="mt-1 text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
        Provide a `.csv` file containing phone numbers under a column named `phone`.
      </p>

      <div className="mt-4">
        {!fileName ? (
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={onButtonClick}
            className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center cursor-pointer transition-all ${
              isDragActive
                ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/10'
                : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={handleFileChange}
            />
            <svg
              className="h-9 w-9 text-slate-400 dark:text-slate-500 mb-2 transition-transform hover:scale-105"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
            <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              Drag & drop CSV or{' '}
              <span className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline">
                browse files
              </span>
            </span>
            <span className="mt-1 text-2xs text-slate-400 dark:text-slate-500">
              Supports standard column headers containing `phone`
            </span>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4 dark:bg-slate-800/40">
              <div className="flex items-center space-x-3 overflow-hidden">
                <svg
                  className="h-7 w-7 text-emerald-500 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <div className="overflow-hidden">
                  <p className="text-sm font-semibold truncate text-slate-700 dark:text-slate-200">
                    {fileName}
                  </p>
                  {stats && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {stats.totalImported} valid numbers loaded.
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={handleReset}
                title="Clear uploaded file"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-200 transition-colors"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </button>
            </div>

            {/* Validation Audit Info */}
            {stats && (stats.duplicatesRemoved > 0 || stats.invalidRemoved > 0) && (
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-100 bg-slate-50/20 p-3 text-xs dark:border-slate-800 dark:bg-slate-900/20">
                <div>
                  <span className="text-slate-400 dark:text-slate-500">Duplicates Filtered:</span>{' '}
                  <span className="font-bold text-slate-700 dark:text-slate-350">
                    {stats.duplicatesRemoved}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 dark:text-slate-500">Errors Ignored:</span>{' '}
                  <span className="font-bold text-rose-500">
                    {stats.invalidRemoved}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Warning messages */}
        {parsingError && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-100 bg-rose-50/50 p-3 text-xs text-rose-600 dark:border-rose-900/50 dark:bg-rose-950/15 dark:text-rose-400">
            <svg
              className="h-4 w-4 flex-shrink-0 mt-0.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <div>
              <p className="font-bold">Parsing Issue</p>
              <p className="mt-0.5 opacity-90">{parsingError}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
