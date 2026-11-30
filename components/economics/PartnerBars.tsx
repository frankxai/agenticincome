import styles from "./PartnerBars.module.css";

/**
 * One track per figure, drawn from the row's own published terms.
 *
 * - commission: the first plain percentage in `commission`, capped at 100. A row
 *   that publishes a flat, seller-set, tiered or "up to" rate has no single firm
 *   percentage, so the track stays hollow. An unverified rate (`commissionVerifiedAt`
 *   missing) also stays hollow: a bar makes a number look more settled than it is.
 * - cookie: the published attribution window in days, capped at 120, with an end
 *   tick when the cap is reached so a 365-day window does not look like 120.
 *
 * The figure itself is printed beside the bar, so the graphic is aria-hidden.
 */

const COMMISSION_MAX = 100;
const COOKIE_MAX = 120;

const W = 120;
const H = 10;
const TRACK = 4;

function plainPercent(text: string): number | null {
  const matches = [...text.matchAll(/(\d+(?:\.\d+)?)\s*%/g)];
  // A repeated identical rate (for example "20% ... 20%") is one rate, not a conflict.
  const values = matches.map((m) => Number.parseFloat(m[1]));
  if (values.length === 0 || new Set(values).size !== 1) return null;
  // "up to 30%" caps the rate; "up to 12 months" caps the duration and is fine.
  if (/\bup to\s+\d+(?:\.\d+)?\s*%/i.test(text)) return null;
  // A seller-set or platform-default rate is not this product's commission.
  if (/seller[\s-]?set/i.test(text)) return null;
  if (/\bdefault\b/i.test(text)) return null;
  if (/\d\s*[-–]\s*\d/.test(text)) return null;
  const value = values[0];
  return Number.isFinite(value) ? value : null;
}

function widthFor(value: number | null, max: number): number {
  if (value === null || value <= 0) return 0;
  return Math.max(3, Math.round((Math.min(value, max) / max) * W));
}

export function PartnerBars({
  metric,
  commission,
  cookieDays,
  verified = true,
}: {
  metric: "commission" | "cookie";
  commission?: string;
  cookieDays?: number | null;
  verified?: boolean;
}) {
  const isCommission = metric === "commission";
  const raw = isCommission
    ? verified
      ? plainPercent(commission ?? "")
      : null
    : typeof cookieDays === "number"
      ? cookieDays
      : null;
  const max = isCommission ? COMMISSION_MAX : COOKIE_MAX;
  const width = widthFor(raw, max);
  const capped = raw !== null && raw > max;

  return (
    <span className={styles.wrap} aria-hidden="true">
      <span className={styles.mono}>{isCommission ? "sale %" : "days"}</span>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} focusable="false">
        {width > 0 ? (
          <>
            <rect x="0" y={H / 2 - TRACK / 2} width={W} height={TRACK} rx="2" className={styles.track} />
            <rect
              x="0"
              y={H / 2 - TRACK / 2}
              width={width}
              height={TRACK}
              rx="2"
              className={isCommission ? styles.fill : styles.fillSoft}
            />
          </>
        ) : (
          <rect
            x="0.5"
            y={H / 2 - TRACK / 2 + 0.5}
            width={W - 1}
            height={TRACK - 1}
            rx="2"
            className={styles.hollow}
          />
        )}
        {capped ? <path d={`M${W - 1} ${H / 2 - 4}v8`} className={styles.cap} /> : null}
      </svg>
    </span>
  );
}
