(function () {
  const tbody = document.getElementById('transfersBody');
  const searchInput = document.getElementById('searchInput');
  const noResults = document.getElementById('noResults');
  const updatedLabel = document.getElementById('updatedLabel');
  const updatedFooter = document.getElementById('updatedFooter');
  const feeHeader = document.querySelector('th[data-sort="feeValue"]');

  updatedLabel.textContent = `Обновлено: ${TRANSFERS_UPDATED}`;
  updatedFooter.textContent = TRANSFERS_UPDATED;

  let sortDir = -1; // -1 desc (biggest fee first), 1 asc

  function render() {
    const query = searchInput.value.trim().toLowerCase();
    let rows = TRANSFERS.filter(t =>
      !query ||
      t.player.toLowerCase().includes(query) ||
      t.from.toLowerCase().includes(query) ||
      t.to.toLowerCase().includes(query)
    );

    rows = rows.slice().sort((a, b) => (a.feeValue - b.feeValue) * sortDir);

    noResults.hidden = rows.length > 0;
    tbody.innerHTML = rows.map(t => `
      <tr>
        <td class="col-player">${t.player}</td>
        <td class="col-club">${t.from}</td>
        <td class="col-club">${t.to}</td>
        <td class="col-fee ${t.feeValue === 0 ? 'free' : ''}">${t.fee}</td>
        <td class="col-date">${t.date}<br><span class="league-tag">${t.league}</span></td>
      </tr>
    `).join('');
  }

  feeHeader.addEventListener('click', () => {
    sortDir *= -1;
    feeHeader.textContent = sortDir === -1 ? 'Сумма ▾' : 'Сумма ▴';
    render();
  });

  searchInput.addEventListener('input', render);

  const deepLinkQuery = new URLSearchParams(window.location.search).get('q');
  if (deepLinkQuery) searchInput.value = deepLinkQuery;

  render();
})();
