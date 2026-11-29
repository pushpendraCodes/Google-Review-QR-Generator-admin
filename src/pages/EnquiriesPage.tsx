import { useState } from 'react';
import {
  Inbox,
  Mail,
  MailOpen,
  MessageSquareReply,
  Archive,
  Trash2,
  X,
  Loader2,
  AlertTriangle,
  Clock,
} from 'lucide-react';
import {
  useGetEnquiryStatsQuery,
  useListEnquiriesQuery,
  useUpdateEnquiryMutation,
  useReplyEnquiryMutation,
  useDeleteEnquiryMutation,
  type ContactEnquiry,
  type EnquiryStatus,
  type EnquirySort,
} from '../store/api/adminEnquiriesApi';
import Pagination from '../components/common/Pagination';
import {
  PageHeader,
  Card,
  StatCard,
  FilterChips,
  Select,
  SearchInput,
  FetchBar,
  EmptyState,
  ErrorState,
  Toast,
  type Notice,
} from '../components/ui';
import { useDebounced, usePageForFilters } from '../hooks/useListControls';
import { apiErrorMessage, formatDate, formatNumber, timeAgo } from '../lib/format';

const STATUS_STYLE: Record<EnquiryStatus, string> = {
  new: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  read: 'bg-sky-50 text-sky-700 ring-sky-200',
  replied: 'bg-violet-50 text-violet-700 ring-violet-200',
  archived: 'bg-gray-50 text-gray-600 ring-gray-200',
};

const EnquiryRow = ({
  enquiry,
  index,
  expanded,
  onToggle,
  onNotice,
  onDelete,
  onReply,
}: {
  enquiry: ContactEnquiry;
  index: number;
  expanded: boolean;
  onToggle: () => void;
  onNotice: (n: Notice) => void;
  onDelete: (e: ContactEnquiry) => void;
  onReply: (e: ContactEnquiry) => void;
}) => {
  const [note, setNote] = useState(enquiry.adminNote || '');
  const [update, { isLoading }] = useUpdateEnquiryMutation();

  const run = async (
    body: { status?: EnquiryStatus; adminNote?: string },
    success: string,
  ) => {
    try {
      await update({ id: enquiry._id, ...body }).unwrap();
      onNotice({ type: 'success', text: success });
    } catch (err) {
      onNotice({ type: 'error', text: apiErrorMessage(err, 'Failed to update enquiry') });
    }
  };

  const open = () => {
    onToggle();
    if (enquiry.status === 'new') {
      void run({ status: 'read' }, 'Marked as read');
    }
  };

  return (
    <article
      className={`rounded-2xl border bg-white p-5 shadow-sm transition-all duration-300 animate-fade-up ${
        enquiry.status === 'new'
          ? 'border-emerald-300 ring-1 ring-emerald-100'
          : 'border-[#E3EEE7]'
      }`}
      style={{ animationDelay: `${index * 35}ms` }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-semibold text-gray-900">{enquiry.name}</h3>
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ${STATUS_STYLE[enquiry.status]}`}
            >
              {enquiry.status}
            </span>
          </div>
          <p className="mt-0.5 truncate text-xs text-gray-500">
            <a href={`mailto:${enquiry.email}`} className="hover:text-[#1A6B45]">
              {enquiry.email}
            </a>
            {enquiry.phone ? (
              <>
                {' · '}
                <a href={`tel:${enquiry.phone}`} className="hover:text-[#1A6B45]">
                  {enquiry.phone}
                </a>
              </>
            ) : null}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2 text-xs text-gray-400">
          <Clock className="h-3.5 w-3.5" />
          <span title={formatDate(enquiry.createdAt)}>{timeAgo(enquiry.createdAt)}</span>
        </div>
      </div>

      <p className={`mt-3 text-sm text-gray-700 whitespace-pre-wrap ${expanded ? '' : 'line-clamp-2'}`}>
        {enquiry.message}
      </p>

      {!expanded ? (
        <button
          type="button"
          onClick={open}
          className="mt-3 text-xs font-semibold text-[#1A6B45] hover:underline"
        >
          View & manage
        </button>
      ) : (
        <div className="mt-4 space-y-3 border-t border-[#EEF3EF] pt-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['new', 'New'],
                ['read', 'Read'],
                ['replied', 'Replied'],
                ['archived', 'Archived'],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                disabled={isLoading || enquiry.status === value}
                onClick={() => void run({ status: value }, `Marked as ${label.toLowerCase()}`)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
                  enquiry.status === value
                    ? 'bg-[#1A6B45] text-white'
                    : 'bg-[#F4F7F4] text-gray-600 hover:bg-[#E8F5EE]'
                }`}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => onReply(enquiry)}
              className="inline-flex items-center gap-1 rounded-lg bg-[#E8F5EE] px-2.5 py-1.5 text-xs font-semibold text-[#1A6B45] hover:bg-[#d7efe3]"
            >
              <MessageSquareReply className="h-3.5 w-3.5" />
              Reply by email
            </button>
            <button
              type="button"
              onClick={() => onDelete(enquiry)}
              className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-gray-400">
              Admin note
            </label>
            <div className="flex gap-2">
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Internal note…"
                className="flex-1 rounded-xl border border-[#E3EEE7] bg-white px-3 py-2 text-sm outline-none focus:border-[#1A6B45] focus:ring-2 focus:ring-[#1A6B45]/15"
              />
              <button
                type="button"
                disabled={isLoading || note === (enquiry.adminNote || '')}
                onClick={() => void run({ adminNote: note }, 'Note saved')}
                className="rounded-xl bg-[#1A6B45] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
};

const EnquiriesPage = () => {
  const [searchInput, setSearchInput] = useState('');
  const [status, setStatus] = useState<EnquiryStatus | ''>('');
  const [sort, setSort] = useState<EnquirySort>('newest');
  const [limit, setLimit] = useState(20);
  const [notice, setNotice] = useState<Notice>(null);
  const [toDelete, setToDelete] = useState<ContactEnquiry | null>(null);
  const [replyTo, setReplyTo] = useState<ContactEnquiry | null>(null);
  const [replySubject, setReplySubject] = useState('Re: Your enquiry on getreviewqr.com');
  const [replyMessage, setReplyMessage] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const search = useDebounced(searchInput.trim());
  const [page, setPage] = usePageForFilters(JSON.stringify([search, status, sort, limit]));

  const { data: stats } = useGetEnquiryStatsQuery();
  const { data, isLoading, isFetching, isError, error, refetch } = useListEnquiriesQuery({
    page,
    limit,
    search: search || undefined,
    status,
    sort,
  });
  const [deleteEnquiry, { isLoading: isDeleting }] = useDeleteEnquiryMutation();
  const [replyEnquiry, { isLoading: isReplying }] = useReplyEnquiryMutation();

  const enquiries = data?.enquiries ?? [];
  const pagination = data?.pagination ?? { total: 0, totalPages: 0, page: 1, limit: 20 };
  const hasFilters = !!(search || status);

  const openReply = (enquiry: ContactEnquiry) => {
    setReplyTo(enquiry);
    setReplySubject('Re: Your enquiry on getreviewqr.com');
    setReplyMessage(
      `Hi ${enquiry.name},\n\nThanks for getting in touch with ReviewQR.\n\n\n\nBest regards,\nThe ReviewQR team`,
    );
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteEnquiry(toDelete._id).unwrap();
      setNotice({ type: 'success', text: 'Enquiry deleted' });
    } catch (err) {
      setNotice({ type: 'error', text: apiErrorMessage(err, 'Failed to delete enquiry') });
    } finally {
      setToDelete(null);
    }
  };

  const sendReply = async () => {
    if (!replyTo) return;
    const message = replyMessage.trim();
    if (!message) {
      setNotice({ type: 'error', text: 'Write a reply message first' });
      return;
    }
    try {
      await replyEnquiry({
        id: replyTo._id,
        subject: replySubject.trim() || undefined,
        message,
      }).unwrap();
      setNotice({ type: 'success', text: `Reply sent to ${replyTo.email}` });
      setReplyTo(null);
      setReplyMessage('');
    } catch (err) {
      setNotice({ type: 'error', text: apiErrorMessage(err, 'Failed to send reply email') });
    }
  };

  return (
    <div className="min-h-screen flex-1 bg-[#F4F7F4]">
      <PageHeader
        title="Contact enquiries"
        subtitle={
          stats
            ? `${formatNumber(stats.unread)} unread · ${formatNumber(stats.total)} total`
            : 'Messages from the website contact form'
        }
      />
      <Toast notice={notice} onClose={() => setNotice(null)} />

      <div className="space-y-5 px-6 py-6 sm:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {!stats ? (
            Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-[118px] rounded-2xl" />)
          ) : (
            <>
              <StatCard label="Unread (new)" value={stats.unread} icon={Mail} accent="#1A6B45" delay={0} />
              <StatCard label="Last 30 days" value={stats.last30} icon={Inbox} accent="#0EA5E9" delay={40} />
              <StatCard label="Replied" value={stats.byStatus.replied} icon={MessageSquareReply} accent="#7C3AED" delay={80} />
              <StatCard label="Archived" value={stats.byStatus.archived} icon={Archive} accent="#6B7280" delay={120} />
            </>
          )}
        </div>

        <Card
          flush
          title="All enquiries"
          icon={Inbox}
          delay={160}
          action={
            <SearchInput
              value={searchInput}
              onChange={setSearchInput}
              placeholder="Search name, email, phone, message…"
              className="w-full sm:w-80"
            />
          }
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEF3EF] px-5 py-3">
            <FilterChips<EnquiryStatus | ''>
              value={status}
              onChange={setStatus}
              options={[
                { value: '', label: 'All', count: stats?.total },
                { value: 'new', label: 'New', count: stats?.byStatus.new },
                { value: 'read', label: 'Read', count: stats?.byStatus.read },
                { value: 'replied', label: 'Replied', count: stats?.byStatus.replied },
                { value: 'archived', label: 'Archived', count: stats?.byStatus.archived },
              ]}
            />
            <Select<EnquirySort>
              value={sort}
              onChange={setSort}
              options={[
                { value: 'newest', label: 'Newest first' },
                { value: 'oldest', label: 'Oldest first' },
              ]}
            />
          </div>

          <FetchBar show={isFetching && !isLoading} />

          <div className="space-y-3 p-5">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)
            ) : isError ? (
              <ErrorState message={apiErrorMessage(error, 'Failed to load enquiries')} onRetry={refetch} />
            ) : enquiries.length === 0 ? (
              <EmptyState
                icon={MailOpen}
                title={hasFilters ? 'No matching enquiries' : 'No enquiries yet'}
                description={
                  hasFilters
                    ? 'Try clearing search or status filters.'
                    : 'New contact form submissions will show up here.'
                }
              />
            ) : (
              enquiries.map((enquiry, index) => (
                <EnquiryRow
                  key={enquiry._id}
                  enquiry={enquiry}
                  index={index}
                  expanded={expandedId === enquiry._id}
                  onToggle={() =>
                    setExpandedId((id) => (id === enquiry._id ? null : enquiry._id))
                  }
                  onNotice={setNotice}
                  onDelete={setToDelete}
                  onReply={openReply}
                />
              ))
            )}
          </div>

          <Pagination
            currentPage={page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
            totalItems={pagination.total}
            itemsPerPage={limit}
            onItemsPerPageChange={setLimit}
          />
        </Card>
      </div>

      {replyTo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
          <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-[#EEF3EF] px-5 py-4">
              <div>
                <h3 className="text-base font-semibold text-gray-900">Reply by email</h3>
                <p className="mt-0.5 text-sm text-gray-500">
                  To {replyTo.name} &lt;{replyTo.email}&gt;
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReplyTo(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 overflow-y-auto px-5 py-4">
              <div className="rounded-xl bg-[#F4F7F4] p-3 text-xs text-gray-600">
                <p className="mb-1 font-semibold uppercase tracking-wide text-gray-400">Their message</p>
                <p className="whitespace-pre-wrap">{replyTo.message}</p>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">Subject</label>
                <input
                  value={replySubject}
                  onChange={(e) => setReplySubject(e.target.value)}
                  className="w-full rounded-xl border border-[#E3EEE7] px-3 py-2 text-sm outline-none focus:border-[#1A6B45] focus:ring-2 focus:ring-[#1A6B45]/15"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">Message</label>
                <textarea
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  rows={8}
                  className="w-full resize-y rounded-xl border border-[#E3EEE7] px-3 py-2 text-sm outline-none focus:border-[#1A6B45] focus:ring-2 focus:ring-[#1A6B45]/15"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-[#EEF3EF] px-5 py-4">
              <button
                type="button"
                onClick={() => setReplyTo(null)}
                className="rounded-xl px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isReplying || !replyMessage.trim()}
                onClick={() => void sendReply()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1A6B45] px-4 py-2 text-sm font-semibold text-white hover:bg-[#155a3a] disabled:opacity-50"
              >
                {isReplying ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageSquareReply className="h-4 w-4" />}
                Send reply
              </button>
            </div>
          </div>
        </div>
      )}

      {toDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-gray-900">Delete enquiry?</h3>
                  <p className="text-sm text-gray-500">
                    From {toDelete.name} ({toDelete.email}). This cannot be undone.
                  </p>
                </div>
              </div>
              <button type="button" onClick={() => setToDelete(null)} className="rounded-lg p-1 text-gray-400 hover:bg-gray-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setToDelete(null)}
                className="rounded-xl px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => void confirmDelete()}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnquiriesPage;
