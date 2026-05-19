// ============================================================
// app.js — JavaScript Battle
// Lógica completa del juego
// ============================================================

// ── Estado global ────────────────────────────────────────
const state = {
  teams: [],            // [{ name, color, score }]
  usedCells: new Set(), // 'catIndex-qIndex'
  currentQuestion: null,// { cat, catIndex, q, qIndex, effectivePoints }
  timer: {
    interval: null,
    seconds: 0,
    total: 0,
  },
  lastTeamWhoAttempted: null, // índice de equipo que intentó responder
};

// ── Elementos del DOM ────────────────────────────────────
const $ = id => document.getElementById(id);

const screens = {
  setup:    $('screen-setup'),
  board:    $('screen-board'),
  question: $('screen-question'),
  end:      $('screen-end'),
};

// ── Helpers de pantalla ──────────────────────────────────
function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
}

// ── PANTALLA SETUP ───────────────────────────────────────
function initSetup() {
  const list = $('teams-list');
  list.innerHTML = '';

  // Crear 4 equipos por defecto
  DEFAULT_TEAM_NAMES.forEach((name, i) => addTeamRow(name, TEAM_COLORS[i]));

  $('btn-add-team').onclick = () => {
    const i = list.children.length;
    if (i >= TEAM_COLORS.length) return;
    addTeamRow(`Equipo ${i + 1}`, TEAM_COLORS[i]);
  };

  $('btn-start').onclick = startGame;
}

function addTeamRow(name, color) {
  const list = $('teams-list');
  const row = document.createElement('div');
  row.className = 'team-row';
  row.innerHTML = `
    <div class="team-color-dot" style="background:${color}"></div>
    <input class="team-name-input" type="text" value="${name}" maxlength="20" />
    <button class="btn-remove-team" title="Eliminar equipo">✕</button>
  `;
  row.querySelector('.btn-remove-team').onclick = () => {
    if ($('teams-list').children.length > 2) row.remove();
  };
  list.appendChild(row);
}

function startGame() {
  const rows = $('teams-list').querySelectorAll('.team-row');
  state.teams = Array.from(rows).map((row, i) => ({
    name: row.querySelector('input').value.trim() || `Equipo ${i + 1}`,
    color: TEAM_COLORS[i],
    score: 0,
  }));
  state.usedCells.clear();
  state.lastTeamWhoAttempted = null;
  buildBoard();
  renderScoreboard();
  showScreen('board');
}

// ── PANTALLA BOARD ───────────────────────────────────────
function buildBoard() {
  const board = $('board');
  const cols = CATEGORIES.length + 1; // +1 para la columna de puntos
  board.style.gridTemplateColumns = `repeat(${CATEGORIES.length}, 1fr)`;

  board.innerHTML = '';

  // Fila de encabezados
  CATEGORIES.forEach(cat => {
    const cell = document.createElement('div');
    cell.className = 'cell-header';
    cell.textContent = cat.name;
    board.appendChild(cell);
  });

  // Filas de preguntas
  const maxQ = Math.max(...CATEGORIES.map(c => c.questions.length));
  for (let qi = 0; qi < maxQ; qi++) {
    CATEGORIES.forEach((cat, ci) => {
      const q = cat.questions[qi];
      const cell = document.createElement('div');
      const key = `${ci}-${qi}`;

      if (!q) {
        cell.className = 'cell-question used';
        board.appendChild(cell);
        return;
      }

      cell.className = 'cell-question' + (state.usedCells.has(key) ? ' used' : '');
      cell.innerHTML = `
        <span class="cell-pts">${q.points}</span>
        ${q.special !== 'normal' ? `<span class="cell-special-badge">${specialLabel(q.special)}</span>` : ''}
      `;

      if (!state.usedCells.has(key)) {
        cell.onclick = () => openQuestion(ci, qi);
      }

      board.appendChild(cell);
    });
  }
}

function specialLabel(type) {
  const labels = {
    robo:          '🔀 Robo',
    doble_o_nada:  '✌ 2x o −2x',
    muerte_subita: '⚡ Muerte súbita',
    explica:       '🗣 Explica',
  };
  return labels[type] || type;
}

function renderScoreboard() {
  const sb = $('scoreboard');
  sb.innerHTML = '';
  state.teams.forEach(t => {
    const chip = document.createElement('div');
    chip.className = 'score-chip';
    chip.innerHTML = `
      <div class="score-dot" style="background:${t.color}"></div>
      <span>${t.name}</span>
      <span class="score-pts">${t.score}</span>
    `;
    sb.appendChild(chip);
  });
}

$('btn-reset').onclick = () => {
  if (confirm('¿Reiniciar el juego desde cero?')) {
    showScreen('setup');
    initSetup();
  }
};

// ── PANTALLA PREGUNTA ────────────────────────────────────
function openQuestion(catIndex, qIndex) {
  const cat = CATEGORIES[catIndex];
  const q = cat.questions[qIndex];

  state.currentQuestion = { cat, catIndex, q, qIndex, effectivePoints: q.points };
  state.lastTeamWhoAttempted = null;

  // Meta
  $('q-category').textContent = cat.name;
  $('q-points').textContent = `${q.points} pts`;

  const specialEl = $('q-special');
  if (q.special !== 'normal') {
    specialEl.textContent = specialLabel(q.special);
    specialEl.classList.remove('hidden');
  } else {
    specialEl.classList.add('hidden');
  }

  // Pregunta
  $('q-text').textContent = q.question;

  const codeBlock = $('q-code');
  if (q.code) {
    $('q-code-content').textContent = q.code;
    codeBlock.classList.remove('hidden');
  } else {
    codeBlock.classList.add('hidden');
  }

  // Ocultar respuesta y asignación
  $('answer-block').classList.add('hidden');
  $('score-assign').classList.add('hidden');
  $('btn-reveal').classList.remove('hidden');

  // Timer — tiempo según puntos
  const seconds = timerSeconds(q.points);
  resetTimer(seconds);

  // Botones de puntaje
  buildScoreButtons();

  showScreen('question');

  // Mostrar modal de regla especial
  if (q.special !== 'normal') {
    showSpecialModal(q.special);
  }
}

function timerSeconds(points) {
  if (points <= 100) return 10;
  if (points <= 200) return 15;
  if (points <= 300) return 20;
  return 30;
}

// ── Timer ────────────────────────────────────────────────
const CIRCUMFERENCE = 2 * Math.PI * 44; // r=44

function resetTimer(seconds) {
  clearInterval(state.timer.interval);
  state.timer.seconds = seconds;
  state.timer.total   = seconds;
  updateTimerUI(seconds, seconds);
  $('timer-circle').classList.remove('warning', 'danger');
  $('btn-timer-start').textContent = '▶ Iniciar';
  $('btn-timer-start').onclick = startTimer;
}

function updateTimerUI(remaining, total) {
  $('timer-display').textContent = remaining > 0 ? remaining : '⏰';
  const progress = remaining / total;
  const offset = CIRCUMFERENCE * (1 - progress);
  $('timer-circle').style.strokeDashoffset = offset;

  const circle = $('timer-circle');
  circle.classList.remove('warning', 'danger');
  if (progress <= 0.25) circle.classList.add('danger');
  else if (progress <= 0.5) circle.classList.add('warning');
}

function startTimer() {
  $('btn-timer-start').textContent = '⏸ Pausar';
  $('btn-timer-start').onclick = pauseTimer;

  state.timer.interval = setInterval(() => {
    state.timer.seconds--;
    updateTimerUI(state.timer.seconds, state.timer.total);

    if (state.timer.seconds <= 0) {
      clearInterval(state.timer.interval);
      $('btn-timer-start').textContent = '↺ Reiniciar';
      $('btn-timer-start').onclick = () => resetTimer(state.timer.total);
      playBuzz();
    }
  }, 1000);
}

function pauseTimer() {
  clearInterval(state.timer.interval);
  $('btn-timer-start').textContent = '▶ Reanudar';
  $('btn-timer-start').onclick = startTimer;
}

// Beep simple con Web Audio API
function playBuzz() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 440;
    gain.gain.setValueAtTime(.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .6);
    osc.start();
    osc.stop(ctx.currentTime + .6);
  } catch (_) { /* Web Audio no disponible */ }
}

// ── Revelar respuesta ────────────────────────────────────
$('btn-reveal').onclick = () => {
  const { q } = state.currentQuestion;

  $('q-answer').textContent = q.answer;
  $('q-explanation').textContent = q.explanation;

  const answerCode = $('q-answer-code');
  if (q.answer.includes('\n')) {
    $('q-answer-code-content').textContent = q.answer;
    $('q-answer').textContent = '';
    answerCode.classList.remove('hidden');
  } else {
    answerCode.classList.add('hidden');
  }

  $('answer-block').classList.remove('hidden');
  $('score-assign').classList.remove('hidden');
  $('btn-reveal').classList.add('hidden');

  clearInterval(state.timer.interval);
};

// ── Asignar puntos ───────────────────────────────────────
function buildScoreButtons() {
  const container = $('score-buttons');
  container.innerHTML = '';

  state.teams.forEach((team, i) => {
    const btn = document.createElement('button');
    btn.className = 'btn-score-team';
    btn.style.background = team.color;
    btn.innerHTML = `<span>${team.name}</span><span>+${state.currentQuestion.q.points}</span>`;
    btn.onclick = () => awardPoints(i, 1);
    container.appendChild(btn);
  });
}

function awardPoints(teamIndex, multiplier) {
  const { q, catIndex, qIndex } = state.currentQuestion;
  const pts = Math.round(q.points * multiplier);

  state.teams[teamIndex].score += pts;
  markUsed(catIndex, qIndex);
  renderScoreboard();
  buildBoard();

  showScreen('board');
  clearInterval(state.timer.interval);

  // Verificar si el tablero está completo
  checkGameEnd();
}

$('btn-nobody').onclick = () => {
  // Si había alguien que intentó, penalizar con media casilla
  if (state.lastTeamWhoAttempted !== null) {
    const { q } = state.currentQuestion;
    state.teams[state.lastTeamWhoAttempted].score -= Math.round(q.points / 2);
  }
  const { catIndex, qIndex } = state.currentQuestion;
  markUsed(catIndex, qIndex);
  renderScoreboard();
  buildBoard();
  showScreen('board');
  clearInterval(state.timer.interval);
  checkGameEnd();
};

function markUsed(catIndex, qIndex) {
  state.usedCells.add(`${catIndex}-${qIndex}`);
}

function checkGameEnd() {
  const totalQuestions = CATEGORIES.reduce((sum, c) => sum + c.questions.length, 0);
  if (state.usedCells.size >= totalQuestions) {
    showEndScreen();
  }
}

// ── Volver al tablero ────────────────────────────────────
$('btn-back').onclick = () => {
  clearInterval(state.timer.interval);
  showScreen('board');
};

// ── MODAL especial ───────────────────────────────────────
function showSpecialModal(type) {
  const info = {
    robo: {
      icon: '🔀',
      title: '¡Casilla de Robo!',
      desc: 'Si el equipo que elige falla, los demás equipos pueden intentar robar los puntos.',
    },
    doble_o_nada: {
      icon: '✌',
      title: '¡Doble o Nada!',
      desc: 'Si aciertan, ganan el DOBLE de puntos. Si fallan, pierden el DOBLE.',
    },
    muerte_subita: {
      icon: '⚡',
      title: '¡Muerte Súbita!',
      desc: 'Todos los equipos pueden responder al mismo tiempo. El primero en levantar la mano se lleva los puntos.',
    },
    explica: {
      icon: '🗣',
      title: '¡Explica o no vale!',
      desc: 'Responder correctamente no es suficiente. El equipo debe EXPLICAR por qué para recibir los puntos.',
    },
  };

  const data = info[type];
  if (!data) return;

  $('modal-icon').textContent = data.icon;
  $('modal-title').textContent = data.title;
  $('modal-desc').textContent = data.desc;
  $('modal-special').classList.remove('hidden');
  $('overlay').classList.remove('hidden');
}

$('modal-ok').onclick = closeModal;
$('overlay').onclick = closeModal;

function closeModal() {
  $('modal-special').classList.add('hidden');
  $('overlay').classList.add('hidden');
}

// ── PANTALLA FINAL ───────────────────────────────────────
function showEndScreen() {
  const sorted = [...state.teams].sort((a, b) => b.score - a.score);
  const podium = $('podium');
  podium.innerHTML = '';

  const medals = ['🥇', '🥈', '🥉'];
  const heights = [160, 120, 90];

  // Reordenar para efecto visual: 2do, 1ro, 3ro
  const order = sorted.length >= 3
    ? [sorted[1], sorted[0], sorted[2]]
    : sorted;

  const displayOrder = sorted.length >= 3
    ? [1, 0, 2]
    : sorted.map((_, i) => i);

  order.forEach((team, visualIndex) => {
    const originalIndex = displayOrder[visualIndex];
    const item = document.createElement('div');
    item.className = 'podium-item';
    item.innerHTML = `
      <div class="podium-place">${medals[originalIndex] || ''}</div>
      <div class="podium-name">${team.name}</div>
      <div class="podium-score">${team.score} pts</div>
      <div class="podium-bar" style="background:${team.color};height:${heights[originalIndex] || 60}px"></div>
    `;
    podium.appendChild(item);
  });

  showScreen('end');
}

$('btn-play-again').onclick = () => {
  state.usedCells.clear();
  showScreen('setup');
  initSetup();
};

// ── Inicializar ───────────────────────────────────────────
initSetup();
showScreen('setup');
