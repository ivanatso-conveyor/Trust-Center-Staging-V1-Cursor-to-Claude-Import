import { announcements } from '../../constants/data';
import { ChevronLeft, ChevronRight, Megaphone } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTrustCenterCopy } from '../../hooks/useTrustCenterCopy';

const ANNOUNCEMENT_PAGE = 2;

export default function AnnouncementsSection() {
  const copy = useTrustCenterCopy();
  const maxOffset = Math.max(0, announcements.length - ANNOUNCEMENT_PAGE);
  const [offset, setOffset] = useState(0);

  const visible = useMemo(
    () => announcements.slice(offset, offset + ANNOUNCEMENT_PAGE),
    [offset],
  );

  const cardTopAccentStyle = {
    backgroundColor: 'var(--trust-center-accent-color, #292951)',
  } as const;

  return (
    <div id="section-announcements" className="mx-10 py-8 scroll-mt-20">
      <div className="flex items-center justify-between gap-4 mb-6">
        <h2
          className="text-base text-primary-700"
          style={{ fontFamily: "'Neue Montreal', sans-serif", fontWeight: 500 }}
        >
          {copy.announcementsTitle}
        </h2>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            className="w-9 h-9 flex items-center justify-center rounded-lg border border-primary-400 text-primary-700 hover:bg-primary-100 disabled:opacity-40 disabled:pointer-events-none"
            aria-label="Previous announcements"
            disabled={offset <= 0}
            onClick={() => setOffset((o) => Math.max(0, o - 1))}
          >
            <ChevronLeft size={18} strokeWidth={2} aria-hidden />
          </button>
          <button
            type="button"
            className="w-9 h-9 flex items-center justify-center rounded-lg border border-primary-400 text-primary-700 hover:bg-primary-100 disabled:opacity-40 disabled:pointer-events-none"
            aria-label="Next announcements"
            disabled={offset >= maxOffset}
            onClick={() => setOffset((o) => Math.min(maxOffset, o + 1))}
          >
            <ChevronRight size={18} strokeWidth={2} aria-hidden />
          </button>
        </div>
      </div>

      <div className="flex gap-4 flex-wrap lg:flex-nowrap">
        <div className="w-[320px] shrink-0 bg-primary-100 border border-primary-400 rounded-lg flex flex-col items-center justify-center py-12 px-4 text-center min-h-[200px]">
          <Megaphone className="text-primary-500 mb-3" size={28} strokeWidth={1.5} aria-hidden />
          <p
            className="text-sm text-primary-600"
            style={{ fontFamily: "'Neue Montreal', sans-serif", fontWeight: 500 }}
          >
            {copy.announcementsAddCard}
          </p>
        </div>

        {visible.map((ann, i) => (
          <div
            key={`${ann.title}-${offset + i}`}
            className="w-[320px] shrink-0 bg-white border border-primary-400 rounded-lg overflow-hidden hover:shadow-md transition-shadow cursor-pointer group"
          >
            <div className="h-2" style={cardTopAccentStyle} />
            <div className="p-4 flex flex-col gap-2">
              <p className="text-[11px] text-primary-600">{ann.date}</p>
              <h3
                className="text-sm font-medium text-primary-800 group-hover:text-link-400 transition-colors"
                style={{ fontFamily: "'Neue Montreal', sans-serif" }}
              >
                {ann.title}
              </h3>
              <p className="text-xs text-primary-700 leading-[1.5]">{ann.excerpt}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
