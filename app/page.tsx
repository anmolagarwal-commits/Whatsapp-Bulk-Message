'use client';

import React, { useState, useEffect } from 'react';
import { Contact, LogEntry, DashboardStats } from '../types';
import { getFromStorage, saveToStorage } from '../lib/storage';
import { ParseResult } from '../lib/csv';

// Components
import ProgressCard from '../components/ProgressCard';
import CsvUploader from '../components/CsvUploader';
import MessageEditor from '../components/MessageEditor';
import ContactTable from '../components/ContactTable';
import LogsTable from '../components/LogsTable';

export default function DashboardPage() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [messageTemplate, setMessageTemplate] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  // 1. Initial State Loading (Solves Hydration Mismatch)
  useEffect(() => {
    setContacts(getFromStorage<Contact[]>('whatsapp_contacts', []));
    setLogs(getFromStorage<LogEntry[]>('whatsapp_logs', []));
    setMessageTemplate(getFromStorage<string>('whatsapp_message_template', ''));
    
    const storedTheme = getFromStorage<boolean | null>('whatsapp_dark_mode', null);
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = storedTheme !== null ? storedTheme : systemPrefersDark;
    setDarkMode(initialTheme);
    
    setIsLoaded(true);
  }, []);

  // 2. Theme synchronization
  useEffect(() => {
    if (!isLoaded) return;
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    saveToStorage('whatsapp_dark_mode', darkMode);
  }, [darkMode, isLoaded]);

  // 3. Data persistence syncing
  useEffect(() => {
    if (isLoaded) {
      saveToStorage('whatsapp_contacts', contacts);
    }
  }, [contacts, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      saveToStorage('whatsapp_logs', logs);
    }
  }, [logs, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      saveToStorage('whatsapp_message_template', messageTemplate);
    }
  }, [messageTemplate, isLoaded]);

  // Auto-hide toast notifications
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Stats Calculations
  const total = contacts.length;
  const sent = contacts.filter((c) => c.status === 'Sent').length;
  const remaining = total - sent;
  const percentage = total > 0 ? (sent / total) * 100 : 0;

  // Actions
  const handleUploadSuccess = (result: ParseResult) => {
    setContacts(result.contacts);
    setCurrentPage(1);
    setToast({
      message: `Successfully loaded ${result.totalImported} contacts. Duplicates: ${result.duplicatesRemoved}, Errors: ${result.invalidRemoved}`,
      type: result.invalidRemoved > 0 ? 'info' : 'success',
    });
  };

  const handleClearContacts = () => {
    setContacts([]);
    setLogs([]);
    setCurrentPage(1);
    setToast({
      message: 'Dashboard contacts and campaign logs have been cleared.',
      type: 'info',
    });
  };

  const handleResetCampaign = () => {
    if (contacts.length === 0) return;
    const reset = contacts.map((c) => ({ ...c, status: 'Pending' as const }));
    setContacts(reset);
    setLogs([]);
    setCurrentPage(1);
    setToast({
      message: 'All contacts reset back to Pending. Delivery logs cleared.',
      type: 'success',
    });
  };

  const handleOpenWhatsApp = (phone: string) => {
    // 1. Update contact status to Sent
    setContacts((prev) =>
      prev.map((c) => (c.phone === phone ? { ...c, status: 'Sent' } : c))
    );

    // 2. Add entry to Logs
    const newLog: LogEntry = {
      phone,
      status: 'Sent',
      timestamp: new Date().toISOString(),
    };
    setLogs((prev) => [newLog, ...prev]);

    setToast({
      message: `Opened link for ${phone}. Marked as Sent.`,
      type: 'success',
    });
  };

  const handleExportSent = () => {
    const sentContacts = contacts.filter((c) => c.status === 'Sent');
    if (sentContacts.length === 0) {
      setToast({
        message: 'No messages have been sent yet. Click "Open WhatsApp" on contacts first.',
        type: 'error',
      });
      return;
    }

    const csvContent = ['phone,status'];
    sentContacts.forEach((c) => {
      csvContent.push(`${c.phone},${c.status}`);
    });

    const blob = new Blob([csvContent.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `whatsapp_sent_contacts_${new Date().toISOString().split('T')[0]}.csv`
    );
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setToast({
      message: `Exported ${sentContacts.length} sent contacts successfully.`,
      type: 'success',
    });
  };

  // Prevent flash of white during loading
  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-200 transition-colors duration-300">
      
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex max-w-sm transform items-start gap-3 rounded-2xl border p-4 shadow-xl animate-bounce-short transition-all bg-white border-slate-100 dark:bg-slate-900 dark:border-slate-800">
          <div className="flex-shrink-0 mt-0.5">
            {toast.type === 'success' ? (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                ✓
              </span>
            ) : toast.type === 'error' ? (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400">
                ✕
              </span>
            ) : (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                ℹ
              </span>
            )}
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-850 dark:text-slate-250">Notification</p>
            <p className="mt-0.5 text-2xs leading-relaxed text-slate-500 dark:text-slate-400">{toast.message}</p>
          </div>
        </div>
      )}

      {/* Main Header navigation */}
      <header className="sticky top-0 z-35 border-b border-slate-200 bg-white/80 backdrop-blur-md dark:border-slate-850 dark:bg-slate-950/80">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo Icon */}
            <div className="h-9 w-9 flex items-center justify-center rounded-xl bg-emerald-500 text-white shadow-md shadow-emerald-500/20">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-slate-850 dark:text-white sm:text-lg">
                WhatsApp Contact Sender
              </h1>
              <p className="text-3xs text-slate-400 dark:text-slate-500 font-semibold tracking-wide uppercase">Campaign Orchestration</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Theme Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-250 transition-all cursor-pointer"
              title="Toggle theme mode"
              id="theme-toggle"
            >
              {darkMode ? (
                // Sun Icon
                <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m12.728 12.728l.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                </svg>
              ) : (
                // Moon Icon
                <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>

            {/* Campaign reset options */}
            {total > 0 && (
              <>
                <button
                  onClick={handleResetCampaign}
                  className="rounded-xl border border-slate-200 px-3.5 py-2 text-2xs font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-350 dark:hover:bg-slate-900 transition-all cursor-pointer"
                  id="reset-campaign-btn"
                >
                  Reset Status
                </button>
                <button
                  onClick={handleClearContacts}
                  className="rounded-xl border border-rose-200/50 bg-rose-50/10 px-3.5 py-2 text-2xs font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-950/30 dark:hover:bg-rose-950/20 transition-all cursor-pointer"
                  id="clear-dashboard-btn"
                >
                  Clear All
                </button>
              </>
            )}

            {/* Export sent button */}
            {sent > 0 && (
              <button
                onClick={handleExportSent}
                className="rounded-xl bg-emerald-500 px-3.5 py-2 text-2xs font-bold text-white hover:bg-emerald-600 shadow-md shadow-emerald-500/10 active:scale-95 transition-all dark:bg-emerald-600 dark:hover:bg-emerald-500 cursor-pointer"
                id="export-sent-btn"
              >
                Export Sent Contacts
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 flex-1 w-full space-y-6">
        
        {/* Step-by-step guidance reminder banner for personal use */}
        <div className="rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-indigo-500/10 p-5 border border-emerald-500/20 dark:from-emerald-500/5 dark:via-transparent dark:to-indigo-500/5 dark:border-emerald-500/10">
          <div className="flex gap-3">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white text-3xs font-extrabold">
              !
            </span>
            <div>
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">How to use this dashboard:</h4>
              <p className="mt-1 text-2xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-3xl">
                1. Upload your CSV file containing a list of numbers. 2. Write your custom template (draft will autosave). 3. Click <span className="font-semibold text-emerald-600 dark:text-emerald-400">Open WhatsApp</span> next to any record to open WhatsApp Web and dispatch it. The item status will automatically advance to <span className="font-semibold text-emerald-600 dark:text-emerald-400">Sent</span>.
              </p>
            </div>
          </div>
        </div>

        {/* Dashboard statistics section */}
        <ProgressCard
          total={total}
          sent={sent}
          remaining={remaining}
          percentage={percentage}
        />

        {/* Action center split columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left panel: Upload & Composer */}
          <div className="lg:col-span-5 space-y-6">
            <CsvUploader
              onUploadSuccess={handleUploadSuccess}
              onClear={handleClearContacts}
              hasContacts={total > 0}
              persistedCount={total}
            />
            <MessageEditor
              value={messageTemplate}
              onChange={setMessageTemplate}
            />
          </div>

          {/* Right panel: Table Directory & Logger */}
          <div className="lg:col-span-7 space-y-6">
            <ContactTable
              contacts={contacts}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              messageTemplate={messageTemplate}
              onOpenWhatsApp={handleOpenWhatsApp}
              currentPage={currentPage}
              onPageChange={setCurrentPage}
            />
            <LogsTable logs={logs} />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-6 text-center text-3xs font-semibold tracking-wider text-slate-400 dark:border-slate-850 dark:text-slate-600 mt-auto bg-white/20 dark:bg-slate-950/20">
        <p>WHATSAPP CONTACT SENDER &copy; {new Date().getFullYear()} &middot; DESIGNED FOR SECURE PERSONAL CAMPAIGN USE</p>
      </footer>
    </div>
  );
}
