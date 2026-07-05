(function () {
  const STORAGE_KEY = 'football-quiz-progress';

  const homeView = document.getElementById('homeView');
  const quizView = document.getElementById('quizView');
  const flashcardView = document.getElementById('flashcardView');
  const resultView = document.getElementById('resultView');

  const topicsGrid = document.getElementById('topicsGrid');
  const categoryFilters = document.getElementById('categoryFilters');
  const searchInput = document.getElementById('searchInput');
  const noResults = document.getElementById('noResults');
  const globalStats = document.getElementById('globalStats');

  const quizTitle = document.getElementById('quizTitle');
  const progressFill = document.getElementById('progressFill');
  const progressLabel = document.getElementById('progressLabel');
  const questionText = document.getElementById('questionText');
  const optionsBox = document.getElementById('optionsBox');
  const nextBtn = document.getElementById('nextBtn');
  const backBtn = document.getElementById('backBtn');

  const resultEmoji = document.getElementById('resultEmoji');
  const resultTitle = document.getElementById('resultTitle');
  const resultScore = document.getElementById('resultScore');
  const resultMessage = document.getElementById('resultMessage');
  const retryBtn = document.getElementById('retryBtn');
  const homeBtn = document.getElementById('homeBtn');

  const modeToggle = document.getElementById('modeToggle');
  const fcBackBtn = document.getElementById('fcBackBtn');
  const fcTitle = document.getElementById('fcTitle');
  const fcProgressFill = document.getElementById('fcProgressFill');
  const fcProgressLabel = document.getElementById('fcProgressLabel');
  const flipCard = document.getElementById('flipCard');
  const fcFront = document.getElementById('fcFront');
  const fcBack = document.getElementById('fcBack');
  const fcActions = document.getElementById('fcActions');
  const fcKnownBtn = document.getElementById('fcKnownBtn');
  const fcUnknownBtn = document.getElementById('fcUnknownBtn');

  let currentMode = 'quiz'; // 'quiz' | 'flashcards'
  let lastMode = 'quiz';
  let activeCategory = 'Все';
  let activeTopic = null;
  let currentQuestionIndex = 0;
  let currentScore = 0;
  let confirmed = false;
  let selectedIndex = null;

  let fcQuestions = [];
  let fcIndex = 0;
  let fcKnownCount = 0;
  let fcFlipped = false;

  function shuffleArray(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function loadProgress() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function saveProgress(progress) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }

  function getBest(topicId) {
    const progress = loadProgress();
    return progress[topicId];
  }

  function setBest(topicId, score, total) {
    const progress = loadProgress();
    const prev = progress[topicId];
    if (!prev || score > prev.score) {
      progress[topicId] = { score, total };
      saveProgress(progress);
    }
  }

  function renderGlobalStats() {
    const progress = loadProgress();
    const isFc = currentMode === 'flashcards';
    const completed = Object.keys(progress).filter(k => isFc ? k.endsWith('-fc') : !k.endsWith('-fc')).length;
    const label = isFc ? 'Флешкарты' : 'Квиз';
    globalStats.textContent = `${label}: пройдено ${completed} / ${TOPICS.length}`;
  }

  function getCategories() {
    const set = new Set(TOPICS.map(t => t[3]));
    return ['Все', ...Array.from(set)];
  }

  function renderCategoryFilters() {
    categoryFilters.innerHTML = '';
    getCategories().forEach(cat => {
      const btn = document.createElement('button');
      btn.className = 'cat-chip' + (cat === activeCategory ? ' active' : '');
      btn.textContent = cat;
      btn.addEventListener('click', () => {
        activeCategory = cat;
        renderCategoryFilters();
        renderTopicsGrid();
      });
      categoryFilters.appendChild(btn);
    });
  }

  const FAV_TOPICS_KEY = 'favorite-topics';
  function getFavoriteTopics() {
    try { return JSON.parse(localStorage.getItem(FAV_TOPICS_KEY)) || []; } catch (e) { return []; }
  }
  function isFavoriteTopic(id) { return getFavoriteTopics().includes(id); }
  function toggleFavoriteTopic(id) {
    const favs = getFavoriteTopics();
    const i = favs.indexOf(id);
    if (i === -1) favs.push(id); else favs.splice(i, 1);
    localStorage.setItem(FAV_TOPICS_KEY, JSON.stringify(favs));
  }

  function renderTopicsGrid() {
    const query = searchInput.value.trim().toLowerCase();
    const favs = getFavoriteTopics();
    let filtered = TOPICS.filter(t => {
      const [, title, , category] = t;
      const matchesCategory = activeCategory === 'Все' || category === activeCategory;
      const matchesQuery = !query || title.toLowerCase().includes(query) || category.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
    filtered = filtered.slice().sort((a, b) => {
      const fa = favs.includes(a[0]) ? 0 : 1;
      const fb = favs.includes(b[0]) ? 0 : 1;
      return fa - fb;
    });

    topicsGrid.innerHTML = '';
    noResults.hidden = filtered.length > 0;

    filtered.forEach(t => {
      const [id, title, emoji, category, questions] = t;
      const card = document.createElement('div');
      card.className = 'topic-card';
      const best = getBest(currentMode === 'flashcards' ? id + '-fc' : id);
      const fav = isFavoriteTopic(id);
      card.innerHTML = `
        <button class="fav-star ${fav ? 'is-fav' : ''}" type="button" aria-label="Избранное">${fav ? '★' : '☆'}</button>
        <div class="topic-emoji">${emoji}</div>
        <div class="topic-title">${title}</div>
        <div class="topic-meta">
          <span class="topic-category-tag">${category}</span>
          ${best ? `<span class="topic-best">${best.score}/${best.total} ★</span>` : `<span>${questions.length} вопросов</span>`}
        </div>
      `;
      card.querySelector('.fav-star').addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFavoriteTopic(id);
        renderTopicsGrid();
      });
      card.addEventListener('click', () => {
        if (currentMode === 'flashcards') startFlashcards(t);
        else startQuiz(t);
      });
      topicsGrid.appendChild(card);
    });
  }

  function showView(view) {
    [homeView, quizView, flashcardView, resultView].forEach(v => v.hidden = (v !== view));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function startQuiz(topic) {
    activeTopic = topic;
    lastMode = 'quiz';
    currentQuestionIndex = 0;
    currentScore = 0;
    quizTitle.textContent = `${topic[2]} ${topic[1]}`;
    showView(quizView);
    renderQuestion();
  }

  function startFlashcards(topic) {
    activeTopic = topic;
    lastMode = 'flashcards';
    fcQuestions = shuffleArray(topic[4]);
    fcIndex = 0;
    fcKnownCount = 0;
    fcTitle.textContent = `${topic[2]} ${topic[1]}`;
    showView(flashcardView);
    renderFlashcard();
  }

  function renderFlashcard() {
    fcFlipped = false;
    flipCard.classList.remove('flipped');
    fcActions.hidden = true;
    const total = fcQuestions.length;
    const [text, options, correctIdx] = fcQuestions[fcIndex];
    fcFront.textContent = text;
    fcBack.textContent = options[correctIdx];
    fcProgressFill.style.width = `${(fcIndex / total) * 100}%`;
    fcProgressLabel.textContent = `Карточка ${fcIndex + 1} из ${total} · Знаю: ${fcKnownCount}`;
  }

  function flipFlashcard() {
    if (fcFlipped) return;
    fcFlipped = true;
    flipCard.classList.add('flipped');
    fcActions.hidden = false;
  }

  function advanceFlashcard(known) {
    if (known) fcKnownCount++;
    if (fcIndex < fcQuestions.length - 1) {
      fcIndex++;
      renderFlashcard();
    } else {
      finishFlashcards();
    }
  }

  function finishFlashcards() {
    const total = fcQuestions.length;
    setBest(activeTopic[0] + '-fc', fcKnownCount, total);

    const ratio = fcKnownCount / total;
    let emoji, message;
    if (ratio === 1) { emoji = '🧠'; message = 'Ты знаешь эту тему на отлично!'; }
    else if (ratio >= 0.8) { emoji = '⭐'; message = 'Отличная память!'; }
    else if (ratio >= 0.5) { emoji = '👍'; message = 'Неплохо, но стоит повторить ещё раз.'; }
    else { emoji = '📚'; message = 'Эту тему стоит подтянуть — попробуй ещё раз.'; }

    resultEmoji.textContent = emoji;
    resultTitle.textContent = activeTopic[1];
    resultScore.textContent = `${fcKnownCount} из ${total} карточек ты знал`;
    resultMessage.textContent = message;

    showView(resultView);
    renderGlobalStats();
  }

  function renderQuestion() {
    confirmed = false;
    selectedIndex = null;
    const questions = activeTopic[4];
    const total = questions.length;
    const [text, options] = questions[currentQuestionIndex];

    progressFill.style.width = `${(currentQuestionIndex / total) * 100}%`;
    progressLabel.textContent = `Вопрос ${currentQuestionIndex + 1} из ${total} · Счёт: ${currentScore}`;
    questionText.textContent = text;
    nextBtn.hidden = true;

    optionsBox.innerHTML = '';
    options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.textContent = opt;
      btn.addEventListener('click', () => selectOption(idx));
      optionsBox.appendChild(btn);
    });
  }

  function selectOption(idx) {
    if (confirmed) return;
    selectedIndex = idx;
    const buttons = optionsBox.querySelectorAll('.option-btn');
    buttons.forEach((btn, i) => {
      btn.classList.toggle('selected', i === idx);
    });
    nextBtn.hidden = false;
    nextBtn.textContent = 'Ответить';
  }

  function confirmAnswer() {
    if (selectedIndex === null) return;
    confirmed = true;
    const questions = activeTopic[4];
    const correctIdx = questions[currentQuestionIndex][2];
    const buttons = optionsBox.querySelectorAll('.option-btn');
    buttons.forEach((btn, i) => {
      btn.disabled = true;
      btn.classList.remove('selected');
      if (i === correctIdx) btn.classList.add('correct');
      else if (i === selectedIndex) btn.classList.add('wrong');
    });
    if (selectedIndex === correctIdx) currentScore++;

    progressLabel.textContent = `Вопрос ${currentQuestionIndex + 1} из ${questions.length} · Счёт: ${currentScore}`;
    nextBtn.textContent = (currentQuestionIndex === questions.length - 1) ? 'Результаты →' : 'Далее →';
  }

  function handleNextClick() {
    if (!confirmed) {
      confirmAnswer();
      return;
    }
    const questions = activeTopic[4];
    if (currentQuestionIndex < questions.length - 1) {
      currentQuestionIndex++;
      renderQuestion();
    } else {
      finishQuiz();
    }
  }

  function finishQuiz() {
    const questions = activeTopic[4];
    const total = questions.length;
    progressFill.style.width = '100%';
    setBest(activeTopic[0], currentScore, total);

    const ratio = currentScore / total;
    let emoji, message;
    if (ratio === 1) { emoji = '🏆'; message = 'Идеально! Ты настоящий эксперт футбола.'; }
    else if (ratio >= 0.8) { emoji = '⭐'; message = 'Отличный результат!'; }
    else if (ratio >= 0.5) { emoji = '👍'; message = 'Неплохо, но есть куда расти.'; }
    else { emoji = '📚'; message = 'Стоит подтянуть знания по этой теме.'; }

    resultEmoji.textContent = emoji;
    resultTitle.textContent = activeTopic[1];
    resultScore.textContent = `${currentScore} из ${total} правильных ответов`;
    resultMessage.textContent = message;

    showView(resultView);
    renderGlobalStats();
  }

  nextBtn.addEventListener('click', handleNextClick);
  backBtn.addEventListener('click', () => {
    renderGlobalStats();
    renderTopicsGrid();
    showView(homeView);
  });
  fcBackBtn.addEventListener('click', () => {
    renderGlobalStats();
    renderTopicsGrid();
    showView(homeView);
  });
  flipCard.addEventListener('click', flipFlashcard);
  fcKnownBtn.addEventListener('click', () => advanceFlashcard(true));
  fcUnknownBtn.addEventListener('click', () => advanceFlashcard(false));

  retryBtn.addEventListener('click', () => {
    if (lastMode === 'flashcards') startFlashcards(activeTopic);
    else startQuiz(activeTopic);
  });
  homeBtn.addEventListener('click', () => {
    renderGlobalStats();
    renderTopicsGrid();
    showView(homeView);
  });
  searchInput.addEventListener('input', renderTopicsGrid);

  modeToggle.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      currentMode = btn.dataset.mode;
      modeToggle.querySelectorAll('.mode-btn').forEach(b => b.classList.toggle('active', b === btn));
      renderGlobalStats();
      renderTopicsGrid();
    });
  });

  renderGlobalStats();
  renderCategoryFilters();
  renderTopicsGrid();

  const deepLinkTopicId = new URLSearchParams(window.location.search).get('topic');
  if (deepLinkTopicId) {
    const topic = TOPICS.find(t => t[0] === deepLinkTopicId);
    if (topic) startQuiz(topic);
  }
})();
