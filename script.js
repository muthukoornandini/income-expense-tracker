
let transactions = JSON.parse(
  localStorage.getItem("transactions") || "[]"
);

let currentFilter = "All";

const form = document.getElementById("transactionForm");
const list = document.getElementById("transactionList");

document.getElementById("date").value =
  new Date().toISOString().split("T")[0];

function update() {
  const income = transactions
    .filter(t => t.type === "Income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expense = transactions
    .filter(t => t.type === "Expense")
    .reduce((sum, t) => sum + t.amount, 0);

  document.getElementById("income").textContent =
    "₹" + income.toFixed(2);

  document.getElementById("expense").textContent =
    "₹" + expense.toFixed(2);

  document.getElementById("balance").textContent =
    "₹" + (income - expense).toFixed(2);

  localStorage.setItem("transactions",
    JSON.stringify(transactions));

  displayTransactions();
}

function displayTransactions() {
  list.innerHTML = "";

  const filtered = transactions.filter(t =>
    currentFilter === "All" || t.type === currentFilter
  );

  if (filtered.length === 0) {
    list.innerHTML =
      '<li class="empty">No transactions yet!</li>';
    return;
  }

  filtered.forEach(t => {
    const li = document.createElement("li");
    li.className = t.type.toLowerCase();

    const info = document.createElement("span");
    info.textContent =
      `${t.description} | ${t.category} | ${t.date}`;

    const amount = document.createElement("strong");
    amount.className =
      t.type === "Income" ? "income-text" : "expense-text";
    amount.textContent =
      `${t.type === "Income" ? "+" : "-"}₹${t.amount.toFixed(2)}`;

    const del = document.createElement("button");
    del.textContent = "Delete";
    del.addEventListener("click", () => {
      transactions = transactions.filter(x => x.id !== t.id);
      update();
    });

    li.append(info, amount, del);
    list.appendChild(li);
  });
}

form.addEventListener("submit", function(e) {
  e.preventDefault();

  const description =
    document.getElementById("description").value.trim();
  const amount = Number(document.getElementById("amount").value);
  const type = document.getElementById("type").value;
  const category = document.getElementById("category").value;
  const date = document.getElementById("date").value;
  const error = document.getElementById("error");

  if (!description || !category || !date ||
      !Number.isFinite(amount) || amount <= 0) {
    error.textContent = "Please enter valid details and a positive amount.";
    return;
  }

  error.textContent = "";

  transactions.push({
    id: Date.now(),
    description,
    amount,
    type,
    category,
    date
  });

  form.reset();
  document.getElementById("date").value =
    new Date().toISOString().split("T")[0];

  update();
});

document.querySelectorAll("[data-filter]").forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    displayTransactions();
  });
});

document.getElementById("themeBtn").addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

document.getElementById("exportBtn").addEventListener("click", () => {
  const rows = [
    ["Description", "Amount", "Type", "Category", "Date"],
    ...transactions.map(t => [
      t.description, t.amount, t.type, t.category, t.date
    ])
  ];

  const csv = rows.map(row =>
    row.map(value =>
      '"' + String(value).replace(/"/g, '""') + '"'
    ).join(",")
  ).join("\n");

  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([csv], { type: "text/csv" })
  );
  link.download = "transactions.csv";
  link.click();
  URL.revokeObjectURL(link.href);
});

update();
