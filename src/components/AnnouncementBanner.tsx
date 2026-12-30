import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { publishedAnnouncement } from "../data/site";
import { useDict } from "../i18n";
import { Link } from "../router";

/**
 * The closable announcement band (phase 3).
 *
 * It renders one sentence supplied by the owner in `dict.site.announcement`,
 * optionally linked to a page of the site — and nothing at all while that value
 * is null, which is the case today: no banner, no empty strip, no reserved
 * space. The dismissal is remembered for the tab (session storage), so closing
 * it never writes a cookie and never needs a consent banner.
 */
const CLOSED_KEY = "fel-drone:announcement-closed";

export default function AnnouncementBanner() {
  const dict = useDict();
  const t = dict.site;
  const announcement = publishedAnnouncement(dict);
  const [closed, setClosed] = useState(true);

  /* Start closed and open only once storage has been read: the band must never
     flash for a visitor who already dismissed it in this tab. */
  useEffect(() => {
    if (!announcement) return;
    try {
      setClosed(window.sessionStorage.getItem(CLOSED_KEY) === "1");
    } catch {
      setClosed(false);
    }
  }, [announcement]);

  if (!announcement || closed) return null;

  const close = () => {
    setClosed(true);
    try {
      window.sessionStorage.setItem(CLOSED_KEY, "1");
    } catch {
      /* storage unavailable — the band still closes for this page view */
    }
  };

  return (
    <div className="border-b border-line bg-navy-900 text-white">
      <div className="mx-auto flex max-w-[1400px] items-center gap-4 px-6 py-3 lg:px-12">
        <p className="min-w-0 flex-1 text-[13px] leading-relaxed">
          {announcement.href ? (
            <Link to={announcement.href} className="underline underline-offset-4 transition-colors hover:text-signal-500">
              {announcement.text}
            </Link>
          ) : (
            announcement.text
          )}
        </p>
        <button
          type="button"
          onClick={close}
          aria-label={t.announcementClose}
          className="-me-1 shrink-0 border border-transparent p-2 text-white/70 transition-colors hover:border-white/30 hover:text-white"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
