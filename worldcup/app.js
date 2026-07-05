(function () {
  const stageLabel = document.getElementById('stageLabel');
  const infoBanner = document.getElementById('infoBanner');
  const sectionToggle = document.getElementById('sectionToggle');
  const groupsSection = document.getElementById('groupsSection');
  const playoffSection = document.getElementById('playoffSection');
  const scorersSection = document.getElementById('scorersSection');
  const predictionsSection = document.getElementById('predictionsSection');
  const bracketColumns = document.getElementById('bracketColumns');
  const resetBracketBtn = document.getElementById('resetBracketBtn');

  const groupList = document.getElementById('groupList');
  const groupBody = document.getElementById('groupBody');
  const groupMatches = document.getElementById('groupMatches');
  const thirdPlaceBox = document.getElementById('thirdPlaceBox');

  const ro32List = document.getElementById('ro32List');
  const ro16List = document.getElementById('ro16List');
  const scorersBody = document.getElementById('scorersBody');

  stageLabel.textContent = WC_INFO.stage;

  infoBanner.innerHTML = `
    <div><b>Даты:</b> ${WC_INFO.dates}</div>
    <div><b>Хозяева:</b> ${WC_INFO.hosts}</div>
    <div><b>Формат:</b> ${WC_INFO.teams} команд · ${WC_INFO.format}</div>
    <div><b>${WC_INFO.final}</b></div>
  `;

  let activeGroup = 0;

  function renderGroupList() {
    groupList.innerHTML = '';
    GROUPS.forEach((g, idx) => {
      const item = document.createElement('div');
      item.className = 'group-item' + (idx === activeGroup ? ' active' : '');
      item.textContent = 'Группа ' + g.id;
      item.addEventListener('click', () => {
        activeGroup = idx;
        renderGroupList();
        renderGroup();
      });
      groupList.appendChild(item);
    });
  }

  function renderGroup() {
    const g = GROUPS[activeGroup];
    groupBody.innerHTML = g.teams.map(row => {
      const [pos, team, pld, w, d, l, gf, ga, gd, pts] = row;
      const advance = pos <= 2 || THIRD_PLACE_QUALIFIED.some(t => t.includes(team));
      const gdStr = gd > 0 ? `+${gd}` : `${gd}`;
      return `
        <tr class="${advance ? 'row-advance' : ''}">
          <td class="col-pos">${pos}</td>
          <td class="col-team">${team}</td>
          <td>${pld}</td><td>${w}</td><td>${d}</td><td>${l}</td>
          <td>${gf}</td><td>${ga}</td><td>${gdStr}</td>
          <td class="col-pts">${pts}</td>
        </tr>
      `;
    }).join('');

    groupMatches.innerHTML = `<h3>Результаты матчей группы ${g.id}</h3><ul>${g.matches.map(m => `<li>${m}</li>`).join('')}</ul>`;
  }

  function renderThirdPlace() {
    thirdPlaceBox.innerHTML = `
      <b>Лучшие третьи места (вышли в 1/16)</b>
      <div class="tp-yes">✓ ${THIRD_PLACE_QUALIFIED.join(' · ')}</div>
      <b style="margin-top:10px">Не прошли дальше</b>
      <div class="tp-no">${THIRD_PLACE_OUT.join(' · ')}</div>
    `;
  }

  function renderRO32() {
    ro32List.innerHTML = RO32.map(m => `
      <div class="bracket-row">
        <span class="bracket-teams">${m.teams}</span>
        <span class="${m.note ? 'bracket-tbd' : 'bracket-score'}">${m.score}</span>
        <span class="bracket-meta">${m.date}${m.note ? ' · ' + m.note : ''}</span>
      </div>
    `).join('');
  }

  function renderRO16() {
    ro16List.innerHTML = RO16.map(m => `
      <div class="bracket-row">
        <span class="bracket-teams">${m.teams}</span>
        <span class="bracket-meta">${m.date} · ${m.venue}</span>
      </div>
    `).join('');
  }

  function renderScorers() {
    scorersBody.innerHTML = TOP_SCORERS.map((s, i) => `
      <tr>
        <td class="col-pos">${i + 1}</td>
        <td class="col-team">${s.player}</td>
        <td>${s.team}</td>
        <td class="col-pts">${s.goals}</td>
      </tr>
    `).join('');
  }

  const BRACKET_KEY = 'wc-bracket-picks';
  function loadBracketPicks() {
    try { return JSON.parse(localStorage.getItem(BRACKET_KEY)) || { r8: [], qf: [], sf: [], final: [] }; }
    catch (e) { return { r8: [], qf: [], sf: [], final: [] }; }
  }
  function saveBracketPicks(picks) { localStorage.setItem(BRACKET_KEY, JSON.stringify(picks)); }

  function renderBracket() {
    const picks = loadBracketPicks();
    const r8Matches = RO16.map(m => m.teams.split(' — '));

    function pairsForRound(prevMatches, prevPicks) {
      const count = Math.ceil(prevMatches.length / 2);
      const matches = [];
      for (let i = 0; i < count; i++) {
        matches.push([prevPicks[i * 2], prevPicks[i * 2 + 1]]);
      }
      return matches;
    }

    const qfMatches = pairsForRound(r8Matches, picks.r8);
    const sfMatches = pairsForRound(qfMatches, picks.qf);
    const finalMatches = pairsForRound(sfMatches, picks.sf);

    function renderColumn(title, matches, roundKey, picksArr) {
      const html = matches.map((pair, i) => {
        const [a, b] = pair;
        const disabled = !a || !b;
        const pickedA = picksArr[i] === a;
        const pickedB = picksArr[i] === b;
        return `
          <div class="bracket-match">
            <button class="bracket-pick ${pickedA ? 'picked' : ''}" data-round="${roundKey}" data-match="${i}" data-team="${encodeURIComponent(a || '')}" ${disabled ? 'disabled' : ''}>${a || '—'}</button>
            <button class="bracket-pick ${pickedB ? 'picked' : ''}" data-round="${roundKey}" data-match="${i}" data-team="${encodeURIComponent(b || '')}" ${disabled ? 'disabled' : ''}>${b || '—'}</button>
          </div>
        `;
      }).join('');
      return `<div class="bracket-col"><div class="bracket-col-title">${title}</div>${html}</div>`;
    }

    const champion = picks.final[0];

    bracketColumns.innerHTML =
      renderColumn('1/8 финала', r8Matches, 'r8', picks.r8) +
      renderColumn('1/4 финала', qfMatches, 'qf', picks.qf) +
      renderColumn('1/2 финала', sfMatches, 'sf', picks.sf) +
      renderColumn('Финал', finalMatches, 'final', picks.final) +
      `<div class="bracket-col"><div class="bracket-col-title">Чемпион</div><div class="bracket-champion">${champion || 'Ещё не определён'}</div></div>`;

    bracketColumns.querySelectorAll('.bracket-pick:not(:disabled)').forEach(btn => {
      btn.addEventListener('click', () => {
        const round = btn.dataset.round;
        const matchIdx = Number(btn.dataset.match);
        const team = decodeURIComponent(btn.dataset.team);
        const freshPicks = loadBracketPicks();
        freshPicks[round][matchIdx] = team;
        // clear downstream rounds since this pick changes later matchups
        const order = ['r8', 'qf', 'sf', 'final'];
        const from = order.indexOf(round) + 1;
        order.slice(from).forEach(r => { freshPicks[r] = []; });
        saveBracketPicks(freshPicks);
        renderBracket();
      });
    });
  }

  resetBracketBtn.addEventListener('click', () => {
    localStorage.removeItem(BRACKET_KEY);
    renderBracket();
  });

  sectionToggle.querySelectorAll('.section-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      sectionToggle.querySelectorAll('.section-btn').forEach(b => b.classList.toggle('active', b === btn));
      const section = btn.dataset.section;
      groupsSection.hidden = section !== 'groups';
      playoffSection.hidden = section !== 'playoff';
      scorersSection.hidden = section !== 'scorers';
      predictionsSection.hidden = section !== 'predictions';
      if (section === 'predictions') renderBracket();
    });
  });

  const deepLinkGroup = new URLSearchParams(window.location.search).get('group');
  if (deepLinkGroup) {
    const idx = GROUPS.findIndex(g => g.id === deepLinkGroup);
    if (idx !== -1) activeGroup = idx;
  }

  renderGroupList();
  renderGroup();
  renderThirdPlace();
  renderRO32();
  renderRO16();
  renderScorers();
})();
