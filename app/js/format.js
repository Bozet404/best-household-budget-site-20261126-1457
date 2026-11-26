// Money and date helpers for Hearth Budget. Every amount the site shows
// passes through here, so figures stay formatted the same way on all pages.

const moneyFmt = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

/** Format a number as dollars, e.g. 1234.5 -> "$1,234.50". */
export function money(amount) {
  const value = Number(amount);
  if (!Number.isFinite(value)) return "$0.00";
  return moneyFmt.format(value);
}

/** Format a number as dollars without cents, e.g. 1234 -> "$1,234". */
export function moneyShort(amount) {
  const value = Number(amount);
  if (!Number.isFinite(value)) return "$0";
  return "$" + Math.round(value).toLocaleString("en-US");
}

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "2026-11" -> "November 2026". */
export function monthLabel(monthKey) {
  const [year, month] = monthKey.split("-").map(Number);
  if (!year || !month) return monthKey;
  return monthNames[month - 1] + " " + year;
}

/** "2026-11" -> "Nov 2026" (short form for charts and tables). */
export function monthShort(monthKey) {
  const [year, month] = monthKey.split("-").map(Number);
  if (!year || !month) return monthKey;
  return monthNames[month - 1].slice(0, 3) + " " + year;
}

/** A Date -> "2026-11". */
export function monthKeyOf(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return y + "-" + m;
}

/** A Date -> "2026-11-27" (the value an <input type="date"> wants). */
export function dateInputOf(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + d;
}

/** "2026-11-27" -> "Nov 27, 2026". */
export function dateLabel(isoDate) {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  return monthNames[m - 1].slice(0, 3) + " " + d + ", " + y;
}

/** "2026-11" plus delta months -> the neighbouring month key. */
export function shiftMonth(monthKey, delta) {
  const [y, m] = monthKey.split("-").map(Number);
  const date = new Date(y, m - 1 + delta, 1);
  return monthKeyOf(date);
}

/** The six month keys ending with the given one, oldest first. */
export function lastSixMonths(monthKey) {
  const out = [];
  for (let i = 5; i >= 0; i--) out.push(shiftMonth(monthKey, -i));
  return out;
}

/** Escape text for safe insertion into HTML. */
export function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
