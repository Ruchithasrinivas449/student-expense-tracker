const form = document.querySelector("#expenseForm");
const descriptionInput = document.querySelector("#description");
const amountInput = document.querySelector("#amount");
const categoryInput = document.querySelector("#category");
const dateInput = document.querySelector("#date");
const filterInput = document.querySelector("#filter");
const expenseList = document.querySelector("#expenseList");
const emptyMessage = document.querySelector("#emptyMessage");

let expenses = JSON.parse(localStorage.getItem("studentExpenses")) || [];

// Use your own currency symbol here if needed.
const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD"
});

dateInput.value = new Date().toISOString().slice(0, 10);

function saveExpenses() {
  localStorage.setItem("studentExpenses", JSON.stringify(expenses));
}

function formatDate(dateString) {
  return new Date(`${dateString}T00:00:00`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

function updateSummary() {
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const currentMonth = new Date().toISOString().slice(0, 7);
  const monthTotal = expenses
    .filter((expense) => expense.date.startsWith(currentMonth))
    .reduce((sum, expense) => sum + expense.amount, 0);

  document.querySelector("#totalSpent").textContent = currency.format(total);
  document.querySelector("#monthSpent").textContent = currency.format(monthTotal);
  document.querySelector("#expenseCount").textContent = expenses.length;
}

function renderExpenses() {
  const selectedCategory = filterInput.value;
  const visibleExpenses = expenses
    .filter((expense) => selectedCategory === "All" || expense.category === selectedCategory)
    .sort((a, b) => b.date.localeCompare(a.date));

  expenseList.replaceChildren();
  emptyMessage.hidden = visibleExpenses.length > 0;

  visibleExpenses.forEach((expense) => {
    const item = document.createElement("li");
    item.className = "expense-item";

    const info = document.createElement("div");
    info.className = "expense-info";

    const title = document.createElement("strong");
    title.textContent = expense.description;

    const meta = document.createElement("div");
    meta.className = "expense-meta";
    meta.textContent = `${expense.category} · ${formatDate(expense.date)}`;

    info.append(title, meta);

    const right = document.createElement("div");
    right.className = "expense-right";

    const amount = document.createElement("span");
    amount.className = "expense-amount";
    amount.textContent = currency.format(expense.amount);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete ${expense.description}`);
    deleteButton.addEventListener("click", () => {
      expenses = expenses.filter((entry) => entry.id !== expense.id);
      saveExpenses();
      updateSummary();
      renderExpenses();
    });

    right.append(amount, deleteButton);
    item.append(info, right);
    expenseList.append(item);
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);

  if (!description || !Number.isFinite(amount) || amount <= 0 || !dateInput.value) {
    return;
  }

  expenses.push({
    id: crypto.randomUUID(),
    description,
    amount,
    category: categoryInput.value,
    date: dateInput.value
  });

  saveExpenses();
  updateSummary();
  renderExpenses();

  form.reset();
  dateInput.value = new Date().toISOString().slice(0, 10);
  descriptionInput.focus();
});

filterInput.addEventListener("change", renderExpenses);

updateSummary();
renderExpenses();