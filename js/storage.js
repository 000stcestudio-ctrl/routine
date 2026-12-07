(() => {
  'use strict';

  const STORAGE_KEY = 'olympus_gym_rutina_v1';

  const DEFAULT_STATE = {
    version: 1,
    activeUserKey: null,
    users: {},
    telegram: {
      botToken: '',
      chatId: '',
      autoSendOnSave: false,
      includeBackupTag: true
    }
  };

  function normalizeUserKey(name) {
    return String(name || '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, '-');
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_STATE),
        ...parsed,
        telegram: {
          ...DEFAULT_STATE.telegram,
          ...(parsed.telegram || {})
        },
        users: parsed.users || {}
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function getActiveUser(state) {
    if (!state.activeUserKey || !state.users[state.activeUserKey]) {
      return null;
    }
    return state.users[state.activeUserKey];
  }

  function listUsers(state) {
    return Object.entries(state.users).map(([key, profile]) => ({
      key,
      displayName: profile.displayName,
      unit: profile.unit || 'kg',
      updatedAt: profile.updatedAt || profile.createdAt
    }));
  }

  function selectOrCreateUser(state, rawName, preferredUnit) {
    const cleanName = String(rawName || '').trim().replace(/\s+/g, ' ');
    if (!cleanName) return null;
    const key = normalizeUserKey(cleanName);
    if (!key) return null;

    if (!state.users[key]) {
      state.users[key] = {
        key,
        displayName: cleanName,
        unit: preferredUnit === 'lb' ? 'lb' : 'kg',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        logs: {},
        restNotes: {}
      };
    } else {
      state.users[key].displayName = cleanName;
      if (preferredUnit) {
        state.users[key].unit = preferredUnit === 'lb' ? 'lb' : 'kg';
      }
      state.users[key].updatedAt = new Date().toISOString();
    }

    state.activeUserKey = key;
    saveState(state);
    return state.users[key];
  }

  function switchUser(state, key) {
    if (!state.users[key]) return null;
    state.activeUserKey = key;
    saveState(state);
    return state.users[key];
  }

  function setUserUnit(state, unit) {
    const user = getActiveUser(state);
    if (!user) return;
    user.unit = unit === 'lb' ? 'lb' : 'kg';
    user.updatedAt = new Date().toISOString();
    saveState(state);
  }

  function deleteUser(state, key) {
    if (!state.users[key]) return;
    delete state.users[key];
    if (state.activeUserKey === key) {
      const remainingKeys = Object.keys(state.users);
      state.activeUserKey = remainingKeys.length ? remainingKeys[0] : null;
    }
    saveState(state);
  }

  function getExerciseLogs(user, dayId, exerciseId) {
    if (!user || !user.logs) return [];
    const dayLogs = user.logs[dayId];
    if (!dayLogs || !Array.isArray(dayLogs[exerciseId])) return [];
    return dayLogs[exerciseId];
  }

  function getLatestExerciseEntry(user, dayId, exerciseId) {
    const entries = getExerciseLogs(user, dayId, exerciseId);
    return entries.length ? entries[entries.length - 1] : null;
  }

  function computeTopWeight(entryOrSets) {
    if (Array.isArray(entryOrSets)) {
      return entryOrSets.reduce((max, s) => {
        const w = Number(s.weight);
        return Number.isFinite(w) && w > max ? w : max;
      }, 0);
    }
    const w = Number(entryOrSets);
    return Number.isFinite(w) && w > 0 ? w : 0;
  }

  function getExercisePR(user, canonicalKey, routineDays) {
    if (!user || !user.logs) return null;
    let best = null;
    for (const day of routineDays) {
      const dayLogs = user.logs[day.id];
      if (!dayLogs) continue;
      for (const ex of day.exercises) {
        if (ex.canonicalKey !== canonicalKey) continue;
        const entries = dayLogs[ex.id] || [];
        for (const entry of entries) {
          const top = Number(entry.topWeight ?? entry.weight ?? computeTopWeight(entry.sets));
          if (top > 0 && (!best || top > best.weight)) {
            best = {
              weight: top,
              unit: entry.unit || user.unit || 'kg',
              date: entry.date
            };
          }
        }
      }
    }
    return best;
  }

  function recordExerciseLog(state, dayId, exercise, logData, notes, routineDays) {
    const user = getActiveUser(state);
    if (!user) throw new Error('No hay usuario activo.');

    const rawWeight = Array.isArray(logData) ? logData[0]?.weight : logData?.weight;
    const rawReps = Array.isArray(logData) ? logData[0]?.reps : logData?.reps;

    const weight = rawWeight === '' || rawWeight === null || rawWeight === undefined ? null : Number(rawWeight);
    const reps = rawReps === '' || rawReps === null || rawReps === undefined ? null : Number(rawReps);

    const hasWeight = weight !== null && !Number.isNaN(weight);
    const hasReps = reps !== null && !Number.isNaN(reps);

    if (!hasWeight && !hasReps) {
      throw new Error('Ingresa un peso o número de repeticiones válido.');
    }

    const previousPR = getExercisePR(user, exercise.canonicalKey, routineDays);
    const topWeight = hasWeight ? weight : 0;
    const isNewPR = topWeight > 0 && (!previousPR || topWeight > previousPR.weight);

    if (!user.logs[dayId]) user.logs[dayId] = {};
    if (!Array.isArray(user.logs[dayId][exercise.id])) {
      user.logs[dayId][exercise.id] = [];
    }

    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date: new Date().toISOString(),
      unit: user.unit || 'kg',
      weight: hasWeight ? weight : null,
      reps: hasReps ? reps : null,
      topWeight,
      notes: String(notes || '').trim(),
      isPR: isNewPR,
      syncedToTelegram: false
    };

    user.logs[dayId][exercise.id].push(entry);
    user.updatedAt = new Date().toISOString();
    saveState(state);

    return { entry, isNewPR, previousPR };
  }

  function markDayEntriesSynced(state, dayId, exerciseIds) {
    const user = getActiveUser(state);
    if (!user || !user.logs?.[dayId]) return;
    const targetIds = exerciseIds || Object.keys(user.logs[dayId]);
    for (const exId of targetIds) {
      const list = user.logs[dayId][exId];
      if (Array.isArray(list) && list.length) {
        list[list.length - 1].syncedToTelegram = true;
      }
    }
    saveState(state);
  }

  function saveRestChecklist(state, dayId, checkedItems, note) {
    const user = getActiveUser(state);
    if (!user) return;
    user.restNotes = user.restNotes || {};
    user.restNotes[dayId] = {
      date: new Date().toISOString(),
      checkedItems: Array.isArray(checkedItems) ? checkedItems : [],
      note: String(note || '').trim()
    };
    user.updatedAt = new Date().toISOString();
    saveState(state);
  }

  function getDayCompletionStats(user, day) {
    if (!day || day.type === 'rest') {
      const saved = user?.restNotes?.[day?.id];
      return { completed: saved?.checkedItems?.length || 0, total: day?.recoveryPillars?.length || 0 };
    }
    if (!user || !user.logs?.[day.id]) {
      return { completed: 0, total: day.exercises.length };
    }
    const dayLogs = user.logs[day.id];
    const completed = day.exercises.filter((ex) => Array.isArray(dayLogs[ex.id]) && dayLogs[ex.id].length > 0).length;
    return { completed, total: day.exercises.length };
  }

  function saveTelegramConfig(state, config) {
    state.telegram = {
      botToken: String(config.botToken || '').trim(),
      chatId: String(config.chatId || '').trim(),
      autoSendOnSave: Boolean(config.autoSendOnSave),
      includeBackupTag: config.includeBackupTag !== false
    };
    saveState(state);
    return state.telegram;
  }

  function exportUserBackup(state) {
    const user = getActiveUser(state);
    if (!user) return null;
    return JSON.stringify({
      app: 'OlympusGym',
      version: 1,
      exportedAt: new Date().toISOString(),
      profile: user
    }, null, 2);
  }

  function importUserBackup(state, rawJson) {
    const parsed = JSON.parse(String(rawJson || '').trim());
    const profile = parsed.profile || parsed;
    if (!profile || !profile.displayName || typeof profile.logs !== 'object') {
      throw new Error('El formato del respaldo JSON no es válido.');
    }
    const key = normalizeUserKey(profile.displayName);
    if (!key) throw new Error('El respaldo no incluye un nombre de usuario válido.');
    state.users[key] = {
      ...profile,
      key,
      updatedAt: new Date().toISOString()
    };
    state.activeUserKey = key;
    saveState(state);
    return state.users[key];
  }

  window.OlympusGym = window.OlympusGym || {};
  window.OlympusGym.Storage = {
    loadState,
    saveState,
    normalizeUserKey,
    getActiveUser,
    listUsers,
    selectOrCreateUser,
    switchUser,
    setUserUnit,
    deleteUser,
    getExerciseLogs,
    getLatestExerciseEntry,
    getExercisePR,
    recordExerciseLog,
    markDayEntriesSynced,
    saveRestChecklist,
    getDayCompletionStats,
    saveTelegramConfig,
    exportUserBackup,
    importUserBackup
  };
})();
