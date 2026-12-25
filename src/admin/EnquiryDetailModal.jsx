import { useEffect, useState } from 'react';
import Icon from '../components/Icon.jsx';
import { adminApi } from './api.js';
import { STATUS_OPTIONS, formatDate, formatDateTime, getStatusClasses } from './utils.js';

const FIELD = 'w-full rounded border border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-md py-gutter-sm text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none';
const BOX = 'rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high p-gutter-sm flex flex-col gap-gutter-xs min-w-0';
const BOX_LABEL = 'font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant';

export default function EnquiryDetailModal({ enquiry, onClose, onSaved, onSessionExpired }) {
  const [status, setStatus] = useState(enquiry.status);
  const [notes, setNotes] = useState(enquiry.adminNotes);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setFeedback('');
    try {
      const updated = await adminApi.updateEnquiry(enquiry._id, { status, adminNotes: notes });
      onSaved(updated);
      setFeedback('Status updated');
    } catch (err) {
      if (err.status === 401) return onSessionExpired();
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const phoneHref = `tel:${enquiry.phoneNumber.replace(/\s+/g, '')}`;
  const replySubject = encodeURIComponent(`Re: ${enquiry.serviceRequired} Enquiry — Seyon Business Solutions`);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-company-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-light-on-surface/60"
    >
      <div className="w-full max-w-5xl max-h-[85vh] flex flex-col overflow-hidden rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant animate-surface-in">
        {/* Pinned header */}
        <div className="shrink-0 px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant break-all">ID: {enquiry._id}</span>
              <span className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${getStatusClasses(status)}`}>{status}</span>
            </div>
            <h2 id="detail-company-title" className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface break-words">{enquiry.companyName}</h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Submitted on {formatDateTime(enquiry.submittedAt)}</p>
          </div>
          <button
            type="button"
            aria-label="Close enquiry details"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface shrink-0"
          >
            <Icon name="close" className="text-title-lg" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 min-h-0 overflow-y-auto px-gutter-lg py-gutter-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            <div className="lg:col-span-7 flex flex-col gap-gutter-md">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                <div className={BOX}>
                  <span className={BOX_LABEL}>Contact Person</span>
                  <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">{enquiry.contactPerson}</span>
                </div>
                <div className={BOX}>
                  <span className={BOX_LABEL}>Business Email</span>
                  <a href={`mailto:${enquiry.businessEmail}`} className="font-body text-body-md text-brand-forest dark:text-dark-primary hover:underline break-all">{enquiry.businessEmail}</a>
                </div>
                <div className={BOX}>
                  <span className={BOX_LABEL}>Phone Number</span>
                  <a href={phoneHref} className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface tabular-nums hover:underline">{enquiry.phoneNumber}</a>
                </div>
                <div className={BOX}>
                  <span className={BOX_LABEL}>Country</span>
                  <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">{enquiry.country}</span>
                </div>
                <div className={BOX}>
                  <span className={BOX_LABEL}>Company Website</span>
                  <a href={enquiry.companyWebsite} target="_blank" rel="noopener noreferrer" className="font-body text-body-md text-brand-forest dark:text-dark-primary hover:underline break-all">{enquiry.companyWebsite}</a>
                </div>
                <div className={BOX}>
                  <span className={BOX_LABEL}>Expected Start Date</span>
                  <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface tabular-nums">{formatDate(enquiry.startDate)}</span>
                </div>
                <div className={BOX}>
                  <span className={BOX_LABEL}>Service Required</span>
                  <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">{enquiry.serviceRequired}</span>
                </div>
                <div className={BOX}>
                  <span className={BOX_LABEL}>Engagement Type</span>
                  <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">{enquiry.engagementType}</span>
                </div>
              </div>

              <div className={BOX}>
                <span className={BOX_LABEL}>Project Requirements</span>
                <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface whitespace-pre-wrap break-words">
                  {enquiry.projectRequirements || 'No additional notes provided.'}
                </p>
              </div>
            </div>

            <form id="detail-update-form" onSubmit={handleSubmit} className="lg:col-span-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-md">
              {error && (
                <div role="alert" className="rounded-md bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container p-gutter-sm font-body text-body-md">
                  {error}
                </div>
              )}

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">Enquiry Status</span>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className={FIELD}>
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">Internal Admin Notes</span>
                <textarea
                  rows="4"
                  maxLength={2000}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add follow-up notes, SLA details, or assigned team lead..."
                  className={FIELD}
                />
              </label>

              <a
                href={`mailto:${enquiry.businessEmail}?subject=${replySubject}`}
                className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-label text-label-lg"
              >
                <Icon name="mail" className="text-title-lg" />
                <span>Reply by Email</span>
              </a>
            </form>
          </div>
        </div>

        {/* Pinned footer */}
        <div className="shrink-0 px-gutter-lg py-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container flex flex-wrap items-center justify-between gap-gutter-md">
          <span className="font-body text-body-md text-brand-forest dark:text-dark-primary" role="status">{feedback}</span>
          <div className="flex items-center gap-gutter-sm ml-auto">
            <button type="button" onClick={onClose} className="inline-flex items-center justify-center px-gutter-lg py-gutter-sm rounded-full border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-label text-label-lg">
              Close
            </button>
            <button
              type="submit"
              form="detail-update-form"
              disabled={saving}
              className="inline-flex items-center justify-center px-gutter-xl py-gutter-sm rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-lg disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Status Update'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}