import React from 'react';

interface ProgressCardProps {
  total: number;
  sent: number;
  remaining: number;
  percentage: number;
}

export default function ProgressCard({ total, sent, remaining, percentage }: ProgressCardProps) {
  const roundedPercentage = Number(percentage.toFixed(1));

  return (
    <div className="space-y-6">
      {/* Stats Deck */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Contacts Card */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-150 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <div className="absolute -top-3 -right-3 h-20 w-20 rounded-full bg-emerald-500/10 dark:bg-emerald-500/5" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Total Imported
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-800 dark:text-white">
              {total.toLocaleString()}
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">contacts</span>
          </div>
        </div>

        {/* Sent Card */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-150 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <div className="absolute -top-3 -right-3 h-20 w-20 rounded-full bg-blue-500/10 dark:bg-blue-500/5" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Messages Sent
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-blue-600 dark:text-blue-400">
              {sent.toLocaleString()}
            </span>
            <span className="text-xs font-medium text-blue-500/70 dark:text-blue-400/70">delivered</span>
          </div>
        </div>

        {/* Remaining Card */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-150 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <div className="absolute -top-3 -right-3 h-20 w-20 rounded-full bg-amber-500/10 dark:bg-amber-500/5" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Remaining
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-800 dark:text-white">
              {remaining.toLocaleString()}
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">pending</span>
          </div>
        </div>

        {/* Completion Card */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-150 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <div className="absolute -top-3 -right-3 h-20 w-20 rounded-full bg-indigo-500/10 dark:bg-indigo-500/5" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Completion Rate
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {roundedPercentage}%
            </span>
          </div>
        </div>
      </div>

      {/* Progress Bar Panel */}
      <div className="rounded-2xl border border-slate-150 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold tracking-wide text-slate-700 dark:text-slate-200">
            Campaign Delivery Status
          </h3>
          <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
            {roundedPercentage}% Done
          </span>
        </div>
        <div className="h-3.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-500 transition-all duration-700 ease-out"
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
