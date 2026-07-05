/* ============================================================
   SOLO LEVELING — 30 DAYS CHALLENGE  |  app.js
   ============================================================ */

// ─── SOLO LEVELING REAL SOUND ENGINE ─────────────────────────
// Uses the REAL Solo Leveling system notification MP3 (sl-system.mp3).
// Every event plays this exact same sound — only volume/repeat differ.
const AudioEngine = (() => {
  let audioCtx = null;
  let soundBuffer = null;   // decoded PCM buffer of sl-system.mp3
  let loadPromise  = null;  // singleton fetch promise

  function getCtx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  // Load & decode the MP3 once; cache the AudioBuffer
  function loadSound() {
    if (loadPromise) return loadPromise;
    loadPromise = fetch('sl-system.mp3')
      .then(r => r.arrayBuffer())
      .then(buf => getCtx().decodeAudioData(buf))
      .then(decoded => { soundBuffer = decoded; return decoded; })
      .catch(e => console.warn('SL sound load failed:', e));
    return loadPromise;
  }

  // Play the real sound once at a given volume, optional delay, and optional duration slice
  function playOnce(volume = 1.0, delaySeconds = 0, duration = null) {
    const ac = getCtx();
    if (!soundBuffer) return;
    const src  = ac.createBufferSource();
    const gain = ac.createGain();
    src.buffer = soundBuffer;
    
    // Set up volume and source connection
    gain.gain.setValueAtTime(volume, ac.currentTime + delaySeconds);
    src.connect(gain);
    gain.connect(ac.destination);
    
    if (duration !== null) {
      // Smooth fade-out in the last 80ms of the specified duration to avoid click pops
      const stopTime = ac.currentTime + delaySeconds + duration;
      gain.gain.setValueAtTime(volume, stopTime - 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, stopTime);
      src.start(ac.currentTime + delaySeconds, 0, duration);
      src.stop(stopTime + 0.1);
    } else {
      src.start(ac.currentTime + delaySeconds);
    }
  }

  // Ensure sound is loaded before playing; then call fn
  function withSound(fn) {
    if (soundBuffer) { fn(); return; }
    loadSound().then(() => { if (soundBuffer) fn(); });
  }

  /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     ⚔ BOOT — "A new system has appeared"
     Plays the real SL sound once completely
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
  function playBoot() {
    withSound(() => {
      playOnce(1.00, 0); // Full notification sound
    });
  }

  /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     ✅ CHECK — "Quest objective updated"
     Plays the beginning (first part) of the sound
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
  function playCheck() {
    withSound(() => {
      playOnce(1.00, 0, 0.45); // First 0.45s of the chime (the bright ding)
    });
  }

  /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     ❌ UNCHECK — "Quest objective revoked"
     Plays a shorter and slightly quieter slice
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
  function playUncheck() {
    withSound(() => {
      playOnce(0.50, 0, 0.25); // Faster/softer slice
    });
  }

  /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     🏆 LEVEL UP — "You have leveled up"
     Plays 2× full sound with a slight offset
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
  function playLevelUp() {
    withSound(() => {
      playOnce(1.00, 0);      // First full chime
      playOnce(0.85, 0.65);   // Echoing second chime
    });
  }

  // Pre-load on engine init (user gesture not required for loading — only for playing)
  loadSound();

  return { playCheck, playUncheck, playLevelUp, playBoot, loadSound };
})();


// ─── DEFAULT TASK CONFIGURATION ──────────────────────────────
const DEFAULT_CATEGORIES = [
  {
    id: 'morning',
    icon: '☼',
    title: 'MORNING ROUTINE',
    colorClass: 'cat-morning',
    tasks: [
      'Wake up at 7.00 am',
      'Drink a glass of water',
      '15 minute workout',
      'Scripting / Journaling',
    ]
  },
  {
    id: 'digital',
    icon: '⚙',
    title: 'DIGITAL DISCIPLINE',
    colorClass: 'cat-digital',
    tasks: [
      'No scrolling first hour after wake up',
      'No unnecessary scrolling',
      'Screen time under 3 hours',
    ]
  },
  {
    id: 'health',
    icon: '❈',
    title: 'HEALTH',
    colorClass: 'cat-health',
    tasks: [
      'No sugar',
      'Skin + hair care',
      'No junk food',
      'Drink 2L of water',
    ]
  },
  {
    id: 'night',
    icon: '☾',
    title: 'NIGHT ROUTINE',
    colorClass: 'cat-night',
    tasks: [
      'Gratitude Journalling',
      '10 min Yoga before bed',
      'Sleep before 11.00 pm',
    ]
  },
  {
    id: 'future',
    icon: '▲',
    title: 'FUTURE BUILDING',
    colorClass: 'cat-future',
    tasks: [
      '30 min English speaking practice',
      'Study 2 hours',
      'Read 10 pages',
    ]
  },
];

const QUOTES = [
  "I alone level up.",
  "Arise. The hunt begins.",
  "Every day is a new quest.",
  "Push past your limits.",
  "The weak perish. The strong survive.",
  "Your only competition is yesterday's self.",
  "Small steps today — Big changes tomorrow.",
  "Discipline is your superpower.",
  "Don't stop when you're tired. Stop when you're done.",
  "Fear is a choice. Courage is a habit.",
  "Rise every time you fall.",
  "The system rewards those who persist.",
  "Level up your mind, body, and soul.",
  "You are the main character of your story.",
  "Hard days build strong hunters.",
];

// ─── STATE ────────────────────────────────────────────────────
const STORAGE_KEY = 'solo_challenge_v2';

let state = loadState();
let soundEnabled = true;
let currentDay = state.currentDay || 1;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const iconMap = {
        'morning': '☼',
        'digital': '⚙',
        'health': '❈',
        'night': '☾',
        'future': '▲'
      };
      if (parsed.categories) {
        parsed.categories.forEach(cat => {
          if (iconMap[cat.id]) {
            cat.icon = iconMap[cat.id];
          }
        });
      }
      return parsed;
    }
  } catch (e) {}
  return buildDefaultState();
}

function buildDefaultState() {
  const today = new Date();
  const checks = {};
  // Build 30 days of empty check data
  for (let d = 1; d <= 30; d++) {
    checks[d] = {};
    DEFAULT_CATEGORIES.forEach(cat => {
      checks[d][cat.id] = new Array(cat.tasks.length).fill(false);
    });
  }
  return {
    startDate: today.toISOString(),
    currentDay: 1,
    categories: JSON.parse(JSON.stringify(DEFAULT_CATEGORIES)),
    checks,
  };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// ─── HELPERS ─────────────────────────────────────────────────
function dayChecks(day) {
  if (!state.checks[day]) {
    state.checks[day] = {};
    state.categories.forEach(cat => {
      if (!state.checks[day][cat.id]) {
        state.checks[day][cat.id] = new Array(cat.tasks.length).fill(false);
      }
    });
  }
  return state.checks[day];
}

function ensureDayChecks(day) {
  const checks = state.checks[day] || {};
  state.categories.forEach(cat => {
    if (!checks[cat.id]) {
      checks[cat.id] = new Array(cat.tasks.length).fill(false);
    } else if (checks[cat.id].length !== cat.tasks.length) {
      // Resize array to match current task count
      const old = checks[cat.id];
      checks[cat.id] = cat.tasks.map((_, i) => old[i] || false);
    }
  });
  state.checks[day] = checks;
  return checks;
}

function totalTasksForDay(day) {
  let total = 0;
  state.categories.forEach(cat => total += cat.tasks.length);
  return total;
}

function doneTasksForDay(day) {
  const checks = ensureDayChecks(day);
  let done = 0;
  state.categories.forEach(cat => {
    (checks[cat.id] || []).forEach(v => { if (v) done++; });
  });
  return done;
}

function getDayStatus(day) {
  const total = totalTasksForDay(day);
  if (total === 0) return 'empty';
  const done = doneTasksForDay(day);
  if (done === 0) return 'empty';
  if (done === total) return 'completed';
  return 'partial';
}

// ─── SOUND ───────────────────────────────────────────────────
function playSound(type) {
  if (!soundEnabled) return;
  try {
    if (type === 'snd-check')   AudioEngine.playCheck();
    if (type === 'snd-uncheck') AudioEngine.playUncheck();
    if (type === 'snd-levelup') AudioEngine.playLevelUp();
    if (type === 'snd-boot')    AudioEngine.playBoot();
  } catch (e) {}
}

// ─── RENDER ──────────────────────────────────────────────────
function renderDayPills() {
  const container = document.getElementById('day-pills');
  container.innerHTML = '';
  for (let d = 1; d <= 30; d++) {
    const pill = document.createElement('button');
    pill.className = 'day-pill';
    pill.textContent = d;
    pill.title = `Day ${d}`;
    const status = getDayStatus(d);
    if (d === currentDay) pill.classList.add('active');
    else if (status === 'completed') pill.classList.add('completed');
    else if (status === 'partial') pill.classList.add('partial');
    pill.addEventListener('click', () => {
      currentDay = d;
      state.currentDay = d;
      saveState();
      renderAll();
      pill.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    });
    container.appendChild(pill);
  }
  // Scroll active pill into view
  const active = container.querySelector('.active');
  if (active) setTimeout(() => active.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' }), 100);
}

function renderHeader() {
  document.getElementById('current-day').textContent = currentDay;

  // Date: startDate + (currentDay - 1) days
  const start = new Date(state.startDate);
  const dayDate = new Date(start);
  dayDate.setDate(start.getDate() + (currentDay - 1));
  const opts = { day: 'numeric', month: 'long', year: 'numeric' };
  document.getElementById('date-display').textContent = dayDate.toLocaleDateString('en-GB', opts).toUpperCase();

  // XP bar
  const total = totalTasksForDay(currentDay);
  const done  = doneTasksForDay(currentDay);
  const pct   = total > 0 ? (done / total) * 100 : 0;
  document.getElementById('xp-fill').style.width = pct + '%';
  document.getElementById('xp-count').textContent = done;
  document.getElementById('xp-max').textContent   = total;
}

function renderQuote() {
  const q = QUOTES[(currentDay - 1) % QUOTES.length];
  document.getElementById('quote-text').textContent = q;
}

function renderTasks() {
  const grid = document.getElementById('task-grid');
  grid.innerHTML = '';
  const checks = ensureDayChecks(currentDay);

  let globalIndex = 1;

  state.categories.forEach(cat => {
    const catChecks = checks[cat.id] || [];

    // Calculate category progress
    const catTotal = cat.tasks.length;
    const catDone  = catChecks.filter(Boolean).length;
    const catPct   = catTotal > 0 ? (catDone / catTotal) * 100 : 0;

    // Card
    const card = document.createElement('div');
    card.className = `cat-card ${cat.colorClass}`;

    // Progress bar at top
    card.innerHTML = `
      <div class="cat-progress-bar">
        <div class="cat-progress-fill" style="width:${catPct}%"></div>
      </div>
      <div class="cat-header">
        <span class="cat-icon">${cat.icon}</span>
        <span class="cat-title">${cat.title}</span>
        <span class="cat-progress">${catDone}/${catTotal}</span>
      </div>
      <div class="task-list" id="list-${cat.id}"></div>
    `;

    grid.appendChild(card);

    const list = card.querySelector(`#list-${cat.id}`);

    cat.tasks.forEach((taskText, ti) => {
      const isDone = catChecks[ti] === true;
      const item = document.createElement('div');
      item.className = `task-item${isDone ? ' done' : ''}`;
      item.dataset.cat = cat.id;
      item.dataset.ti  = ti;
      item.innerHTML = `
        <div class="task-check"></div>
        <span class="task-num">${globalIndex}.</span>
        <span class="task-text">${taskText}</span>
        <span class="task-xp-badge">+${10 + ti * 5} XP</span>
      `;

      item.addEventListener('click', (e) => {
        toggleTask(cat.id, ti, item, card);
        createRipple(e, item);
      });

      list.appendChild(item);
      globalIndex++;
    });
  });
}

function renderAll() {
  renderHeader();
  renderDayPills();
  renderQuote();
  renderTasks();
}

// ─── TOGGLE TASK ─────────────────────────────────────────────
let prevDoneCount = 0;

function toggleTask(catId, ti, itemEl, cardEl) {
  const checks = ensureDayChecks(currentDay);
  const wasAllDone = doneTasksForDay(currentDay) === totalTasksForDay(currentDay);

  checks[catId][ti] = !checks[catId][ti];
  const nowDone = checks[catId][ti];

  if (nowDone) {
    itemEl.classList.add('done');
    playSound('snd-check');
  } else {
    itemEl.classList.remove('done');
    playSound('snd-uncheck');
  }

  // Update XP bar
  renderHeader();
  renderDayPills();

  // Update card progress bar
  const catChecks = checks[catId];
  const catDone   = catChecks.filter(Boolean).length;
  const catTotal  = catChecks.length;
  const catPct    = catTotal > 0 ? (catDone / catTotal) * 100 : 0;
  const bar = cardEl.querySelector('.cat-progress-fill');
  if (bar) bar.style.width = catPct + '%';
  const prog = cardEl.querySelector('.cat-progress');
  if (prog) prog.textContent = `${catDone}/${catTotal}`;

  saveState();

  // Check if ALL tasks now done (level up!)
  const totalNow = totalTasksForDay(currentDay);
  const doneNow  = doneTasksForDay(currentDay);
  if (!wasAllDone && doneNow === totalNow) {
    setTimeout(() => showLevelUp(), 400);
  }
}

function createRipple(e, el) {
  const rect   = el.getBoundingClientRect();
  const ripple = document.createElement('span');
  ripple.className = 'ripple';
  const size = Math.max(rect.width, rect.height);
  ripple.style.cssText = `
    width:${size}px; height:${size}px;
    left:${e.clientX - rect.left - size/2}px;
    top:${e.clientY - rect.top  - size/2}px;
  `;
  el.appendChild(ripple);
  setTimeout(() => ripple.remove(), 650);
}

// ─── LEVEL UP ────────────────────────────────────────────────
function showLevelUp() {
  const popup = document.getElementById('levelup-popup');
  const sub   = document.getElementById('levelup-sub');
  sub.textContent = `Day ${currentDay} complete! All quests cleared!`;
  popup.classList.remove('hidden');
  playSound('snd-levelup');
  
  setTimeout(() => {
    popup.classList.add('hidden');
    
    // Auto-advance to next day
    if (currentDay < 30) {
      currentDay++;
      state.currentDay = currentDay;
      saveState();
      renderAll();
      
      // Play sound when transitioning to the next day
      setTimeout(() => {
        playSound('snd-boot');
      }, 300);
      
      // Scroll active day pill into view
      setTimeout(() => {
        const container = document.getElementById('day-pills');
        if (container) {
          const active = container.querySelector('.active');
          if (active) active.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
      }, 100);
    }
  }, 2600);
}

// ─── EDIT MODAL ───────────────────────────────────────────────
function openEditModal() {
  const body = document.getElementById('modal-body');
  body.innerHTML = '';

  state.categories.forEach((cat, ci) => {
    const section = document.createElement('div');
    section.className = 'modal-section';
    section.innerHTML = `
      <div class="modal-section-title">${cat.icon} ${cat.title}</div>
    `;

    const taskContainer = document.createElement('div');
    taskContainer.id = `edit-tasks-${cat.id}`;

    cat.tasks.forEach((t, ti) => {
      taskContainer.appendChild(buildTaskRow(cat.id, ci, ti, t));
    });

    const addBtn = document.createElement('button');
    addBtn.className = 'add-task-btn';
    addBtn.textContent = '+ ADD TASK';
    addBtn.addEventListener('click', () => {
      const newTi = taskContainer.querySelectorAll('.modal-task-row').length;
      taskContainer.insertBefore(buildTaskRow(cat.id, ci, newTi, ''), addBtn);
    });

    section.appendChild(taskContainer);
    section.appendChild(addBtn);
    body.appendChild(section);
  });

  document.getElementById('edit-modal').classList.remove('hidden');
}

function buildTaskRow(catId, ci, ti, value) {
  const row = document.createElement('div');
  row.className = 'modal-task-row';
  row.dataset.cat = catId;
  row.dataset.ci  = ci;
  row.dataset.ti  = ti;

  const inp = document.createElement('input');
  inp.type = 'text';
  inp.value = value;
  inp.placeholder = 'Enter task name…';

  const del = document.createElement('button');
  del.className = 'del-task-btn';
  del.textContent = '✕';
  del.title = 'Remove task';
  del.addEventListener('click', () => row.remove());

  row.appendChild(inp);
  row.appendChild(del);
  return row;
}

function saveEditModal() {
  state.categories.forEach((cat) => {
    const container = document.getElementById(`edit-tasks-${cat.id}`);
    if (!container) return;
    const rows = container.querySelectorAll('.modal-task-row');
    const newTasks = [];
    rows.forEach(row => {
      const val = row.querySelector('input').value.trim();
      if (val) newTasks.push(val);
    });
    cat.tasks = newTasks;
  });

  // Re-sync all day checks
  for (let d = 1; d <= 30; d++) {
    ensureDayChecks(d);
  }

  saveState();
  document.getElementById('edit-modal').classList.add('hidden');
  renderAll();
}

// ─── PARTICLES ───────────────────────────────────────────────
function spawnParticles() {
  const bg = document.getElementById('particles-bg');
  const colors = ['#00d4ff', '#7b2fff', '#00e5ff', '#9d4edd', '#0088cc'];
  for (let i = 0; i < 30; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 4 + 1;
    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      left: ${Math.random() * 100}%;
      animation-duration: ${8 + Math.random() * 15}s;
      animation-delay: ${Math.random() * 10}s;
      box-shadow: 0 0 ${size * 3}px currentColor;
    `;
    bg.appendChild(p);
  }
}

// ─── BOOT SEQUENCE ────────────────────────────────────────────
function boot() {
  spawnParticles();

  const overlay = document.getElementById('boot-overlay');
  const app     = document.getElementById('app');
  const fill    = document.querySelector('.boot-fill');
  
  if (fill) {
    fill.style.animation = 'none';
    fill.style.width = '0%';
  }
  
  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.random() * 12 + 5;
    if (progress > 90) progress = 90;
    if (fill) fill.style.width = `${progress}%`;
  }, 120);

  AudioEngine.loadSound().then(() => {
    clearInterval(interval);
    if (fill) fill.style.width = '100%';
    
    setTimeout(() => {
      playSound('snd-boot');
      overlay.classList.add('fade-out');
      setTimeout(() => {
        overlay.style.display = 'none';
        app.classList.remove('hidden');
        renderAll();
      }, 800);
    }, 450);
  });
}

// ─── EVENT LISTENERS ─────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Sound toggle
  const soundBtn = document.getElementById('sound-btn');
  soundBtn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundBtn.textContent = soundEnabled ? '🔊' : '🔇';
  });

  // Day navigation
  document.getElementById('prev-day').addEventListener('click', () => {
    if (currentDay > 1) {
      currentDay--;
      state.currentDay = currentDay;
      saveState();
      renderAll();
    }
  });

  document.getElementById('next-day').addEventListener('click', () => {
    if (currentDay < 30) {
      currentDay++;
      state.currentDay = currentDay;
      saveState();
      renderAll();
    }
  });

  // Edit modal
  document.getElementById('open-edit').addEventListener('click', openEditModal);
  document.getElementById('modal-close').addEventListener('click', () => {
    document.getElementById('edit-modal').classList.add('hidden');
  });
  document.getElementById('btn-cancel').addEventListener('click', () => {
    document.getElementById('edit-modal').classList.add('hidden');
  });
  document.getElementById('btn-save').addEventListener('click', saveEditModal);

  // Close modal on overlay click
  document.getElementById('edit-modal').addEventListener('click', (e) => {
    if (e.target === document.getElementById('edit-modal')) {
      document.getElementById('edit-modal').classList.add('hidden');
    }
  });

  // Reset day
  document.getElementById('reset-day').addEventListener('click', () => {
    if (confirm(`Reset all tasks for Day ${currentDay}?`)) {
      state.categories.forEach(cat => {
        ensureDayChecks(currentDay);
        state.checks[currentDay][cat.id] = new Array(cat.tasks.length).fill(false);
      });
      saveState();
      renderAll();
    }
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft'  && currentDay > 1)  { currentDay--; state.currentDay = currentDay; saveState(); renderAll(); }
    if (e.key === 'ArrowRight' && currentDay < 30) { currentDay++; state.currentDay = currentDay; saveState(); renderAll(); }
  });

  boot();
});
