document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const passwordInput = document.getElementById('passwordInput');
  const loginAlert = document.getElementById('loginAlert');
  const loginBtn = document.getElementById('loginBtn');
  const { showAlert, hideAlert } = window.HaderUtils;

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert(loginAlert);

    const password = passwordInput.value;
    if (!password) {
      showAlert(loginAlert, 'يرجى إدخال كلمة المرور.');
      return;
    }

    loginBtn.disabled = true;
    loginBtn.textContent = 'جاري التحقق...';

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });

      const data = await response.json();
      if (!response.ok) {
        const errorMessage =
          response.status === 401 ? 'كلمة المرور غير صحيحة.' : data.message || 'تعذر تسجيل الدخول.';
        throw new Error(errorMessage);
      }

      window.location.href = '/admin.html';
    } catch (err) {
      showAlert(loginAlert, err.message || 'حدث خطأ أثناء تسجيل الدخول');
      loginBtn.disabled = false;
      loginBtn.textContent = 'دخول';
    }
  });
});
