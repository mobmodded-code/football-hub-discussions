(function () {
  const container = document.getElementById('giscusContainer');
  const tabs = document.getElementById('discussionTabs');
  if (!container) return;

  const REPO = 'mobmodded-code/football-hub-discussions';
  const REPO_ID = 'R_kgDOTNWmqA';
  const CATEGORY = 'General';
  const CATEGORY_ID = 'DIC_kwDOTNWmqM4DAeb4';

  function loadGiscus(term) {
    container.innerHTML = '';
    const theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';

    const script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.setAttribute('data-repo', REPO);
    script.setAttribute('data-repo-id', REPO_ID);
    script.setAttribute('data-category', CATEGORY);
    script.setAttribute('data-category-id', CATEGORY_ID);
    script.setAttribute('data-mapping', 'specific');
    script.setAttribute('data-term', term);
    script.setAttribute('data-strict', '1');
    script.setAttribute('data-reactions-enabled', '1');
    script.setAttribute('data-emit-metadata', '0');
    script.setAttribute('data-input-position', 'top');
    script.setAttribute('data-theme', theme);
    script.setAttribute('data-lang', 'ru');
    script.crossOrigin = 'anonymous';
    script.async = true;
    container.appendChild(script);
  }

  if (tabs) {
    tabs.querySelectorAll('.discussion-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        tabs.querySelectorAll('.discussion-tab').forEach((b) => b.classList.toggle('active', b === btn));
        loadGiscus(btn.dataset.term);
      });
    });
  }

  const themeBtn = document.getElementById('themeToggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      setTimeout(() => {
        const newTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        const iframe = document.querySelector('iframe.giscus-frame');
        if (iframe) {
          iframe.contentWindow.postMessage({ giscus: { setConfig: { theme: newTheme } } }, 'https://giscus.app');
        }
      }, 50);
    });
  }

  const initialTab = tabs ? (tabs.querySelector('.discussion-tab.active') || tabs.querySelector('.discussion-tab')) : null;
  loadGiscus(initialTab ? initialTab.dataset.term : 'Общее');
})();
