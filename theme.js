(function () {
  var KEY = 'site-theme';
  var saved = localStorage.getItem(KEY) || 'light';
  document.documentElement.setAttribute('data-theme', saved);

  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.getElementById('themeToggle');
    if (!btn) return;
    btn.textContent = saved === 'dark' ? '☀️' : '🌙';
    btn.addEventListener('click', function () {
      saved = saved === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', saved);
      localStorage.setItem(KEY, saved);
      btn.textContent = saved === 'dark' ? '☀️' : '🌙';
    });
  });
})();
