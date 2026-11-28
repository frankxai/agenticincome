import styles from "./PartnerBars.module.css";

/**
 * Two tracks drawn from one partner row's own published terms:
 * the commission percentage, and the cookie window in days.
 *
 * Nothing here is inferred. If a program publishes a flat or seller-set
 * commission there is no percentage to draw, so the commission track stays
 * hollow; if it publishes no cookie window, that track stays hollow too. The
 * numbers themselves are already printed beside the bars, so the bars are
 * aria-hidden and add no claim.
 */

const COMMISSION_MAX = 100;
const COOKIE_MAX = 120;

const W = 132;
const H = 26;
const TRACK_H = 4;

function firstPercent(text: string): number | null {
  const match = text.match(/(\d+(?:\.\d+)?)\s*%/);
  if (!match) return null;
  const value = Number.parseFloat(match[1]);
  return Number.isFinite(value) ? Math.min(value, COMMISSION_MAX) : null;
}

function barWidth(value: number | null, max: number): number {
  if (value === null || value <= 0) return 0;
  return Math.max(2, Math.round((Math.min(value, max) / max) * W));
}

export function PartnerBars({
  commission,
  cookieDays,
}: {
  commission: string;
  cookieDays?: number | null;
}) {
  const commissionValue = firstPercent(commission);
  const cookieValue = typeof cookieDays === "number" ? cookieDays : null;
  const commissionW = barWidth(commissionValue, COMMISSION_MAX);
  const cookieW = barWidth(cookieValue, COOKIE_MAX);

  return (
    <span className={styles.bars} aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} focusable="false">
        {/* commission of a sale, 0-100% */}
        <rect x="0" y="4" width={W} height={TRACK_H} rx="2" className={styles.track} />
        {commissionW > 0 ? (
          <rect x="0" y="4" width={commissionW} height={TRACK_H} rx="2" className={styles.fill} />
        ) : (
          <rect x="0.5" y="4.5" width={W - 1} height={TRACK_H - 1} rx="2" className={styles.hollow} />
        )}
        {/* attribution window, 0-120 days */}
        <rect x="0" y="16" width={W} height={TRACK_H} rx="2" className={styles.track} />
        {cookieW > 0 ? (
          <rect x="0" y="16" width={cookieW} height={TRACK_H} rx="2" className={styles.fillSoft} />
        ) : (
          <rect x="0.5" y="16.5" width={W - 1} height={TRACK_H - 1} rx="2" className={styles.hollow} />
        )}
      </svg>
    </span>
  );
}
