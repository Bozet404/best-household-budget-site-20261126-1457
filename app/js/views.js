// Page renderers for Hearth Budget. Each function paints one page from the
// store and the viewed month, so every page always agrees with the others.

import {
  EXPENSE_CATEGORIES,
  CATEGORY_COLORS,
  monthTransactions,
  monthTotals,
  categorySpending,
  biggestCategory,
  monthBills,
} from "./store.js";
import {
  money,
  moneyShort,
  monthLabel,
  monthShort,
  dateLabel,
  lastSixMonths,
  esc,
} from "./format.js";
import { hbarChart, incomeExpenseChart, monthlyTrendChart } from "./charts.js";

function progressClass(spent, limit) {
  if (limit <= 0) return "";
  const ratio = spent / limit;
  if (ratio > 1) return "over";
  if (ratio > 0.85) return "warn";
  return "";
}

function progressBar(spent, limit) {
  const pct = limit > 0 ? Math.min(100, (spent / limit) * 100) : 0;
  return (
    '<div class="progress ' + progressClass(spent, limit) + '" role="progressbar" aria-valuenow="' +
    Math.round(pct) + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + pct.toFixed(1) + '%"></span></div>'
  );
}

// ---- Dashboard ----

export function renderDashboard(store, monthKey) {
  const totals = monthTotals(store, monthKey);
  const txs = monthTransactions(store, monthKey);
  const incomeCount = txs.filter((t) => t.type === "income").length;
  const expenseCount = txs.filter((t) => t.type === "expense").length;
  const saved = categorySpending(store, monthKey).find((r) => r.category === "Savings");

  document.getElementById("dash-month").textContent = "— " + monthLabel(monthKey);
  document.getElementById("dash-income").textContent = money(totals.income);
  document.getElementById("dash-income-note").textContent =
    incomeCount + (incomeCount === 1 ? " income entry" : " income entries") + " this month";
  document.getElementById("dash-expense").textContent = money(totals.expense);
  document.getElementById("dash-expense-note").textContent =
    expenseCount + (expenseCount === 1 ? " expense" : " expenses") + " this month";
  document.getElementById("dash-remaining").textContent = money(totals.remaining);
  document.getElementById("dash-remaining-note").textContent =
    totals.remaining >= 0 ? "Left after all spending" : "Spent more than came in";
  document.getElementById("dash-saved").textContent = money(saved ? saved.spent : 0);
  document.getElementById("dash-saved-note").textContent = "Set aside in Savings";
  document.getElementById("dash-empty").hidden = txs.length > 0;

  const spending = categorySpending(store, monthKey);
  document.getElementById("chart-cat").innerHTML = hbarChart(
    spending.map((r) => ({
      label: r.category,
      value: r.spent,
      color: CATEGORY_COLORS[r.category] || "#8a8f98",
    })),
    { emptyText: "No spending recorded this month yet." }
  );
  document.getElementById("chart-flow").innerHTML = incomeExpenseChart(totals.income, totals.expense);

  const recent = txs.slice(0, 5);
  document.getElementById("dash-recent").innerHTML = recent.length
    ? recent
        .map(
          (t) =>
            "<li><span>" + esc(t.description) + ' <span class="when">' + dateLabel(t.date) + "</span></span>" +
            '<span class="amt ' + (t.type === "income" ? "in" : "out") + '">' +
            (t.type === "income" ? "+" : "−") + money(t.amount) + "</span></li>"
        )
        .join("")
    : "<li>No transactions this month yet.</li>";

  const bills = monthBills(store, monthKey);
  const paidCount = bills.filter((b) => b.paid).length;
  document.getElementById("dash-bills").innerHTML = bills.length
    ? bills
        .map(
          (b) =>
            "<li><span>" + esc(b.bill.name) + ' <span class="when">due day ' + b.bill.dueDay + "</span></span>" +
            '<span class="amt out">' + money(b.bill.amount) + " · " + (b.paid ? "Paid" : "Unpaid") + "</span></li>"
        )
        .join("") + '<li><span><strong>' + paidCount + " of " + bills.length + " bills paid</strong></span><span></span></li>"
    : "<li>No recurring bills yet.</li>";

  document.getElementById("dash-goals").innerHTML = store.goals.length
    ? store.goals
        .map((g) => {
          const pct = g.target > 0 ? Math.min(100, (g.saved / g.target) * 100) : 0;
          return (
            '<div class="goal-mini"><strong>' + esc(g.name) + "</strong>" +
            money(g.saved) + " of " + money(g.target) + " (" + Math.round(pct) + "%)" +
            progressBar(g.saved, g.target) + "</div>"
          );
        })
        .join("")
    : "<p>No savings goals yet.</p>";
}

// ---- Transactions ----

export function renderTransactions(store, monthKey, filters) {
  document.getElementById("tx-month").textContent = "— " + monthLabel(monthKey);
  const all = monthTransactions(store, monthKey);
  const query = (filters.search || "").trim().toLowerCase();
  const shown = all.filter((t) => {
    if (filters.type !== "all" && t.type !== filters.type) return false;
    if (filters.category !== "all" && t.category !== filters.category) return false;
    if (query && !t.description.toLowerCase().includes(query)) return false;
    return true;
  });
  const income = shown.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expense = shown.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);

  document.getElementById("tx-count").textContent =
    "Showing " + shown.length + " of " + all.length + " transactions in " + monthLabel(monthKey);
  document.getElementById("tx-total").textContent =
    "Income " + money(income) + " · Spending " + money(expense);

  document.getElementById("tx-rows").innerHTML = shown
    .map(
      (t) =>
        "<tr><td>" + dateLabel(t.date) + "</td><td>" + esc(t.description) + "</td>" +
        '<td><span class="cat-chip">' + esc(t.category) + "</span></td>" +
        "<td>" + (t.type === "income" ? "Income" : "Expense") + "</td>" +
        '<td class="num"><span class="' + (t.type === "income" ? "amt-in" : "amt-out") + '">' +
        (t.type === "income" ? "+" : "−") + money(t.amount) + "</span></td>" +
        '<td><button type="button" class="small secondary" data-edit-tx="' + t.id + '">Edit</button> ' +
        '<button type="button" class="small danger" data-delete-tx="' + t.id + '">Delete</button></td></tr>'
    )
    .join("");
  document.getElementById("tx-empty").hidden = shown.length > 0;
}

// ---- Budgets ----

export function renderBudgets(store, monthKey) {
  document.getElementById("budget-month").textContent = "— " + monthLabel(monthKey);
  const spending = categorySpending(store, monthKey);
  const spentByCat = Object.fromEntries(spending.map((r) => [r.category, r.spent]));
  const totalLimit = EXPENSE_CATEGORIES.reduce((s, c) => s + (store.budgets[c] || 0), 0);
  const totalSpent = spending.reduce((s, r) => s + r.spent, 0);
  document.getElementById("budget-total").textContent =
    "Total monthly limits " + money(totalLimit) + " · Total spent " + money(totalSpent) +
    " · " + money(Math.max(0, totalLimit - totalSpent)) + " of the budget left";

  document.getElementById("budget-list").innerHTML = EXPENSE_CATEGORIES.map((cat) => {
    const limit = store.budgets[cat] || 0;
    const spent = spentByCat[cat] || 0;
    const left = limit - spent;
    const over = left < 0;
    return (
      '<article class="budget-card' + (over ? " over" : "") + '">' +
      '<div class="budget-head"><h3>' + esc(cat) + "</h3>" +
      "<span>" + money(spent) + " spent</span></div>" +
      progressBar(spent, limit) +
      '<div class="budget-nums"><span>Limit <strong>' + money(limit) + "</strong></span>" +
      "<span>" + (over ? "<strong>" + money(-left) + " over budget</strong>" : money(left) + " left") + "</span></div>" +
      '<div class="limit-edit"><label>Monthly limit ($) <input type="number" min="0" step="1" value="' + limit + '" data-budget-cat="' + esc(cat) + '" aria-label="Monthly limit for ' + esc(cat) + '"></label>' +
      '<button type="button" class="small" data-save-budget="' + esc(cat) + '">Save limit</button></div>' +
      "</article>"
    );
  }).join("");
}

// ---- Bills ----

export function renderBills(store, monthKey) {
  document.getElementById("bill-month").textContent = "— " + monthLabel(monthKey);
  const bills = monthBills(store, monthKey);
  const paidCount = bills.filter((b) => b.paid).length;
  const unpaidTotal = bills.filter((b) => !b.paid).reduce((s, b) => s + b.bill.amount, 0);
  document.getElementById("bill-summary").textContent =
    bills.length === 0
      ? "No recurring bills yet — add your first one above."
      : paidCount + " of " + bills.length + " bills paid in " + monthLabel(monthKey) +
        " · " + money(unpaidTotal) + " still to pay";

  document.getElementById("bill-list").innerHTML = bills
    .map(
      ({ bill, paid }) =>
        "<li>" +
        '<span class="bill-name">' + esc(bill.name) + ' <span class="cat-chip">' + esc(bill.category) + "</span></span>" +
        '<span class="bill-due">Due day ' + bill.dueDay + " of each month</span>" +
        '<span class="bill-amt">' + money(bill.amount) + "</span>" +
        '<span class="paid-tag' + (paid ? "" : " unpaid") + '">' + (paid ? "Paid" : "Unpaid") + "</span>" +
        '<button type="button" class="small' + (paid ? " secondary" : "") + '" data-toggle-bill="' + bill.id + '">' +
        (paid ? "Mark unpaid" : "Mark paid") + "</button>" +
        '<button type="button" class="small danger" data-delete-bill="' + bill.id + '">Delete</button>' +
        "</li>"
    )
    .join("");
}

// ---- Goals ----

export function renderGoals(store) {
  const totalTarget = store.goals.reduce((s, g) => s + g.target, 0);
  const totalSaved = store.goals.reduce((s, g) => s + g.saved, 0);
  document.getElementById("goal-summary").textContent =
    store.goals.length === 0
      ? "No savings goals yet — start one above."
      : store.goals.length + " goals · " + money(totalSaved) + " saved of " + money(totalTarget) + " targeted";

  document.getElementById("goal-list").innerHTML = store.goals
    .map((g) => {
      const pct = g.target > 0 ? Math.min(100, (g.saved / g.target) * 100) : 0;
      const done = g.saved >= g.target;
      return (
        '<article class="goal-card' + (done ? " done" : "") + '">' +
        "<h3>" + esc(g.name) + (done ? " — reached!" : "") + "</h3>" +
        "<p>" + money(g.saved) + " of " + money(g.target) + " (" + Math.round(pct) + "%)</p>" +
        progressBar(g.saved, g.target) +
        '<div class="goal-add"><label>Add savings ($) <input type="number" min="0.01" step="0.01" placeholder="0.00" data-goal-amount="' + g.id + '" aria-label="Amount to add to ' + esc(g.name) + '"></label>' +
        '<button type="button" data-add-goal="' + g.id + '">Add</button></div>' +
        '<div class="form-actions"><button type="button" class="small danger" data-delete-goal="' + g.id + '">Delete goal</button></div>' +
        "</article>"
      );
    })
    .join("");
}

// ---- Reports ----

export function renderReports(store, monthKey) {
  const months = lastSixMonths(monthKey);
  const rows = months.map((key) => ({ key, ...monthTotals(store, key) }));
  document.getElementById("report-trend").innerHTML = monthlyTrendChart(
    rows.map((r) => ({ label: monthShort(r.key).split(" ")[0], income: r.income, expense: r.expense }))
  );

  const big = biggestCategory(store, monthKey);
  document.getElementById("report-biggest").textContent = big
    ? big.category + " — " + money(big.spent)
    : "No spending yet";
  document.getElementById("report-biggest-note").textContent = big
    ? "The category this household spent most on in " + monthLabel(monthKey) + "."
    : "Add transactions to see where the money goes.";

  const top = monthTransactions(store, monthKey)
    .filter((t) => t.type === "expense")
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);
  document.getElementById("report-top").innerHTML = top.length
    ? top
        .map(
          (t) =>
            "<li><span>" + esc(t.description) + ' <span class="when">' + dateLabel(t.date) + "</span></span>" +
            '<span class="amt out">' + money(t.amount) + "</span></li>"
        )
        .join("")
    : "<li>No expenses this month yet.</li>";

  document.getElementById("report-rows").innerHTML = rows
    .slice()
    .reverse()
    .map((r) => {
      const rate = r.income > 0 ? ((r.remaining / r.income) * 100).toFixed(1) + "%" : "—";
      return (
        "<tr><td>" + monthLabel(r.key) + "</td>" +
        '<td class="num">' + money(r.income) + "</td>" +
        '<td class="num">' + money(r.expense) + "</td>" +
        '<td class="num">' + money(r.remaining) + "</td>" +
        '<td class="num">' + rate + "</td></tr>"
      );
    })
    .join("");
}
