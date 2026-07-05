(function () {
  const leagueList = document.getElementById('leagueList');
  const leagueHeader = document.getElementById('leagueHeader');
  const standingsBody = document.getElementById('standingsBody');
  const legend = document.getElementById('legend');
  const searchInput = document.getElementById('searchInput');
  const updatedLabel = document.getElementById('updatedLabel');

  updatedLabel.textContent = 'Топ-20 лиг по коэффициенту УЕФА';

  const TAG_LABELS = {
    C: { text: 'Чемпион', rowClass: 'row-champion', dot: 'var(--gold)' },
    R: { text: 'Вылет', rowClass: 'row-relegated', dot: 'var(--red)' },
    RA: { text: 'Вылет (административно)', rowClass: 'row-relegated', dot: 'var(--red)' },
    O: { text: 'Победитель плей-офф', rowClass: 'row-playoff', dot: 'var(--blue)' }
  };

  let activeIndex = 0;

  const FAV_KEY = 'favorite-leagues';
  function getFavorites() {
    try { return JSON.parse(localStorage.getItem(FAV_KEY)) || []; } catch (e) { return []; }
  }
  function isFavorite(country) { return getFavorites().includes(country); }
  function toggleFavorite(country) {
    const favs = getFavorites();
    const i = favs.indexOf(country);
    if (i === -1) favs.push(country); else favs.splice(i, 1);
    localStorage.setItem(FAV_KEY, JSON.stringify(favs));
  }

  function renderLeagueList() {
    const query = searchInput.value.trim().toLowerCase();
    leagueList.innerHTML = '';
    const favs = getFavorites();
    const withIdx = LEAGUES.map((lg, idx) => ({ lg, idx }));
    withIdx.sort((a, b) => {
      const fa = favs.includes(a.lg.country) ? 0 : 1;
      const fb = favs.includes(b.lg.country) ? 0 : 1;
      if (fa !== fb) return fa - fb;
      return a.idx - b.idx;
    });
    withIdx.forEach(({ lg, idx }) => {
      const matches = !query || lg.country.toLowerCase().includes(query) || lg.league.toLowerCase().includes(query);
      if (!matches) return;
      const item = document.createElement('div');
      item.className = 'league-item' + (idx === activeIndex ? ' active' : '');
      const fav = isFavorite(lg.country);
      item.innerHTML = `
        <button class="fav-star ${fav ? 'is-fav' : ''}" type="button" aria-label="Избранное">${fav ? '★' : '☆'}</button>
        <span class="league-item-rank">${lg.rank}</span>
        <span class="league-item-flag">${lg.flag}</span>
        <span class="league-item-text">
          <div class="league-item-country">${lg.country}</div>
          <div class="league-item-sub">${lg.league}</div>
        </span>
      `;
      item.querySelector('.fav-star').addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFavorite(lg.country);
        renderLeagueList();
      });
      item.addEventListener('click', () => {
        activeIndex = idx;
        renderLeagueList();
        renderLeague();
      });
      leagueList.appendChild(item);
    });
  }

  function renderLeague() {
    const lg = LEAGUES[activeIndex];

    leagueHeader.innerHTML = `
      <div class="league-header-title">
        <span class="league-header-flag">${lg.flag}</span>
        <div>
          <div class="league-header-name">${lg.league}</div>
          <div class="league-header-sub">${lg.country} · ${lg.season}</div>
        </div>
      </div>
      <div class="league-header-coeff">
        Коэффициент УЕФА (#${lg.rank})
        <b>${lg.coefficient.toFixed(3)}</b>
      </div>
    `;

    const usedTags = new Set();
    standingsBody.innerHTML = lg.table.map(row => {
      const [pos, team, tag, pld, w, d, l, gf, ga, gd, pts] = row;
      const tagInfo = TAG_LABELS[tag];
      if (tagInfo) usedTags.add(tag);
      const rowClass = tagInfo ? tagInfo.rowClass : '';
      const badge = tagInfo ? `<span class="team-tag tag-${tag}">${tagInfo.text}</span>` : '';
      const gdStr = gd > 0 ? `+${gd}` : `${gd}`;
      return `
        <tr class="${rowClass}">
          <td class="col-pos">${pos}</td>
          <td class="col-team"><span class="team-name-link">${team}</span>${badge}</td>
          <td>${pld}</td>
          <td>${w}</td>
          <td>${d}</td>
          <td>${l}</td>
          <td>${gf}</td>
          <td>${ga}</td>
          <td>${gdStr}</td>
          <td class="col-pts">${pts}</td>
        </tr>
      `;
    }).join('');

    legend.innerHTML = Array.from(usedTags).map(tag => {
      const info = TAG_LABELS[tag];
      return `<span><span class="legend-dot" style="background:${info.dot}"></span>${info.text}</span>`;
    }).join('');

    standingsBody.querySelectorAll('.team-name-link').forEach((el, i) => {
      el.addEventListener('click', () => openTeamModal(lg, lg.table[i]));
    });
  }

  const teamModal = document.getElementById('teamModal');
  const teamModalContent = document.getElementById('teamModalContent');
  const teamModalClose = document.getElementById('teamModalClose');

  function openTeamModal(lg, row) {
    const [pos, team, tag, pld, w, d, l, gf, ga, gd, pts] = row;
    const total = lg.table.length;
    const ppg = (pts / pld).toFixed(2);
    const gfpg = (gf / pld).toFixed(2);
    const gapg = (ga / pld).toFixed(2);
    const winPct = Math.round((w / pld) * 100);
    const gdStr = gd > 0 ? `+${gd}` : `${gd}`;

    teamModalContent.innerHTML = `
      <div class="tm-title">${team}</div>
      <div class="tm-sub">${lg.league} · ${pos}-е место из ${total}</div>
      <div class="tm-stats">
        <div class="tm-stat"><div class="tm-stat-value">${pts}</div><div class="tm-stat-label">Очков (${ppg} за игру)</div></div>
        <div class="tm-stat"><div class="tm-stat-value">${w}-${d}-${l}</div><div class="tm-stat-label">Победы-ничьи-поражения</div></div>
        <div class="tm-stat"><div class="tm-stat-value">${winPct}%</div><div class="tm-stat-label">Побед из ${pld} игр</div></div>
        <div class="tm-stat"><div class="tm-stat-value">${gdStr}</div><div class="tm-stat-label">Разница мячей</div></div>
        <div class="tm-stat"><div class="tm-stat-value">${gfpg}</div><div class="tm-stat-label">Забито за игру (всего ${gf})</div></div>
        <div class="tm-stat"><div class="tm-stat-value">${gapg}</div><div class="tm-stat-label">Пропущено за игру (всего ${ga})</div></div>
      </div>
    `;
    teamModal.hidden = false;
  }

  function closeTeamModal() { teamModal.hidden = true; }

  teamModalClose.addEventListener('click', closeTeamModal);
  teamModal.addEventListener('click', (e) => { if (e.target === teamModal) closeTeamModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeTeamModal(); });

  searchInput.addEventListener('input', renderLeagueList);

  const deepLinkCountry = new URLSearchParams(window.location.search).get('league');
  if (deepLinkCountry) {
    const idx = LEAGUES.findIndex(lg => lg.country === deepLinkCountry);
    if (idx !== -1) activeIndex = idx;
  }

  renderLeagueList();
  renderLeague();
})();
