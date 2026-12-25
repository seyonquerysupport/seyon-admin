import { useCallback, useEffect, useMemo, useState } from 'react';
import Icon from '../components/Icon.jsx';
import { adminApi } from './api.js';
import EnquiryDetailModal from './EnquiryDetailModal.jsx';
import { ENGAGEMENT_OPTIONS, STATUS_OPTIONS, formatDate, formatDateTime, getStatusClasses } from './utils.js';

const EMPTY_FILTERS = { search: '', service: '', engagement: '', status: '' };

const INPUT = 'w-full rounded border border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-md py-gutter-sm text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none';
const TH = 'px-gutter-lg py-gutter-md font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant';
const TD = 'px-gutter-lg py-gutter-md align-top';

export default function AdminDashboard({ onSessionExpired, onLoadResult }) {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [selectedId, setSelectedId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await adminApi.listEnquiries();
      setEnquiries(data);
      onLoadResult?.(true);
    } catch (err) {
      if (err.status === 401) return onSessionExpired();
      setLoadError(err.message);
      onLoadResult?.(false);
    } finally {
      setLoading(false);
    }
  }, [onSessionExpired, onLoadResult]);

  useEffect(() => {
    load();
  }, [load]);

  const serviceOptions = useMemo(
    () => [...new Set(enquiries.map((e) => e.serviceRequired).filter(Boolean))].sort(),
    [enquiries]
  );

  const counts = useMemo(
    () => ({
      total: enquiries.length,
      新: 0,
    }),
    [enquiries]
  );

  const kpis = useMemo(
    () => [
      { label: 'Total Enquiries', value: enquiries.length, icon: 'inbox', hint: 'Stored in MongoDB' },
      { label: 'New Requests', value: enquiries.filter((e) => e.status === 'New').length, icon: 'mark_email_unread', hint: 'Awaiting initial review' },
      { label: 'In Review & Contacted', value: enquiries.filter((e) => ['In Review', 'Contacted'].includes(e.status)).length, icon: 'forum', hint: 'Active client conversations' },
      { label: 'Proposals Sent', value: enquiries.filter((e) => e.status === 'Proposal Sent').length, icon: 'task_alt', hint: 'Ready for onboarding' },
    ],
    [enquiries]
  );

  const filtered = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (filters.service && item.serviceRequired !== filters.service) return false;
      if (filters.engagement && item.engagementType !== filters.engagement) return false;
      if (filters.status && item.status !== filters.status) return false;
      if (q) {
        const haystack = `${item.companyName} ${item.contactPerson} ${item.businessEmail} ${item.country} ${item.serviceRequired}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [enquiries, filters]);

  const selected = enquiries.find((e) => e._id === selectedId) || null;

  const setFilter = (key) => (e) => setFilters((f) => ({ ...f, [key]: e.target.value }));

  const handleUpdated = (updated) => {
    setEnquiries((list) => list.map((item) => (item._id === updated._id ? updated : item)));
  };

  const openButton = (item) => (
    <button
      type="button"
      onClick={() => setSelectedId(item._id)}
      className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm text-brand-forest dark:text-dark-primary hover:bg-light-secondary-container dark:hover:bg-dark-secondary-container"
    >
      View Details
    </button>
  );

  return (
    <>
      <main className="flex-1 max-w-7xl w-full mx-auto px-page-margin py-gutter-xl flex flex-col gap-gutter-xl animate-surface-in">
        {/* Title and actions */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <span className="font-label text-label-sm uppercase text-light-secondary dark:text-dark-secondary">B2B Lead Management</span>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              Website Quote Enquiries
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-2xl text-pretty">
              All client enquiries submitted through the Seyon Business Solutions Get a Quote form are listed below for review and follow-up.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={load}
              disabled={loading}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full border border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-lg transition-transform duration-state-change ease-state-change hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high active:scale-95 disabled:opacity-60"
            >
              <Icon name="refresh" className="text-title-lg" />
              <span>{loading ? 'Refreshing...' : 'Refresh Enquiries'}</span>
            </button>
          </div>
        </section>

        {/* KPI summary */}
        <section aria-label="Enquiry summary metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
          {kpis.map((k) => (
            <article key={k.label} className="h-full rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">{k.label}</span>
                <Icon name={k.icon} className="text-title-lg text-brand-forest dark:text-dark-primary" />
              </div>
              <span className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">{k.value}</span>
              <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">{k.hint}</span>
            </article>
          ))}
        </section>

        {/* Filters */}
        <section aria-label="Filter enquiries" className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-gutter-md items-end">
          <label className="md:col-span-2 lg:col-span-5 flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Search company, contact, email, or country</span>
            <div className="relative flex items-center">
              <Icon name="search" className="absolute left-gutter-md text-title-lg text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none" />
              <input type="search" value={filters.search} onChange={setFilter('search')} placeholder="Search enquiries..." className={`${INPUT} pl-11`} />
            </div>
          </label>

          <label className="lg:col-span-3 flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Service required</span>
            <select value={filters.service} onChange={setFilter('service')} className={INPUT}>
              <option value="">All Services</option>
              {serviceOptions.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>

          <label className="lg:col-span-2 flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Engagement</span>
            <select value={filters.engagement} onChange={setFilter('engagement')} className={INPUT}>
              <option value="">All Types</option>
              {ENGAGEMENT_OPTIONS.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </label>

          <label className="lg:col-span-2 flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Status</span>
            <select value={filters.status} onChange={setFilter('status')} className={INPUT}>
              <option value="">All Statuses</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
        </section>

        {/* Records */}
        <section aria-label="Submitted quote enquiries" className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
          <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">Enquiry Records</h2>
              <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container font-label text-label-sm tabular-nums">
                {filtered.length} {filtered.length === 1 ? 'record' : 'records'}
              </span>
            </div>
            <button type="button" onClick={() => setFilters(EMPTY_FILTERS)} className="font-label text-label-lg text-brand-forest dark:text-dark-primary hover:underline">
              Reset Filters
            </button>
          </div>

          {loadError && (
            <div role="alert" className="m-gutter-lg rounded-md bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container p-gutter-sm font-body text-body-md">
              {loadError}
            </div>
          )}

          {loading && enquiries.length === 0 && (
            <p className="p-gutter-lg font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Loading enquiries...</p>
          )}

          {/* Desktop and tablet: table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high">
                  <th className={TH}>Company &amp; Country</th>
                  <th className={TH}>Contact Person</th>
                  <th className={TH}>Service &amp; Engagement</th>
                  <th className={TH}>Start Date</th>
                  <th className={TH}>Submitted</th>
                  <th className={TH}>Status</th>
                  <th className={`${TH} text-right`}>Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {filtered.map((item) => (
                  <tr key={item._id} className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change">
                    <td className={TD}>
                      <div className="flex flex-col gap-gutter-xs">
                        <span className="font-title text-label-lg text-light-on-surface dark:text-dark-on-surface font-semibold">{item.companyName}</span>
                        <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">{item.country}</span>
                      </div>
                    </td>
                    <td className={TD}>
                      <div className="flex flex-col gap-gutter-xs">
                        <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">{item.contactPerson}</span>
                        <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant break-all">{item.businessEmail}</span>
                      </div>
                    </td>
                    <td className={TD}>
                      <div className="flex flex-col gap-gutter-xs">
                        <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface font-semibold">{item.serviceRequired}</span>
                        <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{item.engagementType}</span>
                      </div>
                    </td>
                    <td className={`${TD} font-body text-body-md text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap`}>
                      {formatDate(item.startDate)}
                    </td>
                    <td className={`${TD} font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap`}>
                      {formatDateTime(item.submittedAt)}
                    </td>
                    <td className={TD}>
                      <span className={`inline-flex px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap ${getStatusClasses(item.status)}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className={`${TD} text-right`}>{openButton(item)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile: stacked cards with the same content */}
          <ul className="md:hidden divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {filtered.map((item) => (
              <li key={item._id} className="p-gutter-lg flex flex-col gap-gutter-sm">
                <div className="flex items-start justify-between gap-gutter-sm">
                  <div className="flex flex-col gap-gutter-xs min-w-0">
                    <span className="font-title text-label-lg text-light-on-surface dark:text-dark-on-surface font-semibold break-words">{item.companyName}</span>
                    <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">{item.country}</span>
                  </div>
                  <span className={`inline-flex px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap shrink-0 ${getStatusClasses(item.status)}`}>
                    {item.status}
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">{item.contactPerson}</span>
                  <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant break-all">{item.businessEmail}</span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface font-semibold">{item.serviceRequired}</span>
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{item.engagementType}</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <span>Submitted {formatDateTime(item.submittedAt)}</span>
                  {openButton(item)}
                </div>
              </li>
            ))}
          </ul>

          {!loading && !loadError && filtered.length === 0 && (
            <div className="p-section text-center flex flex-col items-center gap-gutter-sm">
              <Icon name="search_off" className="text-headline-lg text-light-on-surface-variant dark:text-dark-on-surface-variant" />
              <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">No matching enquiries</h3>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
                No quote enquiries match your current search or filter criteria. Reset filters to view all records.
              </p>
            </div>
          )}
        </section>
      </main>

      {selected && (
        <EnquiryDetailModal
          key={selected._id}
          enquiry={selected}
          onClose={() => setSelectedId(null)}
          onSaved={handleUpdated}
          onSessionExpired={onSessionExpired}
        />
      )}
    </>
  );
}