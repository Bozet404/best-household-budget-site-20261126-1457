// Small SVG charts for Hearth Budget, drawn with plain code — no library,
// so the first load stays tiny and nothing is fetched from the network.

import { moneyShort, money } from "./format.js";

/** Horizontal bars: one row per item { label, value, color }. */
export function hbarChart(items, { maxValue = 0, emptyText = "Nothing to show yet." } = {}) {
  const rows = items.filter((i) => i.value > 0);
  if (!rows.length) return '<p class="chart-empty">' + emptyText + "</p>";
  const max = maxValue || Math.max(...rows.map((i) => i.value));
  const rowH = 34;
  const height = rows.length * rowH + 8;
  const width = 560;
  const labelW = 118;
  const valueW = 62;
  const barMax = width - labelW - valueW;
  let svg = '<svg viewBox="0 0 ' + width + " " + height + '" role="presentation">';
  rows.forEach((item, i) => {
    const y = 8 + i * rowH;
    const barW = Math.max(3, (item.value / max) * barMax);
    svg +=
      '<text class="bar-label" x="0" y="' + (y + 15) + '">' + item.label + "</text>" +
      '<rect x="' + labelW + '" y="' + (y + 2) + '" width="' + barW.toFixed(1) + '" height="18" rx="4" fill="' + item.color + '"/>' +
      '<text class="bar-value" x="' + (labelW + barW + 8) + '" y="' + (y + 15) + '">' + moneyShort(item.value) + "</text>";
  });
  svg += "</svg>";
  return svg;
}

/** Two big bars side by side: income against spending. */
export function incomeExpenseChart(income, expense) {
  const max = Math.max(income, expense, 1);
  const width = 560;
  const height = 190;
  const base = 150;
  const barW = 120;
  const inH = Math.max(4, (income / max) * 120);
  const exH = Math.max(4, (expense / max) * 120);
  const inX = 130;
  const exX = 320;
  return (
    '<svg viewBox="0 0 ' + width + " " + height + '" role="presentation">' +
    '<line class="axis" x1="40" y1="' + base + '" x2="520" y2="' + base + '"/>' +
    '<rect x="' + inX + '" y="' + (base - inH).toFixed(1) + '" width="' + barW + '" height="' + inH.toFixed(1) + '" rx="6" fill="#2e7d54"/>' +
    '<rect x="' + exX + '" y="' + (base - exH).toFixed(1) + '" width="' + barW + '" height="' + exH.toFixed(1) + '" rx="6" fill="#c65d3a"/>' +
    '<text class="bar-value" x="' + (inX + barW / 2) + '" y="' + (base - inH - 8).toFixed(1) + '" text-anchor="middle">' + money(income) + "</text>" +
    '<text class="bar-value" x="' + (exX + barW / 2) + '" y="' + (base - exH - 8).toFixed(1) + '" text-anchor="middle">' + money(expense) + "</text>" +
    '<text class="bar-label" x="' + (inX + barW / 2) + '" y="' + (base + 22) + '" text-anchor="middle">Income</text>' +
    '<text class="bar-label" x="' + (exX + barW / 2) + '" y="' + (base + 22) + '" text-anchor="middle">Spending</text>' +
    "</svg>"
  );
}

/** Grouped monthly bars for the reports page: income and spending per month. */
export function monthlyTrendChart(months) {
  // months: [{ label, income, expense }]
  const max = Math.max(1, ...months.flatMap((m) => [m.income, m.expense]));
  const width = 560;
  const height = 220;
  const base = 180;
  const slot = width / months.length;
  const barW = Math.min(30, slot / 3);
  let svg = '<svg viewBox="0 0 ' + width + " " + height + '" role="presentation">';
  svg += '<line class="axis" x1="20" y1="' + base + '" x2="540" y2="' + base + '"/>';
  months.forEach((m, i) => {
    const cx = slot * i + slot / 2;
    const inH = Math.max(3, (m.income / max) * 140);
    const exH = Math.max(3, (m.expense / max) * 140);
    svg +=
      '<rect x="' + (cx - barW - 3).toFixed(1) + '" y="' + (base - inH).toFixed(1) + '" width="' + barW + '" height="' + inH.toFixed(1) + '" rx="3" fill="#2e7d54"/>' +
      '<rect x="' + (cx + 3).toFixed(1) + '" y="' + (base - exH).toFixed(1) + '" width="' + barW + '" height="' + exH.toFixed(1) + '" rx="3" fill="#c65d3a"/>' +
      '<text class="bar-label" x="' + cx.toFixed(1) + '" y="' + (base + 20) + '" text-anchor="middle">' + m.label + "</text>";
  });
  svg +=
    '<text class="bar-label" x="20" y="18"><tspan fill="#2e7d54">\u25a0</tspan> Income</text>' +
    '<text class="bar-label" x="110" y="18"><tspan fill="#c65d3a">\u25a0</tspan> Spending</text>' +
    "</svg>";
  return svg;
}
