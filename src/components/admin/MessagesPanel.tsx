import { useState } from 'react';
import { Archive, Check, Mail, Search, Trash2 } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import type { MessageStatus } from '../../types/portfolio';

export function MessagesPanel({ onNotify }: { onNotify: (msg: string) => void }) {
  const { messages, updateMessageStatus, deleteMessage } = usePortfolio();
  const [filter, setFilter] = useState<'all' | MessageStatus>('all');
  const [search, setSearch] = useState('');

  const filtered = messages.filter((m) => {
    const matchesStatus = filter === 'all' || m.status === filter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.message.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const handleStatus = async (id: string, status: MessageStatus) => {
    await updateMessageStatus(id, status);
    onNotify(`Marked message as ${status}.`);
  };

  const handleDelete = async (id: string) => {
    await deleteMessage(id);
    onNotify('Message deleted.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">Contact Messages</h2>
        <p className="text-sm text-[#A1A1AA]">
          Review inquiries submitted from your public portfolio contact form.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search messages..."
            className="w-full pl-10 pr-4 py-2 text-sm rounded-xl bg-[#111116] border border-[#8B5CF6]/25 text-white placeholder:text-[#A1A1AA]/60 focus:outline-none focus:border-[#8B5CF6]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'unread', 'read', 'archived'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border capitalize transition-all cursor-pointer ${
                filter === status
                  ? 'bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] text-white border-[#D4AF37]/40 font-semibold'
                  : 'bg-[#111116] text-[#A1A1AA] border-[#8B5CF6]/20 hover:text-white'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[#111116] border border-[#8B5CF6]/20 rounded-2xl p-12 text-center space-y-2">
          <p className="font-display text-lg font-semibold text-white">No messages found</p>
          <p className="text-sm text-[#A1A1AA]">
            Visitor inquiries sent through your Contact section will appear here in real time.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((msg) => (
            <div
              key={msg.id}
              className="bg-[#111116] border border-[#8B5CF6]/20 rounded-2xl p-5 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#A1A1AA]">
                  <span className="font-semibold text-sm text-white">{msg.name}</span>
                  <span aria-hidden="true">·</span>
                  <a
                    href={`mailto:${msg.email}`}
                    className="text-[#D4AF37] hover:underline"
                  >
                    {msg.email}
                  </a>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">
                    {new Date(msg.createdAtMs).toLocaleString()}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`capitalize font-medium ${
                      msg.status === 'unread'
                        ? 'text-[#C084FC]'
                        : msg.status === 'archived'
                          ? 'text-[#A1A1AA]/60'
                          : 'text-[#A1A1AA]'
                    }`}
                  >
                    {msg.status}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={`mailto:${msg.email}?subject=${encodeURIComponent('Re: Portfolio Inquiry')}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#050507] border border-[#8B5CF6]/25 text-white hover:border-[#D4AF37]/50"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    Reply
                  </a>
                  {msg.status !== 'read' && (
                    <button
                      type="button"
                      onClick={() => handleStatus(msg.id, 'read')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#050507] border border-[#8B5CF6]/25 text-white hover:border-[#D4AF37]/50 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Mark Read
                    </button>
                  )}
                  {msg.status !== 'archived' && (
                    <button
                      type="button"
                      onClick={() => handleStatus(msg.id, 'archived')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#050507] border border-[#8B5CF6]/25 text-[#A1A1AA] hover:text-white cursor-pointer"
                    >
                      <Archive className="w-3.5 h-3.5" />
                      Archive
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(msg.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-rose-500/10 text-rose-300 border border-rose-500/20 hover:bg-rose-500/20 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>

              <p className="text-sm text-[#A1A1AA] leading-relaxed whitespace-pre-wrap">
                {msg.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
