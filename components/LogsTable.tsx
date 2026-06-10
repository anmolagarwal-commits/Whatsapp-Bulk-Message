import React from 'react';
import { LogEntry } from '../types';

interface LogsTableProps {
  logs: LogEntry[];
}

export default function LogsTable({ logs }: LogsTableProps) {
  // Sort logs by timestamp descending (newest first)
  const sortedLogs = [...logs].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return (
    <div className="rounded-2xl border border-slate-150 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-hidden transition-all hover:shadow-md">
      {/* Header */}
      <div className="p-6 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold tracking-wide text-slate-800 dark:text-slate-100">
            Campaign Logs
          </h3>
          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
            Real-time feed of initiated WhatsApp messages.
          </p>
        </div>
        <span className="rounded-xl bg-slate-100 px-2.5 py-1 text-3xs font-extrabold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
          {logs.length} Logged
        </span>
      </div>

      {/* Logs Table Area */}
      <div className="max-h-[300px] overflow-y-auto">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 bg-slate-50/90 backdrop-blur-xs text-2xs font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:bg-slate-950/80 dark:border-slate-850/80 dark:text-slate-500 z-10">
            <tr>
              <th className="px-6 py-3">Phone Number</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3 text-right">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {sortedLogs.length > 0 ? (
              sortedLogs.map((log, index) => {
                const date = new Date(log.timestamp);
                const formattedTime = date.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                });
                const formattedDate = date.toLocaleDateString([], {
                  month: 'short',
                  day: 'numeric',
                });

                return (
                  <tr
                    key={`${log.phone}-${log.timestamp}-${index}`}
                    className="hover:bg-slate-50/20 dark:hover:bg-slate-900/10 text-2xs text-slate-700 dark:text-slate-350 transition-colors"
                  >
                    <td className="px-6 py-3.5 font-mono font-semibold">
                      {log.phone}
                    </td>
                    <td className="px-6 py-3.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-extrabold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-450">
                        <span className="h-1 w-1 rounded-full bg-emerald-500" />
                        {log.status}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right font-medium text-slate-400 dark:text-slate-550">
                      {formattedDate}, {formattedTime}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={3} className="px-6 py-10 text-center text-slate-400 dark:text-slate-500 italic">
                  <div className="flex flex-col items-center justify-center p-4">
                    <svg className="h-7 w-7 text-slate-300 dark:text-slate-600 mb-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>No messages sent yet.</span>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
