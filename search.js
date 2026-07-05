(function () {
  const input = document.getElementById('homeSearchInput');
  const results = document.getElementById('homeSearchResults');
  if (!input || !results) return;

  function buildIndex() {
    const items = [];

    if (typeof TOPICS !== 'undefined') {
      TOPICS.forEach(t => {
        const [id, title, emoji, category] = t;
        items.push({ label: title, sub: `Квиз · ${category}`, icon: emoji, url: `quiz/index.html?topic=${encodeURIComponent(id)}` });
      });
    }

    if (typeof LEAGUES !== 'undefined') {
      LEAGUES.forEach(lg => {
        items.push({ label: `${lg.country} — ${lg.league}`, sub: 'Турнирная таблица', icon: lg.flag, url: `tables/index.html?league=${encodeURIComponent(lg.country)}` });
        lg.table.forEach(row => {
          items.push({ label: row[1], sub: `${lg.country} · ${lg.league}`, icon: '⚽', url: `tables/index.html?league=${encodeURIComponent(lg.country)}` });
        });
      });
    }

    if (typeof GROUPS !== 'undefined') {
      GROUPS.forEach(g => {
        g.teams.forEach(row => {
          items.push({ label: row[1], sub: `ЧМ-2026 · Группа ${g.id}`, icon: '🏆', url: `worldcup/index.html?group=${g.id}` });
        });
      });
    }

    if (typeof TRANSFERS !== 'undefined') {
      TRANSFERS.forEach(t => {
        items.push({ label: t.player, sub: `Трансфер · ${t.from} → ${t.to}`, icon: '💰', url: `transfers/index.html?q=${encodeURIComponent(t.player)}` });
      });
    }

    return items;
  }

  const index = buildIndex();

  function render(query) {
    if (!query) { results.innerHTML = ''; return; }
    const q = query.toLowerCase();
    const matches = index.filter(item => item.label.toLowerCase().includes(q)).slice(0, 10);
    if (!matches.length) {
      results.innerHTML = `<div class="home-search-item">Ничего не найдено</div>`;
      return;
    }
    results.innerHTML = matches.map(item => `
      <a class="home-search-item" href="${item.url}">
        ${item.icon} ${item.label}
        <div class="hs-cat">${item.sub}</div>
      </a>
    `).join('');
  }

  input.addEventListener('input', () => render(input.value.trim()));
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.home-search')) results.innerHTML = '';
  });
})();
