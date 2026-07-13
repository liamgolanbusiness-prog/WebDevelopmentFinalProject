// Client-side validation for the register form (req 29: validate on the client too).
// The server still validates everything — this is just faster feedback for the user.
(function () {
  const form = document.getElementById('registerForm');
  if (!form) return;
  const err = document.getElementById('clientError');

  function show(msg) {
    if (!err) return;
    err.textContent = msg;
    err.hidden = false;
  }

  form.addEventListener('submit', (e) => {
    const pw = form.password.value;
    const confirm = form.confirmPassword.value;
    if (form.username.value.trim().length < 3) {
      show('Username must be at least 3 characters.'); e.preventDefault(); return;
    }
    if (pw.length < 6) {
      show('Password must be at least 6 characters.'); e.preventDefault(); return;
    }
    if (pw !== confirm) {
      show('Passwords do not match.'); e.preventDefault(); return;
    }
  });
})();
