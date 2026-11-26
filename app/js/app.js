// Hearth Budget — wiring: routing, forms, buttons and the data tools.
// Every control on the site is wired here, and every change re-renders the
// visible page from the store, so the numbers can never drift apart.

import {
  loadStore,
  saveStore,
  resetStore,
  parseImport,
  STORAGE_KEY,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  ALL_CATEGORIES,
  addTransaction,
  updateTransaction,
  deleteTransaction,
  setBudget,
  addBill,
  deleteBill,
  toggleBillPaid,
  addGoal,
  deleteGoal,
  addToGoal,
} from "./store.js";
import {
  renderDashboard,
  renderTransactions,
  renderBudgets,
  renderBills,
  renderGoals,
  renderReports,
} from "./views.js";
import { monthKeyOf, monthLabel, shiftMonth, dateInputOf } from "./format.js";

let store = loadStore();
let viewedMonth = monthKeyOf(new Date());
let route = "dashboard";
let editingTxId = null;
const filters = { type: "all", category: "all", search: "" };

const $ = (id) => document.getElementById(id);

let toastTimer = null;
function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 2600);
}

function fillCategorySelect(select, includeAll, categories) {
  select.innerHTML =
    (includeAll ? '<option value="all">All categories</option>' : "") +
    categories.map((c) => '<option value="' + c + '">' + c + "</option>").join("");
}

function setActiveNav() {
  document.querySelectorAll(".mainnav a").forEach((a) => {
    a.classList.toggle("active", a.dataset.route === route);
  });
}

function render() {
  $("month-label").textContent = monthLabel(viewedMonth);
  document.querySelectorAll(".page").forEach((p) => {
    p.hidden = p.id !== "page-" + route;
  });
  setActiveNav();
  if (route === "dashboard") renderDashboard(store, viewedMonth);
  else if (route === "transactions") renderTransactions(store, viewedMonth, filters);
  else if (route === "budgets") renderBudgets(store, viewedMonth);
  else if (route === "bills") renderBills(store, viewedMonth);
  else if (route === "goals") renderGoals(store);
  else if (route === "reports") renderReports(store, viewedMonth);
}

function go(hashRoute) {
  const known = ["dashboard", "transactions", "budgets", "bills", "goals", "reports"];
  route = known.includes(hashRoute) ? hashRoute : "dashboard";
  render();
}

window.addEventListener("hashchange", () => {
  go(location.hash.replace("#/", ""));
});

// ---- month switcher ----

$("btn-prev-month").addEventListener("click", () => {
  viewedMonth = shiftMonth(viewedMonth, -1);
  render();
});
$("btn-next-month").addEventListener("click", () => {
  viewedMonth = shiftMonth(viewedMonth, 1);
  render();
});

// ---- data tools: export, import, reset ----

$("btn-export").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(store, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "hearth-budget-backup.json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  toast("Backup downloaded as hearth-budget-backup.json");
});

$("btn-import").addEventListener("click", () => $("file-import").click());
$("file-import").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  event.target.value = "";
  if (!file) return;
  try {
    const text = await file.text();
    const imported = parseImport(text);
    store = imported;
    saveStore(store);
    editingTxId = null;
    resetTxForm();
    render();
    toast("Backup imported: " + imported.transactions.length + " transactions loaded.");
  } catch (err) {
    toast("Import failed: " + err.message);
  }
});

$("btn-reset").addEventListener("click", () => {
  if (!window.confirm("Reset all data back to the sample household? Your changes will be lost.")) return;
  store = resetStore();
  editingTxId = null;
  resetTxForm();
  viewedMonth = monthKeyOf(new Date());
  render();
  toast("Data reset to the sample household.");
});

// ---- transactions: add / edit / delete ----

const txForm = $("tx-form");
fillCategorySelect($("tx-cat"), false, ALL_CATEGORIES);
fillCategorySelect($("flt-cat"), true, ALL_CATEGORIES);
fillCategorySelect($("bill-cat"), false, EXPENSE_CATEGORIES);
$("tx-date").value = dateInputOf(new Date());

function resetTxForm() {
  txForm.reset();
  $("tx-date").value = dateInputOf(new Date());
  $("tx-form-title").textContent = "Add a transaction";
  $("tx-submit").textContent = "Add transaction";
  $("tx-cancel").hidden = true;
  editingTxId = null;
}

function startEditTx(id) {
  const tx = store.transactions.find((t) => t.id === id);
  if (!tx) return;
  editingTxId = id;
  $("tx-date").value = tx.date;
  $("tx-desc").value = tx.description;
  $("tx-cat").value = tx.category;
  $("tx-amount").value = tx.amount;
  $("tx-type").value = tx.type;
  $("tx-form-title").textContent = "Edit transaction";
  $("tx-submit").textContent = "Save changes";
  $("tx-cancel").hidden = false;
  txForm.scrollIntoView({ behavior: "smooth", block: "start" });
}

$("tx-cancel").addEventListener("click", resetTxForm);

$("tx-type").addEventListener("change", () => {
  fillCategorySelect(
    $("tx-cat"),
    false,
    $("tx-type").value === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES
  );
});

txForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const amount = Number($("tx-amount").value);
  const description = $("tx-desc").value.trim();
  if (!description || !Number.isFinite(amount) || amount <= 0) {
    toast("Please enter a description and an amount above $0.");
    return;
  }
  const data = {
    date: $("tx-date").value,
    description,
    category: $("tx-cat").value,
    amount,
    type: $("tx-type").value,
  };
  if (editingTxId) {
    updateTransaction(store, editingTxId, data);
    toast("Transaction updated.");
  } else {
    addTransaction(store, data);
    toast("Transaction added.");
  }
  resetTxForm();
  render();
});

// ---- transaction filters ----

$("flt-type").addEventListener("change", (e) => {
  filters.type = e.target.value;
  renderTransactions(store, viewedMonth, filters);
});
$("flt-cat").addEventListener("change", (e) => {
  filters.category = e.target.value;
  renderTransactions(store, viewedMonth, filters);
});
$("flt-search").addEventListener("input", (e) => {
  filters.search = e.target.value;
  renderTransactions(store, viewedMonth, filters);
});
$("btn-clear-filters").addEventListener("click", () => {
  filters.type = "all";
  filters.category = "all";
  filters.search = "";
  $("flt-type").value = "all";
  $("flt-cat").value = "all";
  $("flt-search").value = "";
  renderTransactions(store, viewedMonth, filters);
});

// ---- delegated clicks: edit/delete/toggle/save across pages ----

document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-edit-tx],[data-delete-tx],[data-save-budget],[data-toggle-bill],[data-delete-bill],[data-add-goal],[data-delete-goal]");
  if (!target) return;

  if (target.dataset.editTx) {
    startEditTx(target.dataset.editTx);
    return;
  }
  if (target.dataset.deleteTx) {
    const tx = store.transactions.find((t) => t.id === target.dataset.deleteTx);
    if (tx && window.confirm('Delete "' + tx.description + '" (' + tx.amount.toFixed(2) + ")?")) {
      deleteTransaction(store, target.dataset.deleteTx);
      toast("Transaction deleted.");
      render();
    }
    return;
  }
  if (target.dataset.saveBudget) {
    const cat = target.dataset.saveBudget;
    const input = document.querySelector('[data-budget-cat="' + cat + '"]');
    const limit = Number(input.value);
    if (!Number.isFinite(limit) || limit < 0) {
      toast("Please enter a limit of $0 or more.");
      return;
    }
    setBudget(store, cat, limit);
    toast(cat + " budget set to $" + limit.toFixed(2) + " per month.");
    render();
    return;
  }
  if (target.dataset.toggleBill) {
    const paid = toggleBillPaid(store, target.dataset.toggleBill, viewedMonth);
    toast(paid ? "Bill marked as paid." : "Bill marked as unpaid.");
    render();
    return;
  }
  if (target.dataset.deleteBill) {
    const bill = store.bills.find((b) => b.id === target.dataset.deleteBill);
    if (bill && window.confirm('Delete the recurring bill "' + bill.name + '"?')) {
      deleteBill(store, target.dataset.deleteBill);
      toast("Bill deleted.");
      render();
    }
    return;
  }
  if (target.dataset.addGoal) {
    const goalId = target.dataset.addGoal;
    const input = document.querySelector('[data-goal-amount="' + goalId + '"]');
    const amount = Number(input.value);
    if (!Number.isFinite(amount) || amount <= 0) {
      toast("Please enter an amount above $0 to add.");
      return;
    }
    const goal = addToGoal(store, goalId, amount);
    toast("Added $" + amount.toFixed(2) + " to " + goal.name + ".");
    render();
    return;
  }
  if (target.dataset.deleteGoal) {
    const goal = store.goals.find((g) => g.id === target.dataset.deleteGoal);
    if (goal && window.confirm('Delete the goal "' + goal.name + '"?')) {
      deleteGoal(store, target.dataset.deleteGoal);
      toast("Goal deleted.");
      render();
    }
  }
});

// ---- bills: add ----

$("bill-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const amount = Number($("bill-amount").value);
  const name = $("bill-name").value.trim();
  const dueDay = Number($("bill-day").value);
  if (!name || !Number.isFinite(amount) || amount <= 0) {
    toast("Please enter a bill name and an amount above $0.");
    return;
  }
  if (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > 31) {
    toast("Due day must be between 1 and 31.");
    return;
  }
  addBill(store, { name, amount, dueDay, category: $("bill-cat").value });
  event.target.reset();
  $("bill-day").value = 1;
  toast("Bill added.");
  render();
});

// ---- goals: add ----

$("goal-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const target = Number($("goal-target").value);
  const name = $("goal-name").value.trim();
  if (!name || !Number.isFinite(target) || target <= 0) {
    toast("Please enter a goal name and a target above $0.");
    return;
  }
  addGoal(store, { name, target });
  event.target.reset();
  toast("Goal added.");
  render();
});

// Keep localStorage usable from tests and from the console.
window.__hearth = { get store() { return store; }, STORAGE_KEY };

go(location.hash.replace("#/", ""));
