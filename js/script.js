// Base URL for backend API
const BASE_URL = "https://mainbackend-br9b.onrender.com";

// OPEN / CLOSE CHAT
function toggleChat() {
  const chat = document.getElementById("chatOverlay");
  chat.style.display = chat.style.display === "flex" ? "none" : "flex";
}

// SEND MESSAGE
function sendMessage() {
  const input = document.getElementById("chatInput");
  const message = input.value.trim();
  const chatBody = document.getElementById("chatBody");

  if (message === "") return;

  // USER MESSAGE
  const userMsg = document.createElement("p");
  userMsg.classList.add("user");
  userMsg.textContent = message;
  chatBody.appendChild(userMsg);

  input.value = "";

  // AUTO REPLY
  setTimeout(() => {
    const botMsg = document.createElement("p");
    botMsg.classList.add("bot");
    botMsg.textContent = getBotReply(message);
    chatBody.appendChild(botMsg);

    chatBody.scrollTop = chatBody.scrollHeight;
  }, 800);
}

// SIMPLE BOT RESPONSES
function getBotReply(msg) {
  msg = msg.toLowerCase();

  if (msg.includes("hello") || msg.includes("hi")) {
    return "Hello 👋 How can I assist you today?";
  } 
  else if (msg.includes("deposit")) {
    return "To deposit, go to your dashboard and click deposit.";
  } 
  else if (msg.includes("bitcoin")) {
    return "Bitcoin price updates will be available soon 🚀";
  } 
  else if (msg.includes("help")) {
    return "Sure! Tell me what you need help with.";
  } 
  else {
    return "I’m here to help! Please explain more 😊";
  }
}


function toggleMenu() {
  const nav = document.querySelector("nav");
  nav.classList.toggle("active");
}





/// =====================
// SIGNUP (SAVE USER)
// =====================






// =====================
// BALANCE SYSTEM
// =====================
// LOAD SAVED BALANCE
// =====================
// CURRENT USER
// =====================
const currentUser = localStorage.getItem("currentUser");

let totalDeposit = Number(localStorage.getItem("totalDeposit_" + currentUser)) || 0;
let totalWithdraw = Number(localStorage.getItem("totalWithdraw_" + currentUser)) || 0;
let bonus = 0;
let profit = 0;

// =====================
// BALANCE SYSTEM (PER USER)
// =====================
let balance = localStorage.getItem("balance_" + currentUser)
  ? Number(localStorage.getItem("balance_" + currentUser))
  : 0;

function updateBalance() {
  const balanceEl = document.getElementById("balance");
  if (balanceEl) {
    balanceEl.innerText = "$" + balance.toFixed(2);
  }

  // SAVE USER BALANCE
  localStorage.setItem("balance_" + currentUser, balance);
}

// =====================
// HISTORY SYSTEM (PER USER)
// =====================
let history = JSON.parse(localStorage.getItem("history_" + currentUser)) || [];

function addHistory(text) {
  history.push(text);

  // SAVE USER HISTORY
  localStorage.setItem("history_" + currentUser, JSON.stringify(history));

  renderHistory();
}

function renderHistory() {
  const list = document.getElementById("history");
  if (!list) return;

  list.innerHTML = "";

  history.slice().reverse().forEach(item => {
    const li = document.createElement("li");
    li.textContent = item;
    list.appendChild(li);
  });
}

function renderPendingDeposits() {
  const list = document.getElementById("pendingDeposits");
  if (!list) return;

  const deposits = JSON.parse(localStorage.getItem("deposits_" + currentUser)) || [];

  list.innerHTML = "";

  deposits.forEach((dep, index) => {
    if (dep.status === "pending") {
      const li = document.createElement("li");

      li.innerHTML = `
        $${dep.amount} - Pending 
        <button onclick="approveDeposit(${index})">Approve</button>
      `;

      list.appendChild(li);
    }
  });
}

// =====================
// DEPOSIT
// =====================
function deposit(amount) {

  totalDeposit += amount;

  localStorage.setItem("totalDeposit_" + currentUser, totalDeposit);

  addHistory("Deposited $" + amount + " - " + new Date().toLocaleString());

  updateBalance();
  updateStats();
}

// CUSTOM DEPOSIT
async function submitDeposit() {
  const amount = Number(document.getElementById("depositAmount").value.trim());
  const method = document.getElementById("paymentMethod").value;

  if (!amount || amount <= 0) return alert("Enter a valid amount");

  try {
    const token = localStorage.getItem("token");

    const res = await fetch(`${BASE_URL}/api/deposit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + token
      },
      body: JSON.stringify({ amount, method })
    });

    const result = await res.json();
    if (!res.ok) return alert(result.message);

    // Save deposit ID for proof upload
    localStorage.setItem("pendingDeposit", JSON.stringify(result.deposit));

    window.location.href = "deposit-details.html";
  } catch (err) {
    console.error(err);
    alert("Failed to create deposit. Try again.");
  }
}

// =====================
// WITHDRAW
// =====================
// =====================
// WITHDRAW
// =====================
function withdraw() {
  if (balance <= 0) {
    alert("No funds to withdraw");
    return;
  }

  document.getElementById("withdrawModal").style.display = "flex";
}

function closeWithdraw() {
  document.getElementById("withdrawModal").style.display = "none";
}

function verifyWithdraw() {
  const code = document.getElementById("withdrawCode").value.trim();
  const ssn = document.getElementById("ssn").value.trim();

  // ✅ VALIDATION
  if (code === "" || ssn === "") {
    alert("Please enter both Withdrawal Code and SSN / National ID");
    return;
  }

  // (Optional) simple validation
  if (code.length < 4) {
    alert("Invalid withdrawal code");
    return;
  }

  if (ssn.length < 5) {
    alert("Invalid SSN / National ID");
    return;
  }

  // ✅ SAVE WITHDRAWAL DATA
  localStorage.setItem("pendingWithdraw_" + currentUser, JSON.stringify({
    amount: balance,
    code: code,
    ssn: ssn,
    date: new Date().toLocaleString(),
    status: "pending"
  }));

  addHistory("Withdrawal request: $" + balance + " (Pending approval)");

  alert("Withdrawal submitted. Awaiting admin approval.");

  closeWithdraw();
}

// =====================
// FAKE EMAIL
// =====================
function sendFakeEmail(message) {
  console.log("📧 Email sent:", message);
}

// =====================
// LOGOUT
// =====================
function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "index.html";
}

// =====================
// PAGE LOAD
// =================



function updateLastUpdate() {
  const now = new Date().toLocaleString();
  const el = document.getElementById("lastUpdate");
  if (el) el.textContent = now;
}




function updateStats() {
  const depositEl = document.getElementById("totalDeposit");
  const withdrawEl = document.getElementById("totalWithdraw");
  const profitEl = document.getElementById("profit");
  const bonusEl = document.getElementById("bonus");

  if (depositEl) depositEl.innerText = "$" + totalDeposit;
  if (withdrawEl) withdrawEl.innerText = "$" + totalWithdraw;
  if (profitEl) profitEl.innerText = "$" + profit;
  if (bonusEl) bonusEl.innerText = "$" + bonus;
}



function goToDeposit() {
  window.location.href = "deposit.html";
}


function selectMethod(method, el) {
  const select = document.getElementById("paymentMethod");
  select.value = method;

  document.querySelectorAll(".method").forEach(e => {
    e.classList.remove("active");
  });

  el.classList.add("active");
}




function copyAddress() {
  const address = document.getElementById("walletAddress").innerText;
  navigator.clipboard.writeText(address);
  alert("Address copied!");
}

async function submitProof(event) {
  event.preventDefault(); // ✅ prevent form reload

  const fileInput = document.getElementById("proofFile");
  const file = fileInput.files[0];

  if (!file) return alert("Please upload your payment proof");

  const depositData = JSON.parse(localStorage.getItem("pendingDeposit"));
  if (!depositData || !depositData._id) return alert("Deposit info missing");

  const formData = new FormData();
  formData.append("proof", file);

  try {
    const token = localStorage.getItem("token");

    const res = await fetch(`${BASE_URL}/api/user/deposit/${depositData._id}/proof`, {
      method: "POST",
      headers: { Authorization: "Bearer " + token },
      body: formData
    });

    const result = await res.json();

    if (!res.ok) return alert(result.message || "Failed to upload proof");

    // Save deposit in localStorage
    

    // ✅ Redirect to dashboard
    window.location.href = "dashboard.html";

  } catch (err) {
    console.error(err);
    alert("Failed to upload proof. Try again.");
  }
}



document.addEventListener("DOMContentLoaded", function () {

  const isDashboard = window.location.pathname.includes("dashboard");

  // ✅ Only run backend dashboard on dashboard page
  if (isDashboard) {
    loadDashboard();

    // ❌ Disable fake systems ONLY here
    // updateBalance();
    // renderHistory();
    // updateStats();
    // renderPendingDeposits();
  }

  const menuBtn = document.querySelector(".menu-toggle");
  const nav = document.querySelector("nav");

  if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => {
      nav.classList.toggle("active");
    });
  }

  // ✅ Keep this (used by deposit-details page)
  const data = JSON.parse(localStorage.getItem("pendingDeposit"));

  if (data) {
    const amountEl = document.getElementById("depositAmountDisplay");
    const walletEl = document.getElementById("walletAddress");

    if (amountEl) {
      amountEl.innerText = "$" + data.amount;
    }

    if (walletEl) {
      walletEl.innerText = "13xi5ic9aXZZM2D24LUD7PkRb5MvifbXhp";
    }
  }

  // ✅ Still useful
  updateLastUpdate();
});

function approveDeposit(index) {
  let deposits = JSON.parse(localStorage.getItem("deposits_" + currentUser)) || [];

  const deposit = deposits[index];

  if (!deposit || deposit.status !== "pending") return;

  // ✅ Change status
  deposit.status = "approved";

  // ✅ Add to balance
  balance += Number(deposit.amount);

  // ✅ Update total deposit
  totalDeposit += Number(deposit.amount);

  // Save everything
  localStorage.setItem("deposits_" + currentUser, JSON.stringify(deposits));
  localStorage.setItem("balance_" + currentUser, balance);
  localStorage.setItem("totalDeposit_" + currentUser, totalDeposit);

  // Add history
  addHistory("Deposit Approved: $" + deposit.amount);

  // Refresh UI
  updateBalance();
  updateStats();
  renderPendingDeposits();

  alert("Deposit Approved!");
}

// =====================
// signup (REAL BACKEND)
// =====================

const signupForm = document.getElementById("signupForm");

if (signupForm) {
  signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const btn = document.getElementById("signupBtn");
const loader = document.getElementById("loader");
const btnText = document.getElementById("btnText");

// 🚫 prevent multiple clicks
if (btn.disabled) return;

btn.disabled = true;
btnText.style.display = "none";
loader.style.display = "inline-block";

    const data = {
      fullName: document.getElementById("fullName").value,
      address: document.getElementById("address").value,
      phone: document.getElementById("phone").value,
      email: document.getElementById("email").value,
      birthDate: document.getElementById("birthDate").value,
      password: document.getElementById("password").value,
    };

    try {
      console.log("Sending signup request...");

      const res = await fetch(`${BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });

      const result = await res.json();
      console.log("Signup response:", result);

      alert(result.message);

      if (res.ok) {
        localStorage.setItem("verifyEmail", data.email);
        window.location.href = "verify.html";
      }

    } catch (err) {
      console.log(err);
      alert("Signup failed");
    }

    // ✅ re-enable button
btn.disabled = false;
loader.style.display = "none";
btnText.style.display = "inline";
  });
}


// =====================
// LOGIN (REAL BACKEND)
// =====================
document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");

  if (!loginForm) return;

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault(); // stop page reload

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!email || !password) {
      alert("Please enter both email and password");
      return;
    }

    try {
      const res = await fetch(`${BASE_URL}/api/auth/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password })
});

const result = await res.json();
console.log("Login response:", result); // 🔍 check what's returned

if (res.ok) {
  console.log("Saving token:", result.token); // 🔍 must NOT be undefined
  localStorage.setItem("token", result.token);
  window.location.href = "dashboard.html";
} else {
  alert(result.message);
}

    } catch (err) {
      console.error(err);
      alert("Something went wrong. Please try again.");
    }
  });
});


// VERIFY ACCOUNT
const verifyForm = document.getElementById("verifyForm");
if (verifyForm) {
  verifyForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = localStorage.getItem("verifyEmail");
    const code = document.getElementById("code").value.trim();
    if (!code) return alert("Please enter the verification code");

    try {
      const res = await fetch(`${BASE_URL}/api/auth/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code })
      });
      const result = await res.json();
      alert(result.message);
      if (res.ok) {
        localStorage.removeItem("verifyEmail");
        window.location.href = "login.html";
      }
    } catch (err) {
      console.log(err);
      alert("Verification failed");
    }
  });
}

// RESEND CODE BUTTON
const resendBtn = document.getElementById("resendBtn");
if (resendBtn) {
  resendBtn.addEventListener("click", async () => {
    const email = localStorage.getItem("verifyEmail");
    try {
      const res = await fetch(`${BASE_URL}/api/auth/resend-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const result = await res.json();
      alert(result.message);
    } catch (err) {
      console.log(err);
      alert("Failed to resend code");
    }
  });
}


// =====================
// LOAD DASHBOARD FROM BACKEND
// =====================
async function loadDashboard() {
  const token = localStorage.getItem("token");

  if (!token) {
    alert("Please login first");
    window.location.href = "login.html";
    return;
  }

  try {
    const res = await fetch(`${BASE_URL}/api/user/dashboard`,  {
      headers: {
        Authorization: "Bearer " + token
      }
    });

    const data = await res.json();


    // =====================
// SHOW PENDING DEPOSITS
// =====================
const pendingList = document.getElementById("pendingDeposits");

if (pendingList && data.deposits) {
  pendingList.innerHTML = "";

  data.deposits.forEach(dep => {
    if (dep.status === "pending") {
      const li = document.createElement("li");
      li.textContent = `$${dep.amount} - Waiting for approval`;
      pendingList.appendChild(li);
    }
  });
}



    if (!res.ok) {
      alert(data.message);
      return;
    }

    // DISPLAY DATA
    const nameEl = document.getElementById("userName");
    const emailEl = document.getElementById("userEmail");
    const balanceEl = document.getElementById("balance");
    const verifiedEl = document.querySelector(".unverified");
    const statusEl = document.querySelector(".status");

    if (nameEl) nameEl.innerText = data.fullName;
    if (emailEl) emailEl.innerText = data.email;
    if (balanceEl) balanceEl.innerText = "$" + data.balance;

   // =====================
// STATUS LOGIC (DEPOSIT)
// =====================
if (statusEl && data.deposits) {
  const hasPending = data.deposits.some(d => d.status === "pending");

  if (hasPending) {
    statusEl.textContent = "● Deposit Pending Approval";
  } else {
    statusEl.textContent = "● Available for Withdrawal";
  }
}

// =====================
// VERIFIED UI
// =====================
if (data.isVerified) {
  if (verifiedEl) verifiedEl.style.display = "none";
} else {
  if (verifiedEl) verifiedEl.style.display = "block";
}

  } catch (err) {
    console.log(err);
    alert("Failed to load dashboard");
  }
}







// =====================
// OPEN / CLOSE MODAL
// =====================
function openWithdrawModal() {
  document.getElementById("withdrawModal").style.display = "flex";
}
function closeWithdrawModal() {
  document.getElementById("withdrawModal").style.display = "none";
}

// =====================
// REQUEST WITHDRAWAL
// =====================
async function requestWithdraw() {
  const ssn = document.getElementById("ssn").value.trim();
  const amount = document.getElementById("withdrawAmount").value.trim();

  if (!ssn || !amount || Number(amount) <= 0) {
    return alert("Please enter a valid amount and SSN");
  }

  const token = localStorage.getItem("token");
  if (!token) return alert("Please login again");

  try {
    const res = await fetch(`${BASE_URL}/api/user/request-withdrawal`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Authorization": "Bearer " + token
      },
      body: JSON.stringify({ amount, ssn })
    });

    const data = await res.json();
    if (!res.ok) return alert(data.message);

    alert("Withdrawal request sent. Waiting for admin to send code.");
    closeWithdrawModal();
    loadPendingWithdrawals();

  } catch (err) {
    console.error(err);
    alert("Failed to submit withdrawal request. Try again.");
  }
}

// =====================
// LOAD PENDING WITHDRAWALS
// =====================
async function loadPendingWithdrawals() {
  const token = localStorage.getItem("token");
  if (!token) return;

  try {
    const res = await fetch(`${BASE_URL}/api/user/withdrawals`, {
      headers: { Authorization: "Bearer " + token }
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to fetch withdrawals");

    const list = document.getElementById("pendingWithdrawals");
    if (!list) return;

    list.innerHTML = "";

    data.forEach(w => {
      const li = document.createElement("li");
      li.innerHTML = `$${w.amount} - ${w.status.charAt(0).toUpperCase() + w.status.slice(1)} 
        <span class="date">(${new Date(w.createdAt).toLocaleString()})</span>`;

      if (w.status === "code_sent") {
        li.innerHTML += " - ✅ Admin sent code. Confirm in dashboard.";
      }

      // Add "Confirm Withdrawal" button if admin has sent code
if (w.status === "code_sent") {
  const confirmBtn = document.createElement("button");
  confirmBtn.textContent = "Confirm Withdrawal";
  confirmBtn.onclick = () => {
    document.getElementById("confirmWithdrawId").value = w._id; // autofill ID
    openConfirmWithdrawModal();
  };
  li.appendChild(confirmBtn);
}

list.appendChild(li);
    });

    updateWithdrawStatus(data);

  } catch (err) {
    console.error(err);
  }
}

// =====================
// UPDATE STATUS MESSAGE
// =====================
function updateWithdrawStatus(withdrawals = []) {
  const statusEl = document.querySelector(".status");
  if (!statusEl) return;

  const hasPendingWithdraw = withdrawals.some(w => w.status === "pending" || w.status === "code_sent");

  if (hasPendingWithdraw) {
    statusEl.textContent = "● Withdrawal Pending Approval";
  } else {
    statusEl.textContent = "● Available for Withdrawal";
  }
}

// =====================
// INITIAL LOAD
// =====================
document.addEventListener("DOMContentLoaded", () => {
  loadPendingWithdrawals();
});


// OPEN / CLOSE Confirm Modal
function openConfirmWithdrawModal() {
  document.getElementById("confirmWithdrawModal").style.display = "flex";
}
function closeConfirmWithdrawModal() {
  document.getElementById("confirmWithdrawModal").style.display = "none";
}

// CONFIRM WITHDRAWAL
async function confirmWithdrawal() {
  const withdrawalId = document.getElementById("confirmWithdrawId").value.trim();
  const code = document.getElementById("confirmWithdrawCode").value.trim();

  if (!withdrawalId || !code) return alert("Enter both Withdrawal ID and code");

  const token = localStorage.getItem("token");
  if (!token) return alert("Please login again");

  try {
    const res = await fetch(`${BASE_URL}/api/user/confirm-withdrawal`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Authorization": "Bearer " + token
      },
      body: JSON.stringify({ withdrawalId, code })
    });

    const data = await res.json();
    if (!res.ok) return alert(data.message);

    alert("Withdrawal confirmed and processed!");
    closeConfirmWithdrawModal();
    loadPendingWithdrawals(); // Refresh list

  } catch (err) {
    console.error(err);
    alert("Failed to confirm withdrawal. Try again.");
  }
}

