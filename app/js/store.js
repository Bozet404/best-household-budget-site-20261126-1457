// The store: Hearth Budget's single source of truth.
//
// Everything the site shows — dashboard, transactions, budgets, bills,
// goals and reports — reads from this one object, which is saved to
// localStorage after every change, so the data survives a refresh and no
// page can disagree with another. On first run the store is seeded with a
// realistic household's June–November 2026 figures.

export const STORAGE_KEY = "hearth-budget-v1";

export const EXPENSE_CATEGORIES = [
  "Groceries", "Housing", "Utilities", "Transport",
  "Health", "Entertainment", "Savings", "Other",
];

export const INCOME_CATEGORIES = [
  "Salary", "Side Income", "Refunds", "Other Income",
];

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export const CATEGORY_COLORS = {
  Groceries: "#2e7d54",
  Housing: "#1e4d3b",
  Utilities: "#d9a441",
  Transport: "#4a7fa5",
  Health: "#b3375e",
  Entertainment: "#c65d3a",
  Savings: "#2f8f83",
  Other: "#8a8f98",
  Salary: "#2e7d54",
  "Side Income": "#4a7fa5",
  Refunds: "#d9a441",
  "Other Income": "#8a8f98",
};

export const DEFAULT_BUDGETS = {
  Groceries: 600,
  Housing: 1450,
  Utilities: 220,
  Transport: 280,
  Health: 150,
  Entertainment: 180,
  Savings: 500,
  Other: 120,
};

// [date, description, category, amount, type] — a real household's ledger.
const SEED_ROWS = [
  // June 2026
  ["2026-06-01", "Monthly salary", "Salary", 4850, "income"],
  ["2026-06-01", "Rent", "Housing", 1450, "expense"],
  ["2026-06-02", "Weekly groceries at Market", "Groceries", 134.80, "expense"],
  ["2026-06-02", "Electric bill", "Utilities", 119.70, "expense"],
  ["2026-06-05", "Transfer to savings", "Savings", 500, "expense"],
  ["2026-06-05", "Gym membership", "Health", 35, "expense"],
  ["2026-06-06", "Weekly groceries at Market", "Groceries", 97.20, "expense"],
  ["2026-06-08", "Streaming subscription", "Entertainment", 15.99, "expense"],
  ["2026-06-09", "Petrol", "Transport", 47.60, "expense"],
  ["2026-06-12", "Internet bill", "Utilities", 65, "expense"],
  ["2026-06-12", "Water bill", "Utilities", 40.80, "expense"],
  ["2026-06-15", "Weekly groceries at Market", "Groceries", 121.55, "expense"],
  ["2026-06-15", "Freelance design work", "Side Income", 260, "income"],
  ["2026-06-18", "Weekly groceries at Market", "Groceries", 98.75, "expense"],
  ["2026-06-20", "Mobile phone bill", "Utilities", 80, "expense"],
  ["2026-06-23", "Cinema tickets", "Entertainment", 31, "expense"],
  ["2026-06-25", "Weekly groceries at Market", "Groceries", 106.40, "expense"],
  ["2026-06-27", "Rideshare home", "Transport", 19.80, "expense"],
  ["2026-06-30", "Weekly groceries at Market", "Groceries", 94.15, "expense"],
  // July 2026
  ["2026-07-01", "Monthly salary", "Salary", 4850, "income"],
  ["2026-07-01", "Rent", "Housing", 1450, "expense"],
  ["2026-07-02", "Weekly groceries at Market", "Groceries", 129.30, "expense"],
  ["2026-07-02", "Electric bill", "Utilities", 128.50, "expense"],
  ["2026-07-05", "Transfer to savings", "Savings", 500, "expense"],
  ["2026-07-05", "Gym membership", "Health", 35, "expense"],
  ["2026-07-07", "Weekly groceries at Market", "Groceries", 95.60, "expense"],
  ["2026-07-08", "Streaming subscription", "Entertainment", 15.99, "expense"],
  ["2026-07-10", "Petrol", "Transport", 51.40, "expense"],
  ["2026-07-12", "Internet bill", "Utilities", 65, "expense"],
  ["2026-07-12", "Water bill", "Utilities", 43.20, "expense"],
  ["2026-07-14", "Weekly groceries at Market", "Groceries", 116.45, "expense"],
  ["2026-07-15", "Freelance design work", "Side Income", 300, "income"],
  ["2026-07-19", "Weekly groceries at Market", "Groceries", 102.90, "expense"],
  ["2026-07-20", "Mobile phone bill", "Utilities", 80, "expense"],
  ["2026-07-22", "Pharmacy", "Health", 26.30, "expense"],
  ["2026-07-25", "Weekly groceries at Market", "Groceries", 109.75, "expense"],
  ["2026-07-27", "Monthly bus pass", "Transport", 55, "expense"],
  ["2026-07-29", "Weekly groceries at Market", "Groceries", 93.35, "expense"],
  // August 2026
  ["2026-08-01", "Monthly salary", "Salary", 4850, "income"],
  ["2026-08-01", "Rent", "Housing", 1450, "expense"],
  ["2026-08-03", "Weekly groceries at Market", "Groceries", 138.70, "expense"],
  ["2026-08-03", "Electric bill", "Utilities", 142.80, "expense"],
  ["2026-08-05", "Transfer to savings", "Savings", 500, "expense"],
  ["2026-08-05", "Gym membership", "Health", 35, "expense"],
  ["2026-08-06", "Weekly groceries at Market", "Groceries", 99.45, "expense"],
  ["2026-08-08", "Streaming subscription", "Entertainment", 15.99, "expense"],
  ["2026-08-11", "Petrol", "Transport", 58.20, "expense"],
  ["2026-08-12", "Internet bill", "Utilities", 65, "expense"],
  ["2026-08-12", "Water bill", "Utilities", 46.90, "expense"],
  ["2026-08-14", "Weekly groceries at Market", "Groceries", 124.10, "expense"],
  ["2026-08-15", "Freelance design work", "Side Income", 350, "income"],
  ["2026-08-18", "Weekly groceries at Market", "Groceries", 91.80, "expense"],
  ["2026-08-20", "Mobile phone bill", "Utilities", 80, "expense"],
  ["2026-08-21", "Summer day trip", "Entertainment", 64, "expense"],
  ["2026-08-24", "Weekly groceries at Market", "Groceries", 108.25, "expense"],
  ["2026-08-25", "Home insurance", "Housing", 110, "expense"],
  ["2026-08-28", "Weekly groceries at Market", "Groceries", 97.55, "expense"],
  ["2026-08-30", "Bike repair", "Transport", 46, "expense"],
  // September 2026
  ["2026-09-01", "Monthly salary", "Salary", 4850, "income"],
  ["2026-09-01", "Rent", "Housing", 1450, "expense"],
  ["2026-09-02", "Weekly groceries at Market", "Groceries", 126.50, "expense"],
  ["2026-09-04", "Electric bill", "Utilities", 131.40, "expense"],
  ["2026-09-05", "Transfer to savings", "Savings", 500, "expense"],
  ["2026-09-05", "Gym membership", "Health", 35, "expense"],
  ["2026-09-07", "Weekly groceries at Market", "Groceries", 94.20, "expense"],
  ["2026-09-08", "Streaming subscription", "Entertainment", 15.99, "expense"],
  ["2026-09-10", "Petrol", "Transport", 49.80, "expense"],
  ["2026-09-12", "Internet bill", "Utilities", 65, "expense"],
  ["2026-09-12", "Water bill", "Utilities", 41.60, "expense"],
  ["2026-09-13", "Weekly groceries at Market", "Groceries", 119.90, "expense"],
  ["2026-09-15", "Freelance design work", "Side Income", 280, "income"],
  ["2026-09-17", "Pharmacy", "Health", 32.75, "expense"],
  ["2026-09-19", "Weekly groceries at Market", "Groceries", 101.35, "expense"],
  ["2026-09-20", "Mobile phone bill", "Utilities", 80, "expense"],
  ["2026-09-22", "Cinema tickets", "Entertainment", 28, "expense"],
  ["2026-09-24", "Weekly groceries at Market", "Groceries", 96.40, "expense"],
  ["2026-09-26", "Rideshare home", "Transport", 22.40, "expense"],
  ["2026-09-28", "Weekly groceries at Market", "Groceries", 112.60, "expense"],
  ["2026-09-30", "Household supplies", "Other", 29.90, "expense"],
  // October 2026
  ["2026-10-01", "Monthly salary", "Salary", 4850, "income"],
  ["2026-10-01", "Rent", "Housing", 1450, "expense"],
  ["2026-10-02", "Weekly groceries at Market", "Groceries", 141.20, "expense"],
  ["2026-10-03", "Electric bill", "Utilities", 124.60, "expense"],
  ["2026-10-05", "Transfer to savings", "Savings", 500, "expense"],
  ["2026-10-05", "Gym membership", "Health", 35, "expense"],
  ["2026-10-06", "Weekly groceries at Market", "Groceries", 98.30, "expense"],
  ["2026-10-08", "Streaming subscription", "Entertainment", 15.99, "expense"],
  ["2026-10-09", "Petrol", "Transport", 55, "expense"],
  ["2026-10-10", "Dentist checkup", "Health", 120, "expense"],
  ["2026-10-12", "Internet bill", "Utilities", 65, "expense"],
  ["2026-10-12", "Water bill", "Utilities", 44.30, "expense"],
  ["2026-10-13", "Weekly groceries at Market", "Groceries", 117.80, "expense"],
  ["2026-10-14", "Freelance design work", "Side Income", 410, "income"],
  ["2026-10-16", "Concert tickets", "Entertainment", 85, "expense"],
  ["2026-10-18", "Weekly groceries at Market", "Groceries", 92.15, "expense"],
  ["2026-10-20", "Mobile phone bill", "Utilities", 80, "expense"],
  ["2026-10-21", "Monthly bus pass", "Transport", 55, "expense"],
  ["2026-10-23", "Weekly groceries at Market", "Groceries", 128.40, "expense"],
  ["2026-10-25", "Home insurance", "Housing", 110, "expense"],
  ["2026-10-27", "Weekly groceries at Market", "Groceries", 89.60, "expense"],
  ["2026-10-28", "Birthday gift for Mum", "Other", 48, "expense"],
  ["2026-10-30", "Weekly groceries at Market", "Groceries", 105.75, "expense"],
  // November 2026 (the current month)
  ["2026-11-01", "Monthly salary", "Salary", 4850, "income"],
  ["2026-11-01", "Rent", "Housing", 1450, "expense"],
  ["2026-11-02", "Weekly groceries at Market", "Groceries", 132.40, "expense"],
  ["2026-11-03", "Electric bill", "Utilities", 118.20, "expense"],
  ["2026-11-04", "Petrol", "Transport", 48.50, "expense"],
  ["2026-11-05", "Transfer to savings", "Savings", 500, "expense"],
  ["2026-11-05", "Gym membership", "Health", 35, "expense"],
  ["2026-11-06", "Weekly groceries at Market", "Groceries", 96.75, "expense"],
  ["2026-11-07", "Movie night", "Entertainment", 34, "expense"],
  ["2026-11-08", "Streaming subscription", "Entertainment", 15.99, "expense"],
  ["2026-11-09", "Pharmacy", "Health", 28.40, "expense"],
  ["2026-11-10", "Weekly groceries at Market", "Groceries", 121.30, "expense"],
  ["2026-11-11", "Monthly bus pass", "Transport", 55, "expense"],
  ["2026-11-12", "Internet bill", "Utilities", 65, "expense"],
  ["2026-11-13", "Freelance design work", "Side Income", 320, "income"],
  ["2026-11-14", "Weekly groceries at Market", "Groceries", 88.90, "expense"],
  ["2026-11-15", "Water bill", "Utilities", 42.10, "expense"],
  ["2026-11-16", "Dinner out with friends", "Entertainment", 42.75, "expense"],
  ["2026-11-17", "Rideshare home", "Transport", 18.60, "expense"],
  ["2026-11-18", "Household supplies", "Other", 36.20, "expense"],
  ["2026-11-19", "Weekly groceries at Market", "Groceries", 104.55, "expense"],
  ["2026-11-20", "Mobile phone bill", "Utilities", 80, "expense"],
  ["2026-11-21", "Books from the bookstore", "Entertainment", 24.99, "expense"],
  ["2026-11-22", "Weekly groceries at Market", "Groceries", 97.40, "expense"],
  ["2026-11-23", "Petrol", "Transport", 52.30, "expense"],
  ["2026-11-24", "Refund for returned headphones", "Refunds", 45, "income"],
  ["2026-11-25", "Weekly groceries at Market", "Groceries", 110.85, "expense"],
  ["2026-11-26", "Coffee with friends", "Entertainment", 14.50, "expense"],
];

function newId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return "id-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 1e9).toString(36);
}

function seedStore() {
  return {
    version: 1,
    transactions: SEED_ROWS.map(([date, description, category, amount, type]) => ({
      id: newId(),
      date,
      description,
      category,
      amount,
      type,
    })),
    budgets: { ...DEFAULT_BUDGETS },
    bills: [
      { id: newId(), name: "Rent", amount: 1450, dueDay: 1, category: "Housing", paid: { "2026-11": true, "2026-10": true, "2026-09": true, "2026-08": true, "2026-07": true, "2026-06": true } },
      { id: newId(), name: "Gym membership", amount: 35, dueDay: 5, category: "Health", paid: { "2026-11": true, "2026-10": true } },
      { id: newId(), name: "Streaming subscription", amount: 15.99, dueDay: 8, category: "Entertainment", paid: { "2026-11": true, "2026-10": true } },
      { id: newId(), name: "Electric bill", amount: 118.20, dueDay: 12, category: "Utilities", paid: {} },
      { id: newId(), name: "Internet bill", amount: 65, dueDay: 15, category: "Utilities", paid: { "2026-11": true } },
      { id: newId(), name: "Water bill", amount: 42.10, dueDay: 18, category: "Utilities", paid: {} },
      { id: newId(), name: "Mobile phone bill", amount: 80, dueDay: 20, category: "Utilities", paid: {} },
      { id: newId(), name: "Home insurance", amount: 110, dueDay: 25, category: "Housing", paid: {} },
    ],
    goals: [
      { id: newId(), name: "Emergency fund", target: 10000, saved: 6250 },
      { id: newId(), name: "New car", target: 8000, saved: 2400 },
      { id: newId(), name: "Summer holiday", target: 2500, saved: 1150 },
      { id: newId(), name: "Kitchen refresh", target: 5000, saved: 800 },
    ],
  };
}

function isValidStore(data) {
  return (
    data &&
    typeof data === "object" &&
    Array.isArray(data.transactions) &&
    data.budgets &&
    typeof data.budgets === "object" &&
    Array.isArray(data.bills) &&
    Array.isArray(data.goals)
  );
}

/** Load the store from localStorage, or seed a fresh one on first run. */
export function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (isValidStore(parsed)) return parsed;
    }
  } catch (err) {
    // A damaged save falls through to a fresh seed below.
  }
  const fresh = seedStore();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  } catch (err) {
    // Storage may be unavailable; the in-memory store still works.
  }
  return fresh;
}

export function saveStore(store) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (err) {
    // Quota or private mode: keep working in memory.
  }
}

/** Throw away the saved data and start again from the seed. */
export function resetStore() {
  const fresh = seedStore();
  saveStore(fresh);
  return fresh;
}

/** Parse an imported JSON backup; returns the store or throws a reason. */
export function parseImport(text) {
  const parsed = JSON.parse(text);
  if (!isValidStore(parsed)) {
    throw new Error("That file is not a Hearth Budget backup.");
  }
  for (const tx of parsed.transactions) {
    if (!tx.date || !tx.description || !tx.category || !Number.isFinite(Number(tx.amount))) {
      throw new Error("That file holds a transaction with missing fields.");
    }
    tx.amount = Number(tx.amount);
    tx.type = tx.type === "income" ? "income" : "expense";
    if (!tx.id) tx.id = newId();
  }
  for (const bill of parsed.bills) {
    if (!bill.name || !Number.isFinite(Number(bill.amount))) {
      throw new Error("That file holds a bill with missing fields.");
    }
    bill.amount = Number(bill.amount);
    bill.dueDay = Math.min(31, Math.max(1, Number(bill.dueDay) || 1));
    bill.paid = bill.paid && typeof bill.paid === "object" ? bill.paid : {};
    if (!bill.id) bill.id = newId();
  }
  for (const goal of parsed.goals) {
    if (!goal.name || !Number.isFinite(Number(goal.target))) {
      throw new Error("That file holds a goal with missing fields.");
    }
    goal.target = Number(goal.target);
    goal.saved = Number(goal.saved) || 0;
    if (!goal.id) goal.id = newId();
  }
  return parsed;
}

// ---- derived figures: every page computes from these same helpers ----

/** Transactions of one month ("2026-11"), newest first. */
export function monthTransactions(store, monthKey) {
  return store.transactions
    .filter((tx) => tx.date.slice(0, 7) === monthKey)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

/** { income, expense, remaining } for one month. */
export function monthTotals(store, monthKey) {
  let income = 0;
  let expense = 0;
  for (const tx of store.transactions) {
    if (tx.date.slice(0, 7) !== monthKey) continue;
    if (tx.type === "income") income += tx.amount;
    else expense += tx.amount;
  }
  return { income, expense, remaining: income - expense };
}

/** Spending per expense category for one month, highest first. */
export function categorySpending(store, monthKey) {
  const totals = {};
  for (const cat of EXPENSE_CATEGORIES) totals[cat] = 0;
  for (const tx of store.transactions) {
    if (tx.date.slice(0, 7) !== monthKey || tx.type !== "expense") continue;
    if (totals[tx.category] === undefined) totals[tx.category] = 0;
    totals[tx.category] += tx.amount;
  }
  return Object.entries(totals)
    .map(([category, spent]) => ({ category, spent }))
    .sort((a, b) => b.spent - a.spent);
}

/** The expense category with the highest spending in one month. */
export function biggestCategory(store, monthKey) {
  const rows = categorySpending(store, monthKey).filter((r) => r.spent > 0);
  return rows.length ? rows[0] : null;
}

/** Bills of one month with their paid state: { bill, paid }. */
export function monthBills(store, monthKey) {
  return store.bills
    .map((bill) => ({ bill, paid: Boolean(bill.paid && bill.paid[monthKey]) }))
    .sort((a, b) => a.bill.dueDay - b.bill.dueDay);
}

// ---- mutations: each one saves, so a refresh never loses a change ----

export function addTransaction(store, { date, description, category, amount, type }) {
  const tx = {
    id: newId(),
    date,
    description: description.trim(),
    category,
    amount: Number(amount),
    type,
  };
  store.transactions.push(tx);
  saveStore(store);
  return tx;
}

export function updateTransaction(store, id, { date, description, category, amount, type }) {
  const tx = store.transactions.find((t) => t.id === id);
  if (!tx) return null;
  tx.date = date;
  tx.description = description.trim();
  tx.category = category;
  tx.amount = Number(amount);
  tx.type = type;
  saveStore(store);
  return tx;
}

export function deleteTransaction(store, id) {
  store.transactions = store.transactions.filter((t) => t.id !== id);
  saveStore(store);
}

export function setBudget(store, category, limit) {
  store.budgets[category] = Math.max(0, Number(limit) || 0);
  saveStore(store);
}

export function addBill(store, { name, amount, dueDay, category }) {
  const bill = {
    id: newId(),
    name: name.trim(),
    amount: Number(amount),
    dueDay: Math.min(31, Math.max(1, Number(dueDay) || 1)),
    category,
    paid: {},
  };
  store.bills.push(bill);
  saveStore(store);
  return bill;
}

export function deleteBill(store, id) {
  store.bills = store.bills.filter((b) => b.id !== id);
  saveStore(store);
}

export function toggleBillPaid(store, id, monthKey) {
  const bill = store.bills.find((b) => b.id === id);
  if (!bill) return false;
  if (!bill.paid) bill.paid = {};
  bill.paid[monthKey] = !bill.paid[monthKey];
  saveStore(store);
  return bill.paid[monthKey];
}

export function addGoal(store, { name, target }) {
  const goal = { id: newId(), name: name.trim(), target: Number(target), saved: 0 };
  store.goals.push(goal);
  saveStore(store);
  return goal;
}

export function deleteGoal(store, id) {
  store.goals = store.goals.filter((g) => g.id !== id);
  saveStore(store);
}

export function addToGoal(store, id, amount) {
  const goal = store.goals.find((g) => g.id === id);
  if (!goal) return null;
  goal.saved = Math.min(goal.target, goal.saved + Number(amount));
  saveStore(store);
  return goal;
}
