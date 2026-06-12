const usersKey = "aiReviewUsers";
const sessionKey = "aiReviewSession";

function readUsers() {
  return JSON.parse(localStorage.getItem(usersKey) || "[]");
}

function saveUsers(users) {
  localStorage.setItem(usersKey, JSON.stringify(users));
}

function setMessage(id, text, type = "success") {
  const element = document.querySelector(id);
  if (!element) return;
  element.textContent = text;
  element.dataset.type = type;
}

const signupForm = document.querySelector("#signup-form");
if (signupForm) {
  signupForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(signupForm);
    const user = {
      name: form.get("name").trim(),
      email: form.get("email").trim().toLowerCase(),
      password: form.get("password")
    };
    const users = readUsers();
    if (users.some((item) => item.email === user.email)) {
      setMessage("#signup-message", "Account already exists. Please login.", "error");
      return;
    }
    users.push(user);
    saveUsers(users);
    localStorage.setItem(sessionKey, JSON.stringify({ name: user.name, email: user.email }));
    setMessage("#signup-message", "Account created. Redirecting to dashboard...");
    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 700);
  });
}

const loginForm = document.querySelector("#login-form");
if (loginForm) {
  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(loginForm);
    const email = form.get("email").trim().toLowerCase();
    const password = form.get("password");
    const user = readUsers().find((item) => item.email === email && item.password === password);
    if (!user) {
      setMessage("#login-message", "Invalid details. Sign up first or check your password.", "error");
      return;
    }
    localStorage.setItem(sessionKey, JSON.stringify({ name: user.name, email: user.email }));
    setMessage("#login-message", "Login successful. Opening dashboard...");
    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 700);
  });
}

const logoutLink = document.querySelector("#logout-link");
if (logoutLink) {
  logoutLink.addEventListener("click", () => {
    localStorage.removeItem(sessionKey);
  });
}

const runReview = document.querySelector("#run-review");
if (runReview) {
  runReview.addEventListener("click", () => {
    const code = document.querySelector("#code-input").value;
    const hasLoopIssue = code.includes("length - 1");
    const hasLooseEquality = code.includes("==");
    const issues = [];

    if (hasLoopIssue) {
      issues.push("Loop stops before the final item, so the last value may never be checked.");
    }
    if (hasLooseEquality) {
      issues.push("Loose equality can create unexpected matches. Use strict equality instead.");
    }
    if (!issues.length) {
      issues.push("No major sample issue found. Code structure looks clear for this demo.");
    }

    document.querySelector("#debug-result").innerHTML = issues.map((issue) => `<p>${issue}</p>`).join("");
    document.querySelector("#fix-result").textContent = `function getUser(id) {
  const users = ["Asha", "Noor", "Ravi"];
  for (let i = 0; i < users.length; i++) {
    if (i === id) return users[i];
  }
  return null;
}`;
    const score = Math.max(62, 96 - issues.length * 12);
    document.querySelector("#quality-score").textContent = `${score}/100`;
    document.querySelector("#quality-label").textContent = score > 80 ? "Good quality with minor improvements" : "Needs review before deployment";
  });
}
