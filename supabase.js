const sb = window.supabase.createClient(
  "https://fuouditwxrkytqlpaiut.supabase.co",
  "sb_publishable_Xr3fJZtw5OUiHdV9ZerG_A_LMVDFl8z"
);

const loginBtn = document.getElementById("login-btn");
const authCard = document.getElementById("auth-card");
const authClose = document.getElementById("auth-close");
const authName = document.getElementById("auth-name");
const authEmail = document.getElementById("auth-email");
const authPassword = document.getElementById("auth-password");
const authError = document.getElementById("auth-error");
const signinBtn = document.getElementById("signin-btn");
const signupBtn = document.getElementById("signup-btn");

const ERROR_MESSAGES = {
  "Invalid login credentials": "メールかパスワードが違います",
  "User already registered": "このメールは登録済みです",
  "Password should be at least 6 characters.": "パスワードは6文字以上にしてください",
};

function showError(message) {
  authError.textContent = ERROR_MESSAGES[message] || message;
}

loginBtn.addEventListener("click", () => {
  authCard.hidden = false;
});

authClose.addEventListener("click", () => {
  authCard.hidden = true;
  showError("");
});

signupBtn.addEventListener("click", async () => {
  const { error } = await sb.auth.signUp({
    email: authEmail.value.trim(),
    password: authPassword.value,
    options: {
      data: { display_name: authName.value.trim() || "名無し" },
    },
  });
  if (error) return showError(error.message);
  authCard.hidden = true;
  window.dispatchEvent(new Event("auth-changed"));
});

signinBtn.addEventListener("click", async () => {
  const { error } = await sb.auth.signInWithPassword({
    email: authEmail.value.trim(),
    password: authPassword.value,
  });
  if (error) return showError(error.message);
  authCard.hidden = true;
  window.dispatchEvent(new Event("auth-changed"));
});
