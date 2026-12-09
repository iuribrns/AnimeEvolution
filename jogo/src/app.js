import { arenas } from '../../assets/cenarios/arenas.js';
import { fighters, portrait } from '../../assets/personagens/elenco.js';
import { advanceBattle, createBattle } from './battle.js';
import { createEffects } from './effects.js';
import { icon } from './icons.js';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const fighterById = (id) => fighters.find((fighter) => fighter.id === id);
const arenaById = (id) => arenas.find((arena) => arena.id === id);
const formatTime = (seconds) => {
  const value = Math.floor(seconds);
  return [Math.floor(value / 60), value % 60].map((part) => String(part).padStart(2, '0')).join(':');
};
const iconSpan = (name) => `<span data-icon="${name}">${icon(name)}</span>`;

for (const element of $$('[data-icon]')) element.innerHTML = icon(element.dataset.icon);

const storageKey = 'anime-evolution-history-v1';
const stage = $('#stage');
const play = $('#play');
const reset = $('#reset');
const log = $('#log');
const result = $('#result');
const callout = $('#callout');
const announcement = $('#announcement');
const arenaSelect = $('#arena-select');
const sidePanels = [$('#side-0'), $('#side-1')];
const tokens = [$('#token-0'), $('#token-1')];
const effects = createEffects($('#effects'));
const positions = [[0.27, 0.51], [0.73, 0.51]];
const selected = [fighters[0], fighters[1]];
let chosenArena = arenas[0];
let activeSlot = 0;
let speed = 1;
let paused = false;
let muted = true;
let audio;
let battle = null;
let calloutTimer;
let previousFrame = 0;
let frame = 0;
let previousSeconds = -1;
let history = loadHistory();

function loadHistory() {
  try {
    const entries = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    if (!Array.isArray(entries)) return [];
    return entries.filter((entry) => entry &&
      Array.isArray(entry.ids) && entry.ids.length === 2 && entry.ids.every(fighterById) &&
      [null, 0, 1].includes(entry.winner) && arenaById(entry.arena) &&
      Number.isFinite(entry.duration) && entry.duration >= 0 &&
      typeof entry.date === 'number' && Number.isFinite(new Date(entry.date).getTime())
    ).slice(0, 20);
  } catch {
    return [];
  }
}

function saveResult() {
  history = [{
    ids: selected.map(({ id }) => id),
    winner: battle.winner, arena: chosenArena.id, duration: battle.time, date: Date.now(),
  }, ...history].slice(0, 20);
  try {
    localStorage.setItem(storageKey, JSON.stringify(history));
  } catch {
    // The current session still retains its results if browser storage is unavailable.
  }
  renderHistory();
}

function announce(message) {
  announcement.textContent = message;
}

function appendLog(message, type = '') {
  const item = document.createElement('li');
  const time = document.createElement('time');
  time.textContent = formatTime(battle?.time ?? 0);
  item.append(time, document.createTextNode(message));
  item.className = type;
  log.prepend(item);
  if (log.childElementCount > 30) log.lastElementChild.remove();
}

function renderSides() {
  selected.forEach((fighter, index) => {
    const panel = sidePanels[index];
    const token = tokens[index];
    panel.style.setProperty('--aura', fighter.color);
    panel.innerHTML = `
      <div class="side-top"><span>${iconSpan('crosshair')} LUTADOR ${index + 1}</span>
        <span class="element">${iconSpan(fighter.icon)} ${fighter.element}</span>
      </div>
      <div class="side-art" data-level="0">
        <img src="${portrait(fighter)}" alt="">
        <div class="side-name"><h2>${fighter.name}</h2><p>${fighter.title}</p></div>
      </div>
      <div class="side-details">
        <div class="stat">
          <div class="meter-line"><span>VIDA</span><span class="hp">100 / 100</span></div>
          <div class="meter" role="meter" aria-label="Vida de ${fighter.name}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"><span></span></div>
        </div>
        <div class="stat">
          <div class="meter-line"><span>EVOLUÇÃO</span><span class="charge">0%</span></div>
          <div class="meter energy" role="meter" aria-label="Evolução de ${fighter.name}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span></span></div>
        </div>
        <div class="form"><span class="form-icon" data-icon="bolt">${icon('bolt')}</span>
          <div><small>FORMA ATUAL</small><strong class="form-name">${fighter.forms[0]}</strong></div>
        </div>
      </div>`;
    token.style.setProperty('--aura', fighter.color);
    token.dataset.level = '0';
    token.classList.remove('hit', 'fallen');
    token.innerHTML = `<div class="ring"><img src="${portrait(fighter)}" alt=""></div><strong>${fighter.name}<span class="token-hp">100</span></strong>`;
  });
}

function renderRoster() {
  $('#roster').innerHTML = fighters.map((fighter) => {
    const assigned = selected.indexOf(fighter);
    return `<button class="roster-card" type="button" data-fighter="${fighter.id}" data-slot-color="${activeSlot}" data-other="${assigned === 1 - activeSlot}" aria-label="${fighter.name}, ${fighter.role}" aria-pressed="${assigned === activeSlot}" style="--fighter:${fighter.color}">
      <img src="${portrait(fighter)}" alt="">
      ${assigned >= 0 ? `<span class="card-tag p${assigned + 1}" aria-hidden="true">L${assigned + 1}</span>` : ''}
      <span class="card-label"><span><strong>${fighter.name}</strong><br><small>${fighter.role}</small></span>${iconSpan(fighter.icon)}</span>
    </button>`;
  }).join('');
}

function renderCatalog() {
  $('#catalog').innerHTML = fighters.map((fighter) => `
    <article class="catalog-card" style="--fighter:${fighter.color}">
      <div class="catalog-art">
        <img src="${portrait(fighter)}" alt="" loading="lazy">
        <div class="catalog-title"><h2>${fighter.name}</h2><span>${fighter.title} · ${fighter.element}</span></div>
      </div>
      <div class="catalog-body">
        <p>${fighter.bio}</p>
        ${[['Ataque', fighter.power], ['Velocidade', fighter.speed], ['Defesa', fighter.guard]].map(([label, value]) => `
          <div><div class="meter-line"><span>${label}</span><span>${value}</span></div><div class="meter"><span style="width:${value}%"></span></div></div>
        `).join('')}
        <p>Especial <strong>${fighter.special.name}</strong></p>
        <ol>${fighter.forms.map((form) => `<li>${form}</li>`).join('')}</ol>
        <div class="catalog-buttons">
          <button type="button" data-choose="${fighter.id}" data-side="0">Usar como lutador 1</button>
          <button type="button" data-choose="${fighter.id}" data-side="1">Usar como lutador 2</button>
        </div>
      </div>
    </article>
  `).join('');
}

function renderHistory() {
  $('#history').innerHTML = history.length ? history.map(({ ids, winner, arena, duration, date }) => {
    const names = ids.map((id) => fighterById(id).name);
    const stamp = new Date(date);
    return `<article class="history-row">
      <div><h2>${names.join(' vs. ')}</h2><p>${arenaById(arena).name} · ${formatTime(duration)}</p></div>
      <div><strong>${winner === null ? 'Empate' : `${names[winner]} venceu`}</strong><br>
      <time datetime="${stamp.toISOString()}">${stamp.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</time></div>
    </article>`;
  }).join('') : '<div class="empty"><p>O resultado do seu primeiro duelo aparece aqui.</p><a href="#arena">Ir para a arena</a></div>';
}

function setSlot(index) {
  activeSlot = index;
  for (const button of $$('[data-slot]')) button.setAttribute('aria-pressed', Number(button.dataset.slot) === index);
  renderRoster();
  syncControls();
}

function choose(fighter, index) {
  if (!fighter || battle?.status === 'running') return;
  const other = 1 - index;
  if (selected[other] === fighter) selected[other] = selected[index];
  selected[index] = fighter;
  resetBattle();
  announce(`${fighter.name} no lado ${index + 1}.`);
}

function setPosition(index, x, y) {
  positions[index] = [x, y];
  tokens[index].style.setProperty('--x', `${x * 100}%`);
  tokens[index].style.setProperty('--y', `${y * 100}%`);
}

function syncControls() {
  const inProgress = battle?.status === 'running';
  const finished = battle?.status === 'finished';
  const [label, symbol] = finished ? ['LUTAR NOVAMENTE', 'rotate'] : inProgress
    ? paused ? ['CONTINUAR', 'play'] : ['PAUSAR', 'pause']
    : ['INICIAR BATALHA', 'play'];
  play.innerHTML = `${iconSpan(symbol)}<span>${label}</span>`;
  reset.disabled = !battle;
  arenaSelect.disabled = Boolean(inProgress);
  for (const button of $$('[data-slot], [data-fighter], [data-choose]')) button.disabled = Boolean(inProgress);
  const [status, style] = finished ? ['ENCERRADO', 'finished'] : inProgress
    ? paused ? ['PAUSADO', 'paused'] : ['EM BATALHA', 'running']
    : ['PREPARAÇÃO', ''];
  $('#status').className = style;
  $('#status span').textContent = status;
  stage.classList.toggle('active', Boolean(inProgress));
  stage.classList.toggle('ended', Boolean(finished));
}

function clearStage() {
  clearTimeout(calloutTimer);
  cancelAnimationFrame(frame);
  effects.clear();
  effects.render();
  callout.textContent = '';
  result.hidden = true;
  paused = false;
  previousFrame = 0;
  previousSeconds = -1;
  $('#clock').textContent = '00:00';
  setPosition(0, 0.27, 0.51);
  setPosition(1, 0.73, 0.51);
  renderSides();
  renderRoster();
  log.replaceChildren();
}

function resetBattle() {
  battle = null;
  clearStage();
  syncControls();
  appendLog('A arena está pronta. Inicie a batalha para começar o duelo.');
}

function showCallout(message, color) {
  clearTimeout(calloutTimer);
  callout.textContent = message;
  callout.style.setProperty('--flash', color);
  callout.classList.remove('pop');
  void callout.offsetWidth;
  callout.classList.add('pop');
  calloutTimer = setTimeout(() => { callout.textContent = ''; }, 760);
}

function sound(kind) {
  if (muted || !audio || audio.state !== 'running') return;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  const t = audio.currentTime;
  const uplifting = kind === 'evolve' || kind === 'finish';
  const duration = uplifting ? 0.36 : 0.13;
  oscillator.type = uplifting ? 'sine' : 'triangle';
  oscillator.frequency.setValueAtTime(uplifting ? 310 : kind === 'special' ? 290 : 150, t);
  oscillator.frequency.exponentialRampToValueAtTime(uplifting ? 680 : 60, t + duration);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.075, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(t);
  oscillator.stop(t + duration);
}

function syncFighters() {
  battle.combatants.forEach(({ fighter, hp, level, energy }, index) => {
    const panel = sidePanels[index];
    const token = tokens[index];
    const charge = Math.floor(energy);
    const aura = fighter.colors[level];
    panel.style.setProperty('--aura', aura);
    const art = panel.querySelector('.side-art');
    if (Number(art.dataset.level) !== level) {
      art.dataset.level = level;
      const image = portrait(fighter, level);
      art.querySelector('img').src = image;
      token.querySelector('img').src = image;
    }
    panel.querySelector('.form-name').textContent = fighter.forms[level];
    panel.querySelector('.hp').textContent = `${hp} / 100`;
    panel.querySelector('.charge').textContent = `${charge}%`;
    const [health, evolution] = panel.querySelectorAll('.meter');
    health.setAttribute('aria-valuenow', hp);
    evolution.setAttribute('aria-valuenow', charge);
    health.firstElementChild.style.width = `${hp}%`;
    evolution.firstElementChild.style.width = `${charge}%`;
    token.style.setProperty('--aura', aura);
    token.dataset.level = level;
    token.querySelector('.token-hp').textContent = hp;
    token.classList.toggle('fallen', hp === 0);
  });
}

function animateStrike(index, special, dodged) {
  const other = 1 - index;
  const turn = battle.combatants[index].attacks;
  const lane = [0.42, 0.58, 0.48, 0.62, 0.37][turn % 5];
  const lunge = special ? 0.18 : [0.30, 0.39, 0.31, 0.43, 0.33][turn % 5];
  const retreat = dodged ? 0.14 : 0.24;
  setPosition(index, index ? 1 - lunge : lunge, lane);
  setPosition(other, other ? 1 - retreat : retreat, 1 - lane);
  if (!dodged) {
    const token = tokens[other];
    token.classList.remove('hit');
    void token.offsetWidth;
    token.classList.add('hit');
  }
}

function finishBattle() {
  const winner = battle.winner === null ? null : battle.combatants[battle.winner];
  const label = winner ? `${winner.fighter.name} venceu` : 'Empate';
  const [left, right] = battle.combatants;
  const score = `${left.fighter.name} ${left.hp} PV · ${right.hp} PV ${right.fighter.name}`;
  result.style.setProperty('--winner', winner?.fighter.colors[winner.level] ?? '#e2f1f0');
  const specials = left.specials + right.specials;
  const defenses = left.defended + right.defended;
  result.innerHTML = `<span class="heading-icon">${icon('trophy')}</span><h2>${label}</h2><p>${score}</p>
    <p>${formatTime(battle.time)} · ${specials} especiais · ${defenses} defesas e esquivas</p>`;
  result.hidden = false;
  appendLog(`${label}. ${score}.`, 'evolution');
  announce(`${label}. ${score}.`);
  saveResult();
  syncControls();
  sound('finish');
}

function handleEvent(event) {
  if (event.type === 'finish') {
    finishBattle();
    return;
  }
  const { index } = event;
  const source = battle.combatants[index];
  const target = battle.combatants[1 - index];
  const { fighter, level } = source;
  const color = fighter.colors[event.level ?? level];
  const p = positions[index];
  const q = positions[1 - index];

  if (event.type === 'evolve') {
    const form = fighter.forms[event.level];
    effects.add('evolve', p, p, color);
    showCallout(form, color);
    appendLog(`${fighter.name} evoluiu para ${form}.`, 'evolution');
    announce(`${fighter.name} evoluiu para ${form}.`);
    sound('evolve');
  } else if (event.type === 'clash') {
    const center = [0.5, 0.48];
    setPosition(0, .22, .51);
    setPosition(1, .78, .51);
    effects.add('clash', positions[0], center, battle.combatants[0].fighter.colors[battle.combatants[0].level]);
    effects.add('clash', positions[1], center, battle.combatants[1].fighter.colors[battle.combatants[1].level], `−${event.damage}`);
    showCallout('CHOQUE DE ENERGIA', color);
    appendLog(`${fighter.name} venceu o choque de energia e causou ${event.damage} de dano.`);
    sound('special');
  } else {
    const { damage, special, deflect, dodge, critical } = event;
    const label = dodge ? 'ESQUIVA' : deflect ? `DEFESA · −${damage}` : critical ? `CRÍTICO · −${damage}` : `−${damage}`;
    animateStrike(index, special, dodge);
    effects.add(special ? 'special' : 'hit', positions[index], positions[1 - index], color, label, fighter.special.style);
    if (special) showCallout(fighter.special.name, color);
    if (dodge) appendLog(`${target.fighter.name} esquivou do golpe de ${fighter.name}.`);
    else if (deflect) appendLog(`${target.fighter.name} bloqueou o golpe e recebeu ${damage} de dano.`);
    else appendLog(`${fighter.name} usou ${special ? fighter.special.name : critical ? 'um golpe crítico' : 'um ataque rápido'} e causou ${damage} de dano.`);
    sound(special ? 'special' : 'hit');
  }
}

function tick(now) {
  const delta = previousFrame ? Math.min((now - previousFrame) / 1000, 0.12) : 0;
  previousFrame = now;
  if (!paused && battle?.status === 'running') {
    const events = advanceBattle(battle, delta * speed);
    if (events.length) syncFighters();
    for (const event of events) handleEvent(event);
    const seconds = Math.floor(battle.time);
    if (seconds !== previousSeconds) {
      $('#clock').textContent = formatTime(battle.time);
      previousSeconds = seconds;
    }
  }
  effects.render();
  if (battle?.status === 'running') frame = requestAnimationFrame(tick);
  else {
    effects.clear();
    effects.render();
  }
}

function startBattle() {
  clearStage();
  battle = createBattle(...selected);
  for (const fighter of selected) {
    const awakened = new Image();
    awakened.src = portrait(fighter, 2);
  }
  syncControls();
  showCallout('LUTEM!', '#e2fff1');
  appendLog(`${selected[0].name} enfrenta ${selected[1].name}.`, 'evolution');
  announce('Batalha iniciada.');
  frame = requestAnimationFrame(tick);
}

function showView() {
  const request = location.hash.slice(1);
  const view = ['arena', 'elenco', 'historico'].includes(request) ? request : 'arena';
  for (const link of $$('[data-view]')) {
    const isCurrent = link.dataset.view === view;
    if (isCurrent) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
    $(`#view-${link.dataset.view}`).hidden = !isCurrent;
  }
  document.title = `Anime Evolution | ${view === 'historico' ? 'Histórico' : view === 'elenco' ? 'Elenco' : 'Arena'}`;
}

for (const arena of arenas) arenaSelect.add(new Option(arena.name, arena.id));
arenaSelect.addEventListener('change', () => {
  chosenArena = arenaById(arenaSelect.value) ?? arenas[0];
  stage.classList.remove(...arenas.map(({ id }) => id));
  stage.classList.add(chosenArena.id);
  $('#location-name').textContent = chosenArena.name;
  for (const symbol of $$('.location-icon, .stage-location [data-icon]')) {
    symbol.innerHTML = icon(chosenArena.icon);
  }
  resetBattle();
});

for (const button of $$('[data-slot]')) button.addEventListener('click', () => setSlot(Number(button.dataset.slot)));
for (const button of $$('[data-speed]')) button.addEventListener('click', () => {
  speed = Number(button.dataset.speed);
  for (const option of $$('[data-speed]')) option.setAttribute('aria-pressed', option === button);
});
$('#roster').addEventListener('click', (event) => {
  const button = event.target.closest('button[data-fighter]');
  if (!button) return;
  choose(fighterById(button.dataset.fighter), activeSlot);
  $('#roster').querySelector(`[data-fighter="${button.dataset.fighter}"]`).focus({ preventScroll: true });
});
$('#catalog').addEventListener('click', (event) => {
  const button = event.target.closest('button[data-choose]');
  if (!button) return;
  const index = Number(button.dataset.side);
  choose(fighterById(button.dataset.choose), index);
  setSlot(index);
  location.hash = 'arena';
  showView();
  play.focus({ preventScroll: true });
});
play.addEventListener('click', () => {
  if (battle?.status !== 'running') {
    startBattle();
    return;
  }
  paused = !paused;
  announce(paused ? 'Batalha pausada.' : 'Batalha retomada.');
  syncControls();
});
reset.addEventListener('click', () => {
  resetBattle();
  play.focus({ preventScroll: true });
});
$('#sound').addEventListener('click', async (event) => {
  const button = event.currentTarget;
  muted = !muted;
  if (!muted && window.AudioContext) {
    audio ??= new AudioContext();
    try {
      await audio.resume();
      sound('evolve');
    } catch {
      muted = true;
    }
  } else {
    muted = true;
  }
  button.setAttribute('aria-pressed', String(!muted));
  button.setAttribute('aria-label', muted ? 'Ativar som' : 'Silenciar');
  button.title = button.getAttribute('aria-label');
  button.innerHTML = icon(muted ? 'muted' : 'volume');
});
$('#help').addEventListener('click', () => $('#help-dialog').showModal());
window.addEventListener('hashchange', showView);
document.addEventListener('visibilitychange', () => { previousFrame = 0; });

renderCatalog();
renderHistory();
resetBattle();
showView();
