let editIndex = null;

function signup() {
  let username = document.getElementById("signup-username").value.trim();
  let email = document.getElementById("signup-email").value.trim();
  let pass = document.getElementById("signup-password").value;
  let confirm = document.getElementById("signup-confirm").value;

  if (!username || !email || !pass || !confirm) {
    alert("Please fill in all fields.");
    return;
  }

  if (pass !== confirm) {
    alert("Passwords don't match!");
    return;
  }

  let users = JSON.parse(localStorage.getItem("users")) || [];
  let existing = users.find(user => user.username === username || user.email === email);
  if (existing) {
    alert("⚠️ User already exists with this username or email.");
    return;
  }

  users.push({ username, email, pass });
  localStorage.setItem("users", JSON.stringify(users));
  alert("✅ Account created successfully!");
  window.location.href = "login.html";
}

function login() {
  let username = document.getElementById("login-username").value.trim();
  let pass = document.getElementById("login-password").value;

  if (!username || !pass) {
    alert("Please enter both username and password.");
    return;
  }

  let users = JSON.parse(localStorage.getItem("users")) || [];
  let found = users.find(user => user.username === username && user.pass === pass);

  if (found) {
    localStorage.setItem("loggedIn", "true");
    localStorage.setItem("currentUser", found.username);
    window.location.href = "index.html";
  } else {
    alert("Invalid username or password.");
  }
}

function logout() {
  localStorage.removeItem("loggedIn");
  localStorage.removeItem("currentUser");
  window.location.href = "login.html";
}

function checkUser() {
  if (localStorage.getItem("loggedIn") !== "true") {
    window.location.href = "login.html";
    return;
  }
  let name = localStorage.getItem("currentUser");
  document.getElementById("welcome-user").innerText = name;
  displayTransactions();
  updateSuggestions(); // 🟢 Load initial datalist
}

function addEntry() {
  let type = document.getElementById("type").value;
  let name = document.getElementById("entry-name").value;
  let amount = parseFloat(document.getElementById("entry-amount").value);

  if (!name || isNaN(amount)) return;

  let user = localStorage.getItem("currentUser");
  let transactions = JSON.parse(localStorage.getItem(user + "_transactions")) || [];

  transactions.push({ name, amount, type });
  localStorage.setItem(user + "_transactions", JSON.stringify(transactions));

  displayTransactions();
  clearForm();
}

function editEntry(index) {
  let user = localStorage.getItem("currentUser");
  let transactions = JSON.parse(localStorage.getItem(user + "_transactions")) || [];
  let entry = transactions[index];

  document.getElementById("entry-name").value = entry.name;
  document.getElementById("entry-amount").value = entry.amount;
  document.getElementById("type").value = entry.type;

  editIndex = index;
  document.querySelector(".add-btn").style.display = "none";
  document.querySelector(".save-btn").style.display = "inline-block";

  updateSuggestions(); // 🟢 Update options when editing
}

function saveEditedEntry() {
  let type = document.getElementById("type").value;
  let name = document.getElementById("entry-name").value;
  let amount = parseFloat(document.getElementById("entry-amount").value);

  if (!name || isNaN(amount)) return;

  let user = localStorage.getItem("currentUser");
  let transactions = JSON.parse(localStorage.getItem(user + "_transactions")) || [];

  transactions[editIndex] = { name, amount, type };
  localStorage.setItem(user + "_transactions", JSON.stringify(transactions));

  displayTransactions();
  clearForm();
}

function deleteEntry(index) {
  let user = localStorage.getItem("currentUser");
  let transactions = JSON.parse(localStorage.getItem(user + "_transactions")) || [];
  transactions.splice(index, 1);
  localStorage.setItem(user + "_transactions", JSON.stringify(transactions));
  displayTransactions();
}

function clearForm() {
  document.getElementById("entry-name").value = "";
  document.getElementById("entry-amount").value = "";
  document.getElementById("type").value = "Income";
  editIndex = null;
  document.querySelector(".add-btn").style.display = "inline-block";
  document.querySelector(".save-btn").style.display = "none";
  updateSuggestions(); // 🟢 Reset suggestions
}

function displayTransactions() {
  let user = localStorage.getItem("currentUser");
  let transactions = JSON.parse(localStorage.getItem(user + "_transactions")) || [];
  let tbody = document.getElementById("transaction-list");
  tbody.innerHTML = "";

  let income = 0, expense = 0;
  transactions.forEach((t, i) => {
    if (t.type === "Income") income += t.amount;
    else expense += t.amount;

    let typeColor = t.type === "Income" ? "green" : "red";

    tbody.innerHTML += `
      <tr>
        <td>${i + 1}</td>
        <td>${t.name}</td>
        <td>₹${t.amount}</td>
        <td class="${typeColor}">${t.type}</td>
        <td>
          <button onclick="editEntry(${i})">Edit</button>
          <button onclick="deleteEntry(${i})">Delete</button>
        </td>
      </tr>
    `;
  });

  const balance = income - expense;

  document.getElementById("income").innerText = income;
  document.getElementById("expense").innerText = expense;
  document.getElementById("balance").innerText = balance;

  const warning = document.getElementById("warning-message");
  if (income === 0) {
    warning.innerText = "⚠ Income is zero. Please add income first.";
    warning.style.display = "block";
  } else if (balance < 0) {
    warning.innerText = "💸 You are in debt. Expenses exceed your income.";
    warning.style.display = "block";
  } else {
    warning.style.display = "none";
  }
}

// ✅ Dynamic suggestions based on type
function updateSuggestions() {
  const type = document.getElementById("type").value;
  const datalist = document.getElementById("name-suggestions");
  datalist.innerHTML = "";

  const incomeOptions = ["Salary", "Freelance", "Gift", "Interest", "Refund"];
  const expenseOptions = ["Grocery", "Rent", "Cosmetics", "Fuel", "Bills", "Food", "Movie"];

  const options = type === "Income" ? incomeOptions : expenseOptions;

  options.forEach(opt => {
    const option = document.createElement("option");
    option.value = opt;
    datalist.appendChild(option);
  });
}
