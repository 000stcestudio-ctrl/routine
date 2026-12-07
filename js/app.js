(() => {
  'use strict';

  const { ROUTINE_DAYS, Storage, Telegram } = window.OlympusGym;

  let appState = Storage.loadState();
  let toastTimer = null;

  const mainEl = document.getElementById('main-content');
  const headerEl = document.getElementById('site-header');
  const siteMenuEl = document.getElementById('site-menu');
  const activeUserLabelEl = document.getElementById('active-user-label');
  const telegramStatusLabelEl = document.getElementById('telegram-status-label');
  const telegramBtnEl = document.getElementById('btn-open-telegram');

  const profileDialog = document.getElementById('profile-dialog');
  const profileForm = document.getElementById('profile-form');
  const athleteNameInput = document.getElementById('athlete-name-input');
  const savedProfilesSection = document.getElementById('saved-profiles-section');
  const savedProfilesList = document.getElementById('saved-profiles-list');

  const telegramDialog = document.getElementById('telegram-dialog');
  const telegramForm = document.getElementById('telegram-form');
  const tgTokenInput = document.getElementById('tg-bot-token');
  const tgChatInput = document.getElementById('tg-chat-id');
  const tgAutoSendInput = document.getElementById('tg-auto-send');
  const btnTestTelegram = document.getElementById('btn-test-telegram');
  const btnCopyTgLink = document.getElementById('btn-copy-tg-link');

  const backupDialog = document.getElementById('backup-dialog');
  const btnDownloadBackup = document.getElementById('btn-download-backup');
  const btnCopyBackup = document.getElementById('btn-copy-backup');
  const importBackupForm = document.getElementById('import-backup-form');
  const backupImportTextarea = document.getElementById('backup-import-textarea');

  const historyDialog = document.getElementById('history-dialog');
  const historyDialogTitle = document.getElementById('history-dialog-title');
  const historyDialogKicker = document.getElementById('history-dialog-kicker');
  const historyDialogBody = document.getElementById('history-dialog-body');

  const toastEl = document.getElementById('toast-popover');
  const toastMessageEl = document.getElementById('toast-message');
  const srLiveEl = document.getElementById('sr-live-region');

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message, tone = 'info') {
    toastMessageEl.textContent = message;
    toastEl.dataset.tone = tone;

    if (typeof window.ariaNotify === 'function') {
      window.ariaNotify(message);
    } else {
      srLiveEl.textContent = '';
      requestAnimationFrame(() => {
        srLiveEl.textContent = message;
      });
    }

    if (typeof toastEl.showPopover === 'function') {
      try {
        if (!toastEl.matches(':popover-open')) {
          toastEl.showPopover();
        }
      } catch {
        toastEl.classList.add(':popover-open');
      }
    } else {
      toastEl.classList.add(':popover-open');
    }

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (toastEl.matches(':focus-within')) return;
      if (typeof toastEl.hidePopover === 'function') {
        try {
          if (toastEl.matches(':popover-open')) toastEl.hidePopover();
        } catch {
          toastEl.classList.remove(':popover-open');
        }
      } else {
        toastEl.classList.remove(':popover-open');
      }
    }, 4200);
  }

  /* ===== PROGRESSIVE ENHANCEMENTS & FALLBACKS ===== */
  function setupDialogFallbacks() {
    if (!('commandForElement' in HTMLButtonElement.prototype)) {
      document.addEventListener('click', (event) => {
        const trigger = event.target.closest('[command][commandfor]');
        if (!trigger) return;
        const target = document.getElementById(trigger.getAttribute('commandfor'));
        if (!target || !(target instanceof HTMLDialogElement)) return;
        const cmd = trigger.getAttribute('command');
        if (cmd === 'show-modal' && !target.open) target.showModal();
        if (cmd === 'close' && target.open) target.close();
      });
    }

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e, dialog) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
        let pressedOutside = false;
        dialog.addEventListener('pointerdown', (e) => {
          pressedOutside = outside(e, dialog);
        });
        dialog.addEventListener('pointerup', (e) => {
          if (pressedOutside && outside(e, dialog)) dialog.close();
        });
      }
    }
  }

  function setupResponsiveNavbar() {
    const inner = headerEl.querySelector('.header-inner');
    let lastNarrowWidth = 0;

    function measure() {
      const wasWide = headerEl.classList.contains('is-wide');
      const currentWidth = headerEl.clientWidth;
      if (!wasWide && currentWidth <= lastNarrowWidth && lastNarrowWidth !== 0) {
        return;
      }

      const menuWasOpen =
        !wasWide &&
        typeof siteMenuEl.matches === 'function' &&
        (() => {
          try {
            return siteMenuEl.matches(':popover-open');
          } catch {
            return false;
          }
        })();

      headerEl.classList.add('is-measuring');
      headerEl.classList.add('is-wide');
      siteMenuEl.removeAttribute('popover');

      const fits = inner.scrollWidth <= inner.clientWidth + 1;

      if (fits) {
        lastNarrowWidth = 0;
      } else {
        headerEl.classList.remove('is-wide');
        siteMenuEl.setAttribute('popover', 'auto');
        lastNarrowWidth = currentWidth;
        if (menuWasOpen && typeof siteMenuEl.showPopover === 'function') {
          try {
            siteMenuEl.showPopover();
          } catch {
            // ignore
          }
        }
      }

      requestAnimationFrame(() => {
        headerEl.classList.remove('is-measuring');
      });
    }

    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(measure);
      ro.observe(headerEl);
      ro.observe(siteMenuEl);
    } else {
      window.addEventListener('resize', measure);
    }
    measure();
  }

  function applyTelegramUrlParamIfPresent() {
    const params = new URLSearchParams(window.location.search);
    const encoded = params.get('tg');
    if (!encoded) return;
    try {
      const decoded = Telegram.decodeShareConfig(encoded);
      if (decoded) {
        Storage.saveTelegramConfig(appState, {
          ...appState.telegram,
          ...decoded
        });
        params.delete('tg');
        const nextUrl =
          window.location.pathname +
          (params.toString() ? `?${params.toString()}` : '') +
          window.location.hash;
        window.history.replaceState(null, '', nextUrl);
        showToast('Configuración de Telegram importada desde enlace.', 'success');
      }
    } catch {
      // ignore malformed param
    }
  }

  /* ===== HEADER & DIALOG SYNC ===== */
  function syncHeaderUI() {
    const user = Storage.getActiveUser(appState);
    activeUserLabelEl.textContent = user ? user.displayName : 'Elegir Atleta';

    const tgReady = Boolean(appState.telegram.botToken && appState.telegram.chatId);
    telegramStatusLabelEl.textContent = tgReady ? 'Telegram ✓' : 'Telegram';
    telegramBtnEl.classList.toggle('action-pill--connected', tgReady);
    telegramBtnEl.classList.toggle('action-pill--gold', !tgReady);
  }

  function renderProfileDialogList() {
    const users = Storage.listUsers(appState);
    const active = Storage.getActiveUser(appState);
    if (!users.length) {
      savedProfilesSection.hidden = true;
      savedProfilesList.innerHTML = '';
      return;
    }

    savedProfilesSection.hidden = false;
    savedProfilesList.innerHTML = users
      .map((u) => {
        const isActive = active && active.key === u.key;
        return `
          <li class="profile-item ${isActive ? 'profile-item--active' : ''}">
            <button type="button" class="profile-switch-btn" data-switch-user="${esc(u.key)}">
              ${esc(u.displayName)} <span class="day-badge">${esc(u.unit)}</span>
            </button>
            <button type="button" class="profile-delete-btn" data-delete-user="${esc(u.key)}" aria-label="Eliminar perfil ${esc(u.displayName)}">✕</button>
          </li>
        `;
      })
      .join('');
  }

  function syncTelegramDialogInputs() {
    tgTokenInput.value = appState.telegram.botToken || '';
    tgChatInput.value = appState.telegram.chatId || '';
    tgAutoSendInput.checked = Boolean(appState.telegram.autoSendOnSave);
  }

  /* ===== ROUTING & VIEW TRANSITIONS ===== */
  function parseRoute() {
    const hash = window.location.hash || '#/';
    const match = hash.match(/^#\/dia\/(\d+)$/);
    if (match) {
      const dayNumber = Number(match[1]);
      const day = ROUTINE_DAYS.find((d) => d.dayNumber === dayNumber);
      if (day) return { view: 'day', day };
    }
    return { view: 'home' };
  }

  function updateNavCurrent(routeHash) {
    for (const link of siteMenuEl.querySelectorAll('a[data-route]')) {
      if (link.dataset.route === routeHash) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    }
  }

  function renderHomeView() {
    const user = Storage.getActiveUser(appState);

    document.title = 'OLYMPUS — Guía de Rutina & Registro de Pesos';
    updateNavCurrent('#/');

    const daysCardsHtml = ROUTINE_DAYS.map((day) => {
      const stats = Storage.getDayCompletionStats(user, day);
      const isRest = day.type === 'rest';
      const badgeText = isRest
        ? `${stats.completed}/${stats.total} pilares`
        : `${stats.completed}/${stats.total} ejercicios`;
      const isDone = stats.total > 0 && stats.completed === stats.total;

      return `
        <a class="day-card ${isRest ? 'day-card--rest' : ''}" href="#/dia/${day.dayNumber}">
          <img class="day-card-bg" src="${esc(day.heroImage)}" alt="" loading="lazy">
          <div class="day-card-top">
            <span class="day-roman">DÍA ${day.roman} · 0${day.dayNumber}</span>
            <span class="day-badge ${isDone ? 'day-badge--done' : ''}">${esc(badgeText)}</span>
          </div>
          <div class="day-card-body">
            <h2 class="day-card-title">${esc(day.title)}</h2>
            <p class="day-card-sub">${esc(day.subtitle)}</p>
          </div>
          <div class="day-card-footer">
            <span>${esc(day.accentLabel)}</span>
            <span aria-hidden="true">Abrir subpágina →</span>
          </div>
        </a>
      `;
    }).join('');

    mainEl.innerHTML = `
      <section class="hero-panel" aria-labelledby="home-hero-title">
        <div>
          <p class="hero-kicker">TEMPLO DEL HIERRO · 7 DÍAS</p>
          <h1 class="hero-title" id="home-hero-title">
            FOCUS
            <span>TU RUTINA &amp; PROGRESIÓN</span>
          </h1>
          <p class="hero-lead">
            ${user
              ? `Atleta activo: <strong>${esc(user.displayName)}</strong> (${esc(user.unit)}). Selecciona tu día de entrenamiento para registrar cada serie en local y sincronizar tu sesión al canal de Telegram.`
              : 'Ingresa tu nombre de atleta para guardar tus pesos localmente y sincronizar tus entrenamientos al canal de Telegram sin registro ni base de datos.'}
          </p>
          <div class="hero-actions">
            <a class="btn btn--gold" href="#/dia/1">Ir al Día 1 · Push</a>
            <button type="button" class="btn btn--outline" id="home-profile-btn">
              ${user ? `Cambiar atleta (${esc(user.displayName)})` : 'Ingresar mi nombre'}
            </button>
            <button type="button" class="btn btn--ghost" id="home-telegram-btn">
              Configurar Telegram
            </button>
          </div>
        </div>
        <div class="hero-artwork">
          <img src="assets/bust-sunburst.png" alt="Busto clásico con aureola dorada en estética estoica">
          <span class="hero-vertical-word">DISCIPLINA · PROGRESO</span>
        </div>
      </section>

      <section aria-labelledby="routine-grid-title">
        <div class="section-head">
          <h2 class="section-title" id="routine-grid-title">Subpáginas de la Semana</h2>
          <p class="section-sub">Push · Espalda · Pierna · Descanso · Torso · Pierna · Descanso</p>
        </div>
        <div class="days-grid">${daysCardsHtml}</div>
      </section>
    `;

    document.getElementById('home-profile-btn')?.addEventListener('click', () => {
      renderProfileDialogList();
      profileDialog.showModal();
    });
    document.getElementById('home-telegram-btn')?.addEventListener('click', () => {
      syncTelegramDialogInputs();
      telegramDialog.showModal();
    });
  }

  function formatEntryText(entry, fallbackUnit) {
    const u = entry.unit || fallbackUnit || 'kg';
    if (Array.isArray(entry.sets) && entry.sets.length) {
      return entry.sets.map((s) => `${s.weight ?? '—'}${u}×${s.reps ?? '—'}`).join(' · ');
    }
    const wText = entry.weight !== null && entry.weight !== undefined ? `${entry.weight} ${u}` : '—';
    const rText = entry.reps !== null && entry.reps !== undefined ? ` × ${entry.reps} reps` : '';
    return `${wText}${rText}`;
  }

  function renderExerciseCard(day, exercise, index, user) {
    const latest = Storage.getLatestExerciseEntry(user, day.id, exercise.id);
    const pr = Storage.getExercisePR(user, exercise.canonicalKey, ROUTINE_DAYS);
    const unit = user?.unit || 'kg';

    const savedWeight = latest?.weight ?? latest?.sets?.[0]?.weight ?? '';
    const savedReps = latest?.reps ?? latest?.sets?.[0]?.reps ?? '';
    const weightId = `${exercise.id}-weight`;
    const repsId = `${exercise.id}-reps`;

    const lastSummaryHtml = latest
      ? `
        <div class="last-session-bar">
          <span>
            Último registro (${new Date(latest.date).toLocaleDateString('es-ES')}):
            <code>${esc(formatEntryText(latest, unit))}</code>
          </span>
          <span>${latest.syncedToTelegram ? '✓ Enviado a Telegram' : 'Guardado en local'}</span>
        </div>
      `
      : '';

    return `
      <article class="exercise-card ${latest ? 'exercise-card--logged' : ''}" id="card-${esc(exercise.id)}">
        <div class="exercise-header">
          <div>
            <span class="exercise-index">EJERCICIO 0${index + 1}</span>
            <h2 class="exercise-name">${esc(exercise.name)}</h2>
            <div class="exercise-meta">
              <span>${esc(exercise.muscle)}</span>
            </div>
          </div>
          <div class="exercise-meta">
            <span class="target-badge">${exercise.sets} × ${esc(exercise.reps)}</span>
            <span class="pr-pill ${pr ? 'pr-pill--active' : ''}">
              ${pr ? `🏆 PR: ${pr.weight} ${esc(pr.unit)}` : 'Sin PR aún'}
            </span>
          </div>
        </div>

        <p class="exercise-cue">${esc(exercise.cue)}</p>
        ${lastSummaryHtml}

        <form class="exercise-form" data-day-id="${esc(day.id)}" data-exercise-id="${esc(exercise.id)}">
          <div class="exercise-log-row">
            <div class="log-field">
              <label for="${esc(weightId)}">Peso</label>
              <div class="input-unit-wrap">
                <input
                  class="set-input"
                  id="${esc(weightId)}"
                  name="weight"
                  type="text"
                  inputmode="decimal"
                  pattern="[0-9]+([.,][0-9]+)?"
                  placeholder="0"
                  value="${esc(savedWeight)}"
                >
                <span class="unit-tag">${esc(unit)}</span>
              </div>
            </div>
            <div class="log-field">
              <label for="${esc(repsId)}">Repeticiones</label>
              <div class="input-unit-wrap">
                <input
                  class="set-input"
                  id="${esc(repsId)}"
                  name="reps"
                  type="text"
                  inputmode="numeric"
                  pattern="[0-9]+"
                  placeholder="0"
                  value="${esc(savedReps)}"
                >
              </div>
            </div>
          </div>
          <div class="exercise-notes-row">
            <label class="visually-hidden" for="${esc(exercise.id)}-notes">Notas de ${esc(exercise.name)}</label>
            <input
              class="notes-input"
              id="${esc(exercise.id)}-notes"
              name="notes"
              type="text"
              placeholder="Nota opcional (ej. subir 2.5 kg próxima sesión, agarre neutro...)"
              value="${esc(latest?.notes || '')}"
            >
          </div>
          <div class="exercise-actions">
            <button type="submit" class="btn btn--gold">Guardar Peso en Local</button>
            <button type="button" class="btn btn--outline" data-send-exercise="${esc(exercise.id)}">Enviar a Telegram</button>
            <button type="button" class="btn btn--ghost" data-view-history="${esc(exercise.id)}">Historial</button>
          </div>
        </form>
      </article>
    `;
  }

  function renderDayView(day) {
    const user = Storage.getActiveUser(appState);
    const unit = user?.unit || 'kg';
    const prevDay = day.dayNumber > 1 ? day.dayNumber - 1 : 7;
    const nextDay = day.dayNumber < 7 ? day.dayNumber + 1 : 1;
    const stats = Storage.getDayCompletionStats(user, day);

    document.title = `OLYMPUS — Día ${day.dayNumber}: ${day.title}`;
    updateNavCurrent(`#/dia/${day.dayNumber}`);

    let bodyHtml = '';
    if (day.type === 'rest') {
      const savedRest = user?.restNotes?.[day.id] || { checkedItems: [], note: '' };
      bodyHtml = `
        <form id="rest-day-form" data-day-id="${esc(day.id)}">
          <div class="rest-grid">
            ${day.recoveryPillars
              .map((pillar, idx) => {
                const checked = savedRest.checkedItems.includes(idx);
                return `
                  <label class="rest-pillar">
                    <input type="checkbox" name="pillar" value="${idx}" ${checked ? 'checked' : ''}>
                    <div>
                      <strong>${esc(pillar.title)}</strong>
                      <p>${esc(pillar.detail)}</p>
                    </div>
                  </label>
                `;
              })
              .join('')}
          </div>
          <div class="exercise-card">
            <div class="field">
              <label for="rest-note-input">Bitácora de recuperación (${esc(user ? user.displayName : 'Atleta')})</label>
              <textarea id="rest-note-input" name="restNote" rows="3" placeholder="¿Cómo te sientes hoy? Horas de sueño, molestias, energía...">${esc(savedRest.note || '')}</textarea>
            </div>
            <div class="exercise-actions" style="margin-top: 0.9rem;">
              <button type="submit" class="btn btn--gold">Guardar Descanso en Local</button>
              <button type="button" class="btn btn--outline" id="btn-send-rest-telegram">Enviar a Telegram</button>
            </div>
          </div>
        </form>
      `;
    } else {
      bodyHtml = `
        <div class="exercises-list">
          ${day.exercises.map((ex, i) => renderExerciseCard(day, ex, i, user)).join('')}
        </div>
        <div class="exercise-card" style="margin-top: 1.5rem;">
          <div class="exercise-header" style="margin-bottom: 0;">
            <div>
              <span class="exercise-index">CIERRE DE SESIÓN</span>
              <h2 class="exercise-name">Sincronizar Día ${day.dayNumber} completo</h2>
              <p class="section-sub">Envía en un solo mensaje todos los ejercicios que registraste hoy con el nombre de ${esc(user ? user.displayName : 'tu atleta')}.</p>
            </div>
            <button type="button" class="btn btn--gold" id="btn-send-day-telegram">
              Enviar Día ${day.dayNumber} a Telegram
            </button>
          </div>
        </div>
      `;
    }

    mainEl.innerHTML = `
      <div class="breadcrumb-row">
        <a class="back-link" href="#/">← Volver al resumen semanal</a>
        <div class="day-pager" aria-label="Navegación entre días">
          <a class="pager-link" href="#/dia/${prevDay}">← Día ${prevDay}</a>
          <a class="pager-link" href="#/dia/${nextDay}">Día ${nextDay} →</a>
        </div>
      </div>

      <section class="day-hero" aria-labelledby="day-hero-heading">
        <img class="day-hero-bg" src="${esc(day.heroImage)}" alt="">
        <div>
          <p class="day-hero-kicker">DÍA ${day.roman} · ${esc(day.accentLabel)}</p>
          <h1 class="day-hero-title" id="day-hero-heading">Día ${day.dayNumber}: ${esc(day.title)}</h1>
          <p class="day-hero-subtitle">${esc(day.subtitle)}</p>
          <p class="day-hero-quote">“${esc(day.quote)}”</p>
        </div>
        <aside class="day-hero-summary" aria-label="Estado de la sesión">
          <div class="summary-row">
            <span>Atleta</span>
            <strong>${esc(user ? user.displayName : 'Sin perfil')}</strong>
          </div>
          <div class="summary-row">
            <span>Progreso</span>
            <strong>${stats.completed} / ${stats.total}</strong>
          </div>
          <div class="summary-row">
            <span>Unidad</span>
            <strong>${esc(unit.toUpperCase())}</strong>
          </div>
          ${day.type === 'training'
            ? `<button type="button" class="btn btn--outline btn--full" id="btn-hero-send-day">Enviar resumen a Telegram</button>`
            : ''}
        </aside>
      </section>

      <section aria-label="Ejercicios del día">
        ${bodyHtml}
      </section>
    `;

    wireDayViewEvents(day);
  }

  function wireDayViewEvents(day) {
    if (day.type === 'rest') {
      const restForm = document.getElementById('rest-day-form');
      restForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!ensureActiveUser()) return;
        const checked = Array.from(restForm.querySelectorAll('input[name="pillar"]:checked')).map((c) => Number(c.value));
        const note = restForm.querySelector('#rest-note-input')?.value || '';
        Storage.saveRestChecklist(appState, day.id, checked, note);
        showToast('Día de descanso guardado en local.', 'success');
        renderCurrentRoute(false);
      });

      document.getElementById('btn-send-rest-telegram')?.addEventListener('click', async () => {
        if (!ensureActiveUser()) return;
        const user = Storage.getActiveUser(appState);
        const checked = Array.from(restForm.querySelectorAll('input[name="pillar"]:checked')).map((c) => Number(c.value));
        const note = restForm.querySelector('#rest-note-input')?.value || '';
        Storage.saveRestChecklist(appState, day.id, checked, note);
        const titles = checked.map((idx) => day.recoveryPillars[idx]?.title).filter(Boolean);
        const msg = Telegram.formatRestDayMessage({ user, day, checkedTitles: titles, note });
        await sendToTelegramWithFeedback(msg);
      });
      return;
    }

    for (const form of mainEl.querySelectorAll('.exercise-form')) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!ensureActiveUser()) return;

        const exId = form.dataset.exerciseId;
        const exercise = day.exercises.find((item) => item.id === exId);
        if (!exercise) return;

        const wRaw = form.querySelector('[name="weight"]')?.value.replace(',', '.').trim() ?? '';
        const rRaw = form.querySelector('[name="reps"]')?.value.trim() ?? '';
        const logData = {
          weight: wRaw === '' ? null : Number(wRaw),
          reps: rRaw === '' ? null : Number(rRaw)
        };
        const notes = form.querySelector('[name="notes"]')?.value || '';

        try {
          const { entry, isNewPR } = Storage.recordExerciseLog(appState, day.id, exercise, logData, notes, ROUTINE_DAYS);
          const user = Storage.getActiveUser(appState);

          if (appState.telegram.autoSendOnSave && appState.telegram.botToken && appState.telegram.chatId) {
            const msg = Telegram.formatExerciseMessage({ user, day, exercise, entry });
            await sendToTelegramWithFeedback(msg, () => {
              Storage.markDayEntriesSynced(appState, day.id, [exercise.id]);
            });
          } else {
            showToast(
              isNewPR
                ? `¡Nuevo PR en ${exercise.name}! Guardado para ${user.displayName}.`
                : `Peso guardado en local para ${user.displayName}.`,
              'success'
            );
          }

          renderCurrentRoute(false);
        } catch (err) {
          showToast(err.message || 'No se pudo guardar el registro.', 'error');
        }
      });
    }

    for (const btn of mainEl.querySelectorAll('[data-send-exercise]')) {
      btn.addEventListener('click', async () => {
        if (!ensureActiveUser()) return;
        const exId = btn.dataset.sendExercise;
        const exercise = day.exercises.find((item) => item.id === exId);
        const user = Storage.getActiveUser(appState);
        const entry = Storage.getLatestExerciseEntry(user, day.id, exId);
        if (!entry) {
          showToast('Primero guarda el peso de este ejercicio en local.', 'error');
          return;
        }
        const msg = Telegram.formatExerciseMessage({ user, day, exercise, entry });
        await sendToTelegramWithFeedback(msg, () => {
          Storage.markDayEntriesSynced(appState, day.id, [exId]);
          renderCurrentRoute(false);
        });
      });
    }

    for (const btn of mainEl.querySelectorAll('[data-view-history]')) {
      btn.addEventListener('click', () => {
        const exId = btn.dataset.viewHistory;
        const exercise = day.exercises.find((item) => item.id === exId);
        if (!exercise) return;
        openExerciseHistory(day, exercise);
      });
    }

    const sendDayHandler = async () => {
      if (!ensureActiveUser()) return;
      const user = Storage.getActiveUser(appState);
      const entriesByExercise = {};
      const syncedIds = [];
      for (const ex of day.exercises) {
        const latest = Storage.getLatestExerciseEntry(user, day.id, ex.id);
        if (latest) {
          entriesByExercise[ex.id] = latest;
          syncedIds.push(ex.id);
        }
      }
      const msg = Telegram.formatDaySummaryMessage({ user, day, entriesByExercise });
      if (!msg) {
        showToast('Registra al menos un ejercicio antes de enviar el resumen.', 'error');
        return;
      }
      await sendToTelegramWithFeedback(msg, () => {
        Storage.markDayEntriesSynced(appState, day.id, syncedIds);
        renderCurrentRoute(false);
      });
    };

    document.getElementById('btn-send-day-telegram')?.addEventListener('click', sendDayHandler);
    document.getElementById('btn-hero-send-day')?.addEventListener('click', sendDayHandler);
  }

  function openExerciseHistory(day, exercise) {
    const user = Storage.getActiveUser(appState);
    historyDialogKicker.textContent = `DÍA ${day.dayNumber} · ${user ? user.displayName.toUpperCase() : 'SIN PERFIL'}`;
    historyDialogTitle.textContent = exercise.name;

    if (!user) {
      historyDialogBody.innerHTML = '<p class="dialog-desc">Selecciona un atleta para ver su historial de marcas.</p>';
      historyDialog.showModal();
      return;
    }

    const entries = [...Storage.getExerciseLogs(user, day.id, exercise.id)].reverse();
    if (!entries.length) {
      historyDialogBody.innerHTML = `<p class="dialog-desc">Aún no hay pesos guardados para <strong>${esc(exercise.name)}</strong> con ${esc(user.displayName)}.</p>`;
    } else {
      historyDialogBody.innerHTML = entries
        .map((entry) => {
          const summaryText = formatEntryText(entry, user.unit || 'kg');
          return `
            <article class="history-entry">
              <div class="history-entry-head">
                <span>${new Date(entry.date).toLocaleString('es-ES')}</span>
                <span>${entry.isPR ? '🏆 PR' : ''} ${entry.syncedToTelegram ? '· ✓ Telegram' : ''}</span>
              </div>
              <div class="history-entry-sets">${esc(summaryText)}</div>
              ${entry.notes ? `<p class="field-hint" style="margin:0.35rem 0 0;">${esc(entry.notes)}</p>` : ''}
            </article>
          `;
        })
        .join('');
    }
    historyDialog.showModal();
  }

  async function sendToTelegramWithFeedback(htmlText, onSuccess) {
    try {
      await Telegram.sendMessage(appState.telegram, htmlText);
      if (typeof onSuccess === 'function') onSuccess();
      showToast('Enviado correctamente al canal de Telegram.', 'success');
    } catch (err) {
      showToast(err.message || 'Error al enviar a Telegram.', 'error');
    }
  }

  function ensureActiveUser() {
    if (Storage.getActiveUser(appState)) return true;
    renderProfileDialogList();
    profileDialog.showModal();
    showToast('Ingresa primero tu nombre de atleta para guardar pesos.', 'info');
    return false;
  }

  function renderCurrentRoute(useTransition = true) {
    const route = parseRoute();
    const updateDom = () => {
      syncHeaderUI();
      if (route.view === 'day') {
        renderDayView(route.day);
      } else {
        renderHomeView();
      }
      if (typeof siteMenuEl.hidePopover === 'function') {
        try {
          if (siteMenuEl.matches(':popover-open')) siteMenuEl.hidePopover();
        } catch {
          // ignore
        }
      }
    };

    if (!useTransition || !document.startViewTransition) {
      updateDom();
      if (useTransition) mainEl.focus({ preventScroll: true });
      return;
    }

    const transition = document.startViewTransition(updateDom);
    transition.finished.finally(() => {
      mainEl.focus({ preventScroll: true });
    });
  }

  /* ===== GLOBAL DIALOG EVENTS ===== */
  profileForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = athleteNameInput.value;
    const unit = profileForm.querySelector('input[name="unit"]:checked')?.value || 'kg';
    const user = Storage.selectOrCreateUser(appState, name, unit);
    if (!user) {
      showToast('Escribe un nombre válido para el atleta.', 'error');
      return;
    }
    athleteNameInput.value = '';
    profileDialog.close();
    renderCurrentRoute(false);
    showToast(`Perfil activo: ${user.displayName} (${user.unit}).`, 'success');
  });

  savedProfilesList.addEventListener('click', (e) => {
    const switchBtn = e.target.closest('[data-switch-user]');
    if (switchBtn) {
      const user = Storage.switchUser(appState, switchBtn.dataset.switchUser);
      if (user) {
        profileDialog.close();
        renderCurrentRoute(false);
        showToast(`Cambiado al perfil de ${user.displayName}.`, 'success');
      }
      return;
    }

    const delBtn = e.target.closest('[data-delete-user]');
    if (delBtn) {
      Storage.deleteUser(appState, delBtn.dataset.deleteUser);
      renderProfileDialogList();
      renderCurrentRoute(false);
      showToast('Perfil eliminado de este dispositivo.', 'info');
    }
  });

  document.getElementById('btn-open-profile')?.addEventListener('click', () => {
    renderProfileDialogList();
  });

  document.getElementById('btn-open-telegram')?.addEventListener('click', () => {
    syncTelegramDialogInputs();
  });

  telegramForm.addEventListener('submit', (e) => {
    e.preventDefault();
    Storage.saveTelegramConfig(appState, {
      botToken: tgTokenInput.value,
      chatId: tgChatInput.value,
      autoSendOnSave: tgAutoSendInput.checked
    });
    syncHeaderUI();
    telegramDialog.close();
    renderCurrentRoute(false);
    showToast('Configuración de Telegram guardada.', 'success');
  });

  btnTestTelegram.addEventListener('click', async () => {
    const draftConfig = {
      botToken: tgTokenInput.value.trim(),
      chatId: tgChatInput.value.trim(),
      autoSendOnSave: tgAutoSendInput.checked
    };
    Storage.saveTelegramConfig(appState, draftConfig);
    syncHeaderUI();
    try {
      const user = Storage.getActiveUser(appState);
      await Telegram.testConnection(draftConfig, user?.displayName);
      showToast('Mensaje de prueba enviado al canal de Telegram.', 'success');
    } catch (err) {
      showToast(err.message || 'No se pudo conectar con Telegram.', 'error');
    }
  });

  btnCopyTgLink.addEventListener('click', async () => {
    const draftConfig = {
      botToken: tgTokenInput.value.trim(),
      chatId: tgChatInput.value.trim()
    };
    const encoded = Telegram.encodeShareConfig(draftConfig);
    if (!encoded) {
      showToast('Ingresa Bot Token y Chat ID antes de copiar el enlace.', 'error');
      return;
    }
    const base = `${window.location.origin}${window.location.pathname}`;
    const url = `${base}?tg=${encoded}${window.location.hash}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast('Enlace con configuración copiado al portapapeles.', 'success');
    } catch {
      prompt('Copia este enlace para compartir la configuración:', url);
    }
  });

  btnDownloadBackup.addEventListener('click', () => {
    const json = Storage.exportUserBackup(appState);
    if (!json) {
      showToast('Selecciona primero un perfil para exportar.', 'error');
      return;
    }
    const user = Storage.getActiveUser(appState);
    const blob = new Blob([json], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `olympus-${user.key}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('Archivo JSON descargado.', 'success');
  });

  btnCopyBackup.addEventListener('click', async () => {
    const json = Storage.exportUserBackup(appState);
    if (!json) {
      showToast('Selecciona primero un perfil para copiar.', 'error');
      return;
    }
    try {
      await navigator.clipboard.writeText(json);
      showToast('Respaldo JSON copiado al portapapeles.', 'success');
    } catch {
      backupImportTextarea.value = json;
      showToast('JSON colocado en el cuadro de texto para copiarlo.', 'info');
    }
  });

  importBackupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      const imported = Storage.importUserBackup(appState, backupImportTextarea.value);
      backupImportTextarea.value = '';
      backupDialog.close();
      renderCurrentRoute(false);
      showToast(`Perfil restaurado: ${imported.displayName}.`, 'success');
    } catch (err) {
      showToast(err.message || 'JSON inválido.', 'error');
    }
  });

  window.addEventListener('hashchange', () => renderCurrentRoute(true));

  /* ===== BOOT ===== */
  setupDialogFallbacks();
  setupResponsiveNavbar();
  applyTelegramUrlParamIfPresent();
  renderCurrentRoute(false);

  if (!Storage.getActiveUser(appState)) {
    renderProfileDialogList();
    profileDialog.showModal();
  }
})();
