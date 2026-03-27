/* ═══════════════════════════════════════════════════════════
   DisciplineOS — app.js
   Strict daily routine enforcer with notifications, alarms,
   streak tracking, missed-task logging, and SW integration.
   ═══════════════════════════════════════════════════════════ */

'use strict';

/* ── Default Schedule ───────────────────────────────────────── */
const DEFAULT_SCHEDULE = [
  {
    id: 1, section: '🌅 Early Morning',
    title: 'Wake Up', icon: '🌄',
    startTime: '05:00', endTime: '05:10',
    cat: 'rest',
    description: 'No snoozing. Rise immediately. Drink water. Quick freshen up. Discipline starts the moment you open your eyes.'
  },
  {
    id: 2, section: '🌅 Early Morning',
    title: 'Fajr + Quran', icon: '🕌',
    startTime: '05:10', endTime: '05:40',
    cat: 'prayer',
    description: 'Pray Fajr. Read & reflect on the Qur\'an — not just recitation, understand the meaning.'
  },
  {
    id: 3, section: '🌅 Early Morning',
    title: 'Intensive Workout', icon: '💪',
    startTime: '05:40', endTime: '06:40',
    cat: 'workout',
    description: 'Strength + cardio mix: Push-ups / Pull-ups · Squats / Lunges · Core (planks) · 10–15 min cardio (running/skipping).'
  },
  {
    id: 4, section: '🌅 Early Morning',
    title: 'Cooldown + Shower', icon: '🚿',
    startTime: '06:40', endTime: '07:10',
    cat: 'rest',
    description: 'Cool down, stretch, shower. Transition cleanly into the mental phase of your day.'
  },
  {
    id: 5, section: '🧠 Mental Growth',
    title: 'Deep Learning — Software Engineering', icon: '💻',
    startTime: '07:10', endTime: '08:00',
    cat: 'study',
    description: 'Python / backend · Databases + authentication systems. No distractions. Pure focus. Build the mind.'
  },
  {
    id: 6, section: '🧠 Mental Growth',
    title: 'Language Learning', icon: '🗣️',
    startTime: '08:00', endTime: '08:30',
    cat: 'study',
    description: 'ONE language only. Structured learning. 30 min daily consistency beats random hours every time.'
  },
  {
    id: 7, section: '🧠 Mental Growth',
    title: 'Breakfast + Get Ready', icon: '🍳',
    startTime: '08:30', endTime: '09:00',
    cat: 'meal',
    description: 'Fuel the body. Dress with intention. You\'re preparing for battle, not stumbling into the day.'
  },
  {
    id: 8, section: '💼 Work Hours',
    title: 'Work', icon: '⚙️',
    startTime: '09:00', endTime: '16:00',
    cat: 'work',
    description: 'Stay focused. Avoid unnecessary distractions. Use 5-min breaks wisely — stretch, review notes, reset.'
  },
  {
    id: 9, section: '⚡ Evening Growth',
    title: 'Rest / Power Nap', icon: '😴',
    startTime: '16:00', endTime: '16:30',
    cat: 'rest',
    description: 'Recharge deliberately. This is investment in the evening grind, not laziness.'
  },
  {
    id: 10, section: '⚡ Evening Growth',
    title: 'Asr Prayer + Quran Revision', icon: '📿',
    startTime: '16:30', endTime: '17:00',
    cat: 'prayer',
    description: 'Reconnect spiritually. Short Quran revision. Keep the spiritual rhythm unbroken.'
  },
  {
    id: 11, section: '⚡ Evening Growth',
    title: 'Software Engineering — Build Projects', icon: '🔨',
    startTime: '17:00', endTime: '18:00',
    cat: 'study',
    description: 'BUILD. This is where real skill is forged. Work on your projects — your request-to-buy platform, your portfolio. No theory only, create.'
  },
  {
    id: 12, section: '🌆 Night Discipline',
    title: 'Light Exercise / Walk', icon: '🚶',
    startTime: '18:00', endTime: '18:30',
    cat: 'workout',
    description: 'Keep the body active. Mental clarity comes from movement. Walk or light exercise.'
  },
  {
    id: 13, section: '🌆 Night Discipline',
    title: 'Maghrib Prayer', icon: '🌇',
    startTime: '18:30', endTime: '19:00',
    cat: 'prayer',
    description: 'Maghrib. Do not skip or delay. The pillars of the day hold everything else up.'
  },
  {
    id: 14, section: '🌆 Night Discipline',
    title: 'Study / Language / Reading', icon: '📖',
    startTime: '19:00', endTime: '20:00',
    cat: 'study',
    description: 'Alternate: Day 1 → Language · Day 2 → Tech theory · Day 3 → Problem solving. Keep rotating, keep growing.'
  },
  {
    id: 15, section: '🌙 Night Wind-Down',
    title: 'Dinner', icon: '🍽️',
    startTime: '20:00', endTime: '20:30',
    cat: 'meal',
    description: 'Eat well. Light meal. No screens while eating — be present.'
  },
  {
    id: 16, section: '🌙 Night Wind-Down',
    title: 'Isha Prayer + Quran', icon: '🌙',
    startTime: '20:30', endTime: '21:00',
    cat: 'prayer',
    description: 'Isha prayer. Light Quran recitation and reflection. End the spiritual day consciously.'
  },
  {
    id: 17, section: '🌙 Night Wind-Down',
    title: 'Plan Tomorrow', icon: '📋',
    startTime: '21:00', endTime: '21:30',
    cat: 'plan',
    description: 'Review today: what you did, what to improve. Plan tomorrow in detail. The prepared mind dominates.'
  },
  {
    id: 18, section: '🌙 Night Wind-Down',
    title: 'Sleep', icon: '🛌',
    startTime: '21:30', endTime: '05:00',
    cat: 'sleep',
    description: 'Strict. No phone scrolling. No exceptions. Sleep is the foundation of all discipline.'
  }
];

/* ── State ──────────────────────────────────────────────────── */
let schedule = [];
let completedToday = new Set();
let missedLog = [];
let streakData = {};
let currentTaskId = null;
let notifIntervals = {};
let alarmAudioCtx = null;
let alarmOscillators = [];
let deferredInstallPrompt = null;
let editingTaskId = null;
let activeTab = 'now';
let alarmActive = false;

/* ── Storage Keys ───────────────────────────────────────────── */
const KEY_SCHEDULE   = 'dos_schedule';
const KEY_COMPLETED  = 'dos_completed';
const KEY_MISSED     = 'dos_missed';
const KEY_STREAK     = 'dos_streak';
const KEY_LAST_DATE  = 'dos_last_date';

/* ── Init ───────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', async () => {
  loadData();
  checkDayRollover();
  registerServiceWorker();
  bindEvents();
  requestNotifPermission();
  renderAll();
  startClocks();
  startScheduleChecker();
  checkInstallable();
});

/* ── Data Persistence ───────────────────────────────────────── */
function loadData() {
  try {
    schedule = JSON.parse(localStorage.getItem(KEY_SCHEDULE)) || DEFAULT_SCHEDULE.map(t => ({...t}));
    completedToday = new Set(JSON.parse(localStorage.getItem(KEY_COMPLETED)) || []);
    missedLog = JSON.parse(localStorage.getItem(KEY_MISSED)) || [];
    streakData = JSON.parse(localStorage.getItem(KEY_STREAK)) || {};
  } catch {
    schedule = DEFAULT_SCHEDULE.map(t => ({...t}));
    completedToday = new Set();
    missedLog = [];
    streakData = {};
  }
}

function saveData() {
  localStorage.setItem(KEY_SCHEDULE, JSON.stringify(schedule));
  localStorage.setItem(KEY_COMPLETED, JSON.stringify([...completedToday]));
  localStorage.setItem(KEY_MISSED, JSON.stringify(missedLog));
  localStorage.setItem(KEY_STREAK, JSON.stringify(streakData));
}

function checkDayRollover() {
  const today = todayKey();
  const lastDate = localStorage.getItem(KEY_LAST_DATE);

  if (lastDate && lastDate !== today) {
    // Log missed tasks from yesterday
    const yesterday = lastDate;
    schedule.forEach(task => {
      if (!completedToday.has(task.id) && isTaskInPast(task, new Date(lastDate + 'T23:59:00'))) {
        missedLog.unshift({ date: yesterday, taskId: task.id, title: task.title, icon: task.icon });
      }
    });
    // Keep log to last 60 entries
    if (missedLog.length > 60) missedLog = missedLog.slice(0, 60);

    // Streak calculation
    const prevStreakDate = streakData.lastCompleteDay;
    const yesterdayDate = new Date(lastDate);
    const dayBefore = new Date(today);
    dayBefore.setDate(dayBefore.getDate() - 1);
    const isConsecutive = prevStreakDate === formatDate(yesterdayDate);

    if (completedToday.size >= Math.floor(schedule.length * 0.8)) {
      streakData.lastCompleteDay = lastDate;
      streakData.current = isConsecutive ? (streakData.current || 0) + 1 : 1;
      streakData.best = Math.max(streakData.best || 0, streakData.current);
    } else {
      streakData.current = 0;
    }
    streakData[lastDate] = completedToday.size >= Math.floor(schedule.length * 0.8) ? 'complete' :
                           completedToday.size > 0 ? 'partial' : 'missed';

    // Reset for new day
    completedToday = new Set();
    localStorage.setItem(KEY_COMPLETED, JSON.stringify([]));
  }

  localStorage.setItem(KEY_LAST_DATE, today);
  saveData();
}

function todayKey() {
  return formatDate(new Date());
}

function formatDate(d) {
  return d.toISOString().split('T')[0];
}

/* ── Service Worker ─────────────────────────────────────────── */
async function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    try {
      await navigator.serviceWorker.register('./service-worker.js');
      navigator.serviceWorker.addEventListener('message', e => {
        if (e.data?.type === 'NOTIFICATION_ACTION') {
          if (e.data.action === 'complete') {
            completeTask(e.data.taskId);
          }
        }
      });
    } catch (err) {
      console.warn('SW registration failed:', err);
    }
  }
}

/* ── Notification Permission ────────────────────────────────── */
async function requestNotifPermission() {
  const banner = document.getElementById('perm-banner');
  if (!banner) return;
  if (Notification.permission === 'granted') {
    banner.classList.add('hidden');
  } else if (Notification.permission === 'denied') {
    banner.classList.add('hidden');
  } else {
    banner.classList.remove('hidden');
  }
}

async function askPermission() {
  const perm = await Notification.requestPermission();
  document.getElementById('perm-banner')?.classList.add('hidden');
  if (perm === 'granted') showToast('✅ Notifications enabled — I will keep you accountable.');
  else showToast('⚠️ Notifications denied. The app will still run, but reminders won\'t appear.');
}

/* ── Schedule Checking Engine ───────────────────────────────── */
function startScheduleChecker() {
  checkSchedule();
  setInterval(checkSchedule, 60 * 1000); // every minute
  // Also send to SW for background checking
  setInterval(pingServiceWorker, 60 * 1000);
}

function checkSchedule() {
  const now = new Date();
  const task = getCurrentTask(now);
  const prevTaskId = currentTaskId;
  currentTaskId = task?.id || null;

  if (task) {
    // New task just started
    if (task.id !== prevTaskId && !completedToday.has(task.id)) {
      triggerAlarm(task);
      scheduleAggressiveNotif(task);
    }

    // Log missed tasks that were skipped without completing
    checkForMissedTasks(now);
  }

  updateNowPanel(task, now);
  updateScheduleList();
  updateStreakBar();
}

function pingServiceWorker() {
  if (navigator.serviceWorker?.controller) {
    const now = Date.now();
    navigator.serviceWorker.controller.postMessage({
      type: 'SCHEDULE_CHECK',
      tasks: schedule.map(t => ({ ...t, completed: completedToday.has(t.id) })),
      now
    });
  }
}

function getCurrentTask(now) {
  const h = now.getHours();
  const m = now.getMinutes();
  const nowMins = h * 60 + m;

  // Sort by start time
  const sorted = [...schedule].sort((a, b) => timeToMins(a.startTime) - timeToMins(b.startTime));

  for (let i = 0; i < sorted.length; i++) {
    const task = sorted[i];
    const start = timeToMins(task.startTime);
    const end = timeToMins(task.endTime);

    // Handle overnight (sleep task)
    if (end < start) {
      if (nowMins >= start || nowMins < end) return task;
    } else {
      if (nowMins >= start && nowMins < end) return task;
    }
  }
  return null;
}

function getNextTask(now) {
  const h = now.getHours();
  const m = now.getMinutes();
  const nowMins = h * 60 + m;
  const sorted = [...schedule].sort((a, b) => timeToMins(a.startTime) - timeToMins(b.startTime));

  let next = null;
  let minDiff = Infinity;

  for (const task of sorted) {
    const start = timeToMins(task.startTime);
    let diff = start - nowMins;
    if (diff <= 0) diff += 24 * 60;
    if (diff < minDiff) { minDiff = diff; next = task; }
  }

  return next;
}

function isTaskInPast(task, now) {
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const end = timeToMins(task.endTime);
  return nowMins > end;
}

function checkForMissedTasks(now) {
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const today = todayKey();

  schedule.forEach(task => {
    const end = timeToMins(task.endTime);
    const start = timeToMins(task.startTime);
    // Skip sleep/overnight, skip completed
    if (end < start) return;
    if (completedToday.has(task.id)) return;
    if (nowMins > end && end > 0) {
      // Task ended and not completed — mark as missed if not already logged
      const alreadyLogged = missedLog.some(m => m.date === today && m.taskId === task.id);
      if (!alreadyLogged && start > 0) {
        missedLog.unshift({ date: today, taskId: task.id, title: task.title, icon: task.icon });
        saveData();
      }
    }
  });
}

function timeToMins(time) {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

/* ── Aggressive Notifications ───────────────────────────────── */
function scheduleAggressiveNotif(task) {
  // Clear existing interval for this task
  if (notifIntervals[task.id]) {
    clearInterval(notifIntervals[task.id]);
    delete notifIntervals[task.id];
  }

  if (completedToday.has(task.id)) return;
  if (Notification.permission !== 'granted') return;

  sendNotif(task, 0);

  // Repeat every 3 minutes until complete
  notifIntervals[task.id] = setInterval(() => {
    if (completedToday.has(task.id)) {
      clearInterval(notifIntervals[task.id]);
      delete notifIntervals[task.id];
      return;
    }
    const current = getCurrentTask(new Date());
    if (!current || current.id !== task.id) {
      clearInterval(notifIntervals[task.id]);
      delete notifIntervals[task.id];
      return;
    }
    sendNotif(task, 1);
  }, 3 * 60 * 1000);
}

function sendNotif(task, urgency) {
  if (Notification.permission !== 'granted') return;
  const msgs = [
    `${task.icon} ${task.title} — Time to begin.`,
    `⚠️ ${task.title} — You're still here. Move.`,
    `🔴 REMINDER: ${task.title} — Stop delaying.`,
    `‼️ ${task.title} — Every minute wasted is a minute lost forever.`
  ];
  const msg = msgs[Math.min(urgency, msgs.length - 1)];
  new Notification('DisciplineOS', {
    body: msg,
    icon: './icon.svg',
    vibrate: [400, 100, 400],
    requireInteraction: true,
    tag: `task-${task.id}-r${urgency}`,
    data: { taskId: task.id }
  });
}

/* ── Alarm Sound ────────────────────────────────────────────── */
function triggerAlarm(task) {
  if (completedToday.has(task.id)) return;

  playAlarmSound();
  vibrate();
  showAlarmOverlay(task);
}

function playAlarmSound() {
  try {
    stopAlarmSound();
    alarmAudioCtx = new (window.AudioContext || window.webkitAudioContext)();

    const pattern = [
      { freq: 880, dur: 0.15 }, { freq: 0, dur: 0.05 },
      { freq: 880, dur: 0.15 }, { freq: 0, dur: 0.05 },
      { freq: 1100, dur: 0.3 }, { freq: 0, dur: 0.2 },
    ];

    let startTime = alarmAudioCtx.currentTime;
    const totalDur = pattern.reduce((s, p) => s + p.dur, 0);

    function playPattern() {
      let t = startTime;
      pattern.forEach(p => {
        if (p.freq > 0) {
          const osc = alarmAudioCtx.createOscillator();
          const gain = alarmAudioCtx.createGain();
          osc.connect(gain);
          gain.connect(alarmAudioCtx.destination);
          osc.frequency.value = p.freq;
          osc.type = 'square';
          gain.gain.setValueAtTime(0.3, t);
          gain.gain.exponentialRampToValueAtTime(0.01, t + p.dur);
          osc.start(t);
          osc.stop(t + p.dur);
          alarmOscillators.push(osc);
        }
        t += p.dur;
      });
    }

    playPattern();
    startTime += totalDur + 0.1;

    // Repeat 4 more times
    for (let i = 0; i < 4; i++) {
      let t = startTime;
      pattern.forEach(p => {
        if (p.freq > 0) {
          const osc = alarmAudioCtx.createOscillator();
          const gain = alarmAudioCtx.createGain();
          osc.connect(gain);
          gain.connect(alarmAudioCtx.destination);
          osc.frequency.value = p.freq;
          osc.type = 'square';
          gain.gain.setValueAtTime(0.3, t);
          gain.gain.exponentialRampToValueAtTime(0.01, t + p.dur);
          osc.start(t);
          osc.stop(t + p.dur);
          alarmOscillators.push(osc);
        }
        t += p.dur;
      });
      startTime += totalDur + 0.1;
    }
  } catch (e) {
    console.warn('Audio context failed:', e);
  }
}

function stopAlarmSound() {
  alarmOscillators.forEach(o => { try { o.stop(); } catch {} });
  alarmOscillators = [];
  if (alarmAudioCtx) { try { alarmAudioCtx.close(); } catch {} alarmAudioCtx = null; }
}

function vibrate() {
  if ('vibrate' in navigator) {
    navigator.vibrate([500, 200, 500, 200, 500, 200, 1000]);
  }
}

/* ── Alarm Overlay ──────────────────────────────────────────── */
function showAlarmOverlay(task) {
  alarmActive = true;
  const overlay = document.getElementById('alarm-overlay');
  document.getElementById('alarm-task-title').textContent = `${task.icon} ${task.title}`;
  document.getElementById('alarm-task-time').textContent = `${task.startTime} – ${task.endTime}`;
  overlay.classList.add('active');
}

function dismissAlarm() {
  alarmActive = false;
  stopAlarmSound();
  document.getElementById('alarm-overlay').classList.remove('active');
  if ('vibrate' in navigator) navigator.vibrate(0);

  // Switch to now tab
  switchTab('now');
  renderAll();
}

/* ── Task Completion ────────────────────────────────────────── */
function completeTask(taskId) {
  taskId = Number(taskId);
  completedToday.add(taskId);

  // Clear notification interval
  if (notifIntervals[taskId]) {
    clearInterval(notifIntervals[taskId]);
    delete notifIntervals[taskId];
  }

  stopAlarmSound();
  if (alarmActive) dismissAlarm();

  // Update streak data for today
  const today = todayKey();
  const completedCount = completedToday.size;
  const totalNonSleep = schedule.filter(t => t.cat !== 'sleep').length;

  if (completedCount >= totalNonSleep) {
    streakData[today] = 'complete';
    streakData.current = (streakData.current || 0);
    if (streakData.lastCompleteDay !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yKey = formatDate(yesterday);
      if (streakData.lastCompleteDay === yKey || !streakData.lastCompleteDay) {
        streakData.current = (streakData.current || 0) + 1;
      } else {
        streakData.current = 1;
      }
      streakData.lastCompleteDay = today;
      streakData.best = Math.max(streakData.best || 0, streakData.current);
    }
  } else if (completedCount > 0) {
    streakData[today] = 'partial';
  }

  saveData();
  renderAll();
  showToast(`✅ ${schedule.find(t => t.id === taskId)?.title || 'Task'} completed. Well done.`);
}

/* ── UI Rendering ───────────────────────────────────────────── */
function renderAll() {
  renderNowPanel();
  renderScheduleList();
  renderStats();
  updateStreakBar();
}

function updateNowPanel(task, now) {
  renderNowPanel(task, now);
}

function renderNowPanel(task, now) {
  now = now || new Date();
  task = task || getCurrentTask(now);
  const next = getNextTask(now);

  const el = document.getElementById('now-panel');
  if (!el) return;

  const isCompleted = task && completedToday.has(task.id);

  // Warning banner
  const missedToday = getMissedToday();
  const warnBanner = document.getElementById('warn-banner');
  if (warnBanner) {
    if (missedToday >= 3) {
      warnBanner.classList.add('visible');
      document.getElementById('warn-count').textContent = missedToday;
    } else {
      warnBanner.classList.remove('visible');
    }
  }

  if (!task) {
    el.innerHTML = `
      <div class="now-card">
        <div class="now-label">◆ CURRENT TASK</div>
        <div class="now-task-title">Free Time</div>
        <div class="now-task-time">No scheduled block active</div>
        <div class="now-task-desc">Rest if permitted by your schedule. Stay disciplined.</div>
      </div>`;
  } else {
    const progress = getTaskProgress(task, now);
    const remaining = getTaskRemaining(task, now);

    el.innerHTML = `
      <div class="now-card">
        <div class="now-label">◆ CURRENT TASK</div>
        <div class="now-task-title">${task.icon} ${task.title}</div>
        <div class="now-task-time">${task.startTime} – ${task.endTime}</div>
        <div class="now-task-desc">${task.description}</div>
        <div class="countdown-ring">
          <div>
            <div class="countdown-display ${remaining < 5 ? 'urgent' : ''}" id="countdown-display">${formatRemaining(remaining)}</div>
            <div class="countdown-label">REMAINING</div>
          </div>
        </div>
        <div class="progress-bar-wrap">
          <div class="progress-bar" style="width:${progress}%"></div>
        </div>
        <button class="btn-complete ${isCompleted ? 'done' : ''}" onclick="handleCompleteClick(${task.id})" id="complete-btn">
          ${isCompleted ? '✓ COMPLETED' : '✅ MARK AS COMPLETE'}
        </button>
      </div>`;
  }

  // Next task
  const nextEl = document.getElementById('next-preview');
  if (nextEl && next && next.id !== task?.id) {
    nextEl.innerHTML = `
      <div class="next-card">
        <div class="next-label">NEXT</div>
        <div class="next-info">
          <div class="next-title">${next.icon} ${next.title}</div>
          <div class="next-time">${next.startTime}</div>
        </div>
        <div class="next-arrow">→</div>
      </div>`;
    nextEl.classList.remove('hidden');
  } else if (nextEl) {
    nextEl.classList.add('hidden');
  }
}

function handleCompleteClick(taskId) {
  completeTask(taskId);
}

function getTaskProgress(task, now) {
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const start = timeToMins(task.startTime);
  const end = timeToMins(task.endTime);
  if (end <= start) return 0;
  const pct = ((nowMins - start) / (end - start)) * 100;
  return Math.min(100, Math.max(0, pct));
}

function getTaskRemaining(task, now) {
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const end = timeToMins(task.endTime);
  return Math.max(0, end - nowMins);
}

function formatRemaining(mins) {
  if (mins <= 0) return '00:00';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2,'0')}m`;
  return `${String(m).padStart(2,'0')}:00`;
}

/* ── Schedule List Rendering ────────────────────────────────── */
function renderScheduleList() {
  const el = document.getElementById('schedule-list');
  if (!el) return;

  const now = new Date();
  const currentTask = getCurrentTask(now);
  const nowMins = now.getHours() * 60 + now.getMinutes();

  // Group by section
  const sections = {};
  schedule.forEach(task => {
    if (!sections[task.section]) sections[task.section] = [];
    sections[task.section].push(task);
  });

  let html = '';
  for (const [section, tasks] of Object.entries(sections)) {
    html += `<div class="section-divider">${section}</div>`;
    tasks.forEach(task => {
      const isCurrent = currentTask?.id === task.id;
      const isCompleted = completedToday.has(task.id);
      const end = timeToMins(task.endTime);
      const start = timeToMins(task.startTime);
      const isMissed = !isCompleted && !isCurrent && nowMins > end && end > start && end > 0;

      html += `
        <div class="task-item ${isCurrent ? 'current' : ''} ${isCompleted ? 'completed' : ''} ${isMissed ? 'missed' : ''}"
             data-cat="${task.cat}" data-id="${task.id}" onclick="toggleTaskExpand(${task.id})">
          <div class="task-icon">${task.icon}</div>
          <div class="task-content">
            <div class="task-title">${task.title}</div>
            <div class="task-time">${task.startTime} – ${task.endTime}</div>
            <div class="task-desc">${task.description}</div>
          </div>
          <div class="task-status">
            <div class="status-dot"></div>
            <button class="task-edit-btn" onclick="event.stopPropagation(); openEditModal(${task.id})">EDIT</button>
            ${isCompleted ? '' : isCurrent ? `<button class="task-edit-btn" style="border-color:#27ae60;color:#27ae60" onclick="event.stopPropagation();completeTask(${task.id})">DONE</button>` : ''}
          </div>
        </div>`;
    });
  }

  el.innerHTML = html;
}

function toggleTaskExpand(id) {
  const el = document.querySelector(`.task-item[data-id="${id}"]`);
  if (el) el.classList.toggle('expanded');
}

/* ── Stats Panel ────────────────────────────────────────────── */
function renderStats() {
  // Stats numbers
  const streak = streakData.current || 0;
  const best = streakData.best || 0;
  const todayDone = completedToday.size;
  const missedToday = getMissedToday();

  setEl('stat-streak', streak);
  setEl('stat-best', best);
  setEl('stat-today', todayDone);
  setEl('stat-missed-today', missedToday);

  // Color code
  document.getElementById('stat-missed-today')?.classList.toggle('danger', missedToday > 2);
  document.getElementById('stat-today')?.classList.toggle('good', todayDone >= schedule.length * 0.8);

  // Missed log
  renderMissedLog();

  // Streak calendar
  renderStreakCalendar();
}

function getMissedToday() {
  const today = todayKey();
  return missedLog.filter(m => m.date === today).length;
}

function renderMissedLog() {
  const el = document.getElementById('missed-log-list');
  if (!el) return;

  if (missedLog.length === 0) {
    el.innerHTML = '<div class="empty-state">No missed tasks recorded. Keep it that way.</div>';
    return;
  }

  el.innerHTML = missedLog.slice(0, 20).map(m => `
    <li class="missed-item">
      <span class="missed-item-date">${m.date}</span>
      <span class="missed-item-name">${m.icon} ${m.title}</span>
      <span class="missed-badge">MISSED</span>
    </li>`).join('');
}

function renderStreakCalendar() {
  const el = document.getElementById('streak-calendar');
  if (!el) return;

  const days = [];
  const today = new Date();
  for (let i = 27; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    days.push(d);
  }

  el.innerHTML = days.map(d => {
    const key = formatDate(d);
    const status = streakData[key] || '';
    const isToday = key === todayKey();
    const dayNum = d.getDate();
    return `<div class="day-cell ${status} ${isToday ? 'today' : ''}" title="${key}: ${status || 'no data'}">${dayNum}</div>`;
  }).join('');
}

/* ── Streak Bar ─────────────────────────────────────────────── */
function updateStreakBar() {
  setEl('streak-current', streakData.current || 0);
  setEl('streak-best', streakData.best || 0);
  const missedToday = getMissedToday();
  setEl('missed-today-bar', missedToday);
  document.getElementById('missed-today-bar')?.closest?.('div')?.classList?.toggle('hidden', missedToday === 0);
}

/* ── Clocks ─────────────────────────────────────────────────── */
function startClocks() {
  updateClock();
  setInterval(updateClock, 1000);
}

function updateClock() {
  const now = new Date();
  const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const day = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  setEl('live-time', `${time} · ${day}`);

  // Update countdown in real-time
  const task = getCurrentTask(now);
  if (task) {
    const remaining = getTaskRemaining(task, now);
    const display = document.getElementById('countdown-display');
    if (display) {
      display.textContent = formatRemaining(remaining);
      display.classList.toggle('urgent', remaining < 5);
    }
    const bar = document.querySelector('.progress-bar');
    if (bar) bar.style.width = `${getTaskProgress(task, now)}%`;
  }
}

/* ── Edit Modal ─────────────────────────────────────────────── */
function openEditModal(id) {
  editingTaskId = id;
  const task = schedule.find(t => t.id === id);
  if (!task) return;

  document.getElementById('edit-title').value = task.title;
  document.getElementById('edit-icon').value = task.icon;
  document.getElementById('edit-start').value = task.startTime;
  document.getElementById('edit-end').value = task.endTime;
  document.getElementById('edit-desc').value = task.description;
  document.getElementById('edit-cat').value = task.cat;

  document.getElementById('edit-modal').classList.add('open');
}

function closeEditModal() {
  editingTaskId = null;
  document.getElementById('edit-modal').classList.remove('open');
}

function saveEditModal() {
  if (!editingTaskId) return;
  const idx = schedule.findIndex(t => t.id === editingTaskId);
  if (idx === -1) return;

  schedule[idx] = {
    ...schedule[idx],
    title: document.getElementById('edit-title').value.trim() || schedule[idx].title,
    icon: document.getElementById('edit-icon').value.trim() || schedule[idx].icon,
    startTime: document.getElementById('edit-start').value,
    endTime: document.getElementById('edit-end').value,
    description: document.getElementById('edit-desc').value.trim(),
    cat: document.getElementById('edit-cat').value
  };

  saveData();
  closeEditModal();
  renderAll();
  showToast('✏️ Task updated.');
}

function deleteTask() {
  if (!editingTaskId) return;
  if (!confirm('Remove this task from your schedule?')) return;
  schedule = schedule.filter(t => t.id !== editingTaskId);
  saveData();
  closeEditModal();
  renderAll();
  showToast('🗑 Task removed.');
}

function addNewTask() {
  const newId = Math.max(...schedule.map(t => t.id), 0) + 1;
  const newTask = {
    id: newId,
    section: '📋 Custom',
    title: 'New Task',
    icon: '⭐',
    startTime: '12:00',
    endTime: '13:00',
    cat: 'plan',
    description: 'Describe this task.'
  };
  schedule.push(newTask);
  saveData();
  renderAll();
  openEditModal(newId);
}

function resetToDefault() {
  if (!confirm('Reset schedule to default? All custom tasks will be lost.')) return;
  schedule = DEFAULT_SCHEDULE.map(t => ({...t}));
  saveData();
  renderAll();
  showToast('🔄 Schedule reset to default.');
}

/* ── Tab Navigation ─────────────────────────────────────────── */
function switchTab(tab) {
  activeTab = tab;
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
  document.getElementById(`panel-${tab}`)?.classList.add('active');
  document.querySelector(`.nav-tab[data-tab="${tab}"]`)?.classList.add('active');
  if (tab === 'stats') renderStats();
}

/* ── Event Binding ──────────────────────────────────────────── */
function bindEvents() {
  // Nav tabs
  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Install banner
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredInstallPrompt = e;
    document.getElementById('install-banner')?.classList.add('visible');
  });

  // Modal close on overlay click
  document.getElementById('edit-modal')?.addEventListener('click', e => {
    if (e.target === document.getElementById('edit-modal')) closeEditModal();
  });

  // Keyboard
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeEditModal();
  });
}

function installApp() {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  deferredInstallPrompt.userChoice.then(() => {
    deferredInstallPrompt = null;
    document.getElementById('install-banner')?.classList.remove('visible');
  });
}

function checkInstallable() {
  if (window.matchMedia('(display-mode: standalone)').matches) {
    document.getElementById('install-banner')?.classList.remove('visible');
  }
}

/* ── Toast ──────────────────────────────────────────────────── */
function showToast(msg) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.style.cssText = `
      position:fixed; bottom:80px; left:50%; transform:translateX(-50%);
      background:var(--bg-elevated); border:1px solid var(--gold-dim);
      color:var(--text-primary); padding:10px 20px; border-radius:2px;
      font-family:'JetBrains Mono',monospace; font-size:12px;
      z-index:300; max-width:340px; text-align:center;
      animation: fadeInUp 0.3s ease; box-shadow: 0 4px 20px rgba(0,0,0,0.5);
    `;
    const style = document.createElement('style');
    style.textContent = `@keyframes fadeInUp { from{opacity:0;transform:translate(-50%,10px)} to{opacity:1;transform:translate(-50%,0)} }`;
    document.head.appendChild(style);
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.style.display = 'block';
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { toast.style.display = 'none'; }, 3500);
}

/* ── Utility ────────────────────────────────────────────────── */
function setEl(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

// Expose globals for inline handlers
window.handleCompleteClick = handleCompleteClick;
window.completeTask = completeTask;
window.toggleTaskExpand = toggleTaskExpand;
window.openEditModal = openEditModal;
window.closeEditModal = closeEditModal;
window.saveEditModal = saveEditModal;
window.deleteTask = deleteTask;
window.addNewTask = addNewTask;
window.resetToDefault = resetToDefault;
window.dismissAlarm = dismissAlarm;
window.installApp = installApp;
window.askPermission = askPermission;
window.switchTab = switchTab;