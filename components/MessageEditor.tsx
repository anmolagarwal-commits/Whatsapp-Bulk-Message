import React from 'react';

interface MessageEditorProps {
  value: string;
  onChange: (value: string) => void;
}

export default function MessageEditor({ value, onChange }: MessageEditorProps) {
  const charCount = value.length;
  const wordCount = value.trim() === '' ? 0 : value.trim().split(/\s+/).length;

  return (
    <div className="rounded-2xl border border-slate-150 bg-white p-6 shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <h3 className="text-base font-bold tracking-wide text-slate-800 dark:text-slate-100">
        2. Compose Message
      </h3>
      <p className="mt-1 text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
        Write the custom message template. It will be sent exactly as entered.
      </p>

      <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Editor Area */}
        <div className="flex flex-col">
          <label htmlFor="message-textarea" className="sr-only">
            Message Template
          </label>
          <textarea
            id="message-textarea"
            rows={8}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-sm outline-none transition-all focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-200 dark:focus:border-emerald-500 dark:focus:bg-slate-950"
            placeholder="Type your message here..."
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
          <div className="mt-2.5 flex items-center justify-between text-xs text-slate-400 dark:text-slate-500">
            <span>
              {wordCount.toLocaleString()} {wordCount === 1 ? 'word' : 'words'}
            </span>
            <span>
              {charCount.toLocaleString()} {charCount === 1 ? 'character' : 'characters'}
            </span>
          </div>
        </div>

        {/* WhatsApp Mock Chat Bubble Preview */}
        <div className="flex flex-col rounded-xl border border-slate-100 bg-[#efeae2] overflow-hidden dark:border-slate-800 dark:bg-slate-950/20">
          {/* Header */}
          <div className="flex items-center gap-2.5 bg-[#075e54] px-4 py-2.5 text-white">
            <div className="h-7 w-7 flex items-center justify-center rounded-full bg-emerald-700/60 font-semibold text-xs text-emerald-100 uppercase">
              Preview
            </div>
            <div>
              <p className="text-xs font-bold leading-tight">Recipient Preview</p>
              <p className="text-3xs text-emerald-100 leading-none">Online</p>
            </div>
          </div>

          {/* Chat Pane */}
          <div className="flex-1 p-4 flex flex-col justify-end min-h-[140px] max-h-[180px] overflow-y-auto">
            {value.trim() ? (
              <div className="relative self-start max-w-[85%] rounded-lg bg-white p-3 text-xs leading-relaxed shadow-sm text-slate-800 dark:bg-emerald-900 dark:text-emerald-50">
                {/* Message bubble tail */}
                <div className="absolute top-0 -left-1.5 h-3 w-3 bg-white [clip-path:polygon(100%_0,0_0,100%_100%)] dark:bg-emerald-900" />
                <p className="whitespace-pre-wrap break-words">{value}</p>
                <p className="mt-1 text-right text-3xs text-slate-400 dark:text-emerald-300">
                  {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            ) : (
              <div className="self-center text-center text-xs text-slate-400 dark:text-slate-500 italic p-6">
                Your message preview will appear here
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
