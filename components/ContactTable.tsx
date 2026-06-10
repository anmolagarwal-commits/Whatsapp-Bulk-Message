import React from 'react';
import { Contact } from '../types';
import Pagination from './Pagination';

interface ContactTableProps {
  contacts: Contact[];
  searchQuery: string;
  onSearchChange: (query: string) => void;
  messageTemplate: string;
  onOpenWhatsApp: (phone: string) => void;
  currentPage: number;
  onPageChange: (page: number) => void;
}

export default function ContactTable({
  contacts,
  searchQuery,
  onSearchChange,
  messageTemplate,
  onOpenWhatsApp,
  currentPage,
  onPageChange,
}: ContactTableProps) {
  // Filter contacts by search query
  const filteredContacts = contacts.filter((c) =>
    c.phone.includes(searchQuery)
  );

  // Pagination Math
  const itemsPerPage = 10;
  const totalPages = Math.max(Math.ceil(filteredContacts.length / itemsPerPage), 1);
  
  // Adjust current page if it exceeds total pages after filtering
  const activePage = currentPage > totalPages ? totalPages : currentPage;

  const paginatedContacts = filteredContacts.slice(
    (activePage - 1) * itemsPerPage,
    activePage * itemsPerPage
  );

  const handleOpenWhatsApp = (phone: string) => {
    const encodedMessage = encodeURIComponent(messageTemplate);
    const url = `https://wa.me/${phone}?text=${encodedMessage}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    onOpenWhatsApp(phone);
  };

  return (
    <div className="rounded-2xl border border-slate-150 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-hidden transition-all hover:shadow-md">
      {/* Table Header Controls */}
      <div className="p-6 border-b border-slate-100 dark:border-slate-800/80">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-bold tracking-wide text-slate-800 dark:text-slate-100">
              3. Contact Directory
            </h3>
            <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
              Manage numbers and launch chats. Pages show 10 items.
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <input
              type="text"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-4 text-xs outline-none transition-all focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 dark:border-slate-850 dark:bg-slate-950/30 dark:text-slate-200 dark:focus:border-emerald-500 dark:focus:bg-slate-950"
              placeholder="Search phone number..."
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                onPageChange(1); // Reset page to 1 on search
              }}
            />
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/70 text-2xs font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:bg-slate-950/10 dark:border-slate-850/80 dark:text-slate-500">
              <th className="px-6 py-3.5">Phone Number</th>
              <th className="px-6 py-3.5">Status</th>
              <th className="px-6 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {paginatedContacts.length > 0 ? (
              paginatedContacts.map((contact, index) => (
                <tr
                  key={`${contact.phone}-${index}`}
                  className="hover:bg-slate-50/30 dark:hover:bg-slate-900/20 text-xs text-slate-700 dark:text-slate-350 transition-colors"
                >
                  <td className="px-6 py-4 font-mono font-medium tracking-wide">
                    {contact.phone}
                  </td>
                  <td className="px-6 py-4">
                    {contact.status === 'Sent' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-3xs font-bold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-450">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Sent
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-3xs font-bold text-amber-700 dark:bg-amber-950/30 dark:text-amber-450">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                        Pending
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleOpenWhatsApp(contact.phone)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-1.5 text-2xs font-bold text-white hover:bg-emerald-600 active:scale-95 transition-all dark:bg-emerald-600 dark:hover:bg-emerald-500"
                    >
                      <svg
                        className="h-3.5 w-3.5"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.717-1.458L0 24zm6.59-4.846c1.6.95 3.16 1.455 4.777 1.456 5.485 0 9.95-4.46 9.954-9.94.002-2.656-1.032-5.153-2.902-7.025C16.608 1.775 14.11 .74 11.45.74 5.965.74 1.5 5.201 1.496 10.686c-.001 1.67.444 3.298 1.293 4.722L1.83 20.895l5.805-1.52.012-.006.002-.001zM17.472 14.382c-.32-.16-1.89-.933-2.185-1.043-.294-.11-.508-.16-.723.16-.215.32-.83.16-.215-.32-.83.16-1.02.16-1.185-.166-.327-.163-1.383-.51-2.63-1.627-.975-.87-1.633-1.947-1.824-2.274-.19-.327-.02-.504.143-.666.147-.146.32-.375.482-.563.16-.188.214-.32.32-.533.11-.213.054-.4-.028-.56-.08-.16-.723-1.74-.99-2.388-.262-.63-.517-.544-.723-.555l-.613-.012c-.226 0-.589.085-.898.423-.308.337-1.182 1.157-1.182 2.819 0 1.66 1.207 3.26 1.37 3.483.165.222 2.374 3.626 5.752 5.082.804.346 1.432.553 1.92.708.807.257 1.54.22 2.12.134.646-.097 1.89-.773 2.156-1.482.266-.71.266-1.317.187-1.442-.08-.125-.294-.205-.613-.365z" />
                      </svg>
                      Open WhatsApp
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={3} className="px-6 py-12 text-center text-slate-400 dark:text-slate-500">
                  {contacts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center">
                      <svg className="h-10 w-10 text-slate-350 dark:text-slate-655 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                      <p className="font-semibold text-sm">No contacts imported</p>
                      <p className="text-2xs mt-0.5 max-w-[200px]">Upload a CSV file above to populate the directory.</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center">
                      <svg className="h-10 w-10 text-slate-350 dark:text-slate-655 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      <p className="font-semibold text-sm">No search results</p>
                      <p className="text-2xs mt-0.5">We couldn't find any numbers matching "{searchQuery}".</p>
                    </div>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {filteredContacts.length > 0 && (
        <Pagination
          currentPage={activePage}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}
