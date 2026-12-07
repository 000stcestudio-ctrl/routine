(() => {
  'use strict';

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function formatDateTime(iso) {
    const d = iso ? new Date(iso) : new Date();
    return d.toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function formatTag(text) {
    return String(text || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]/g, '');
  }

  function formatEntryPerformance(entry, unit) {
    if (Array.isArray(entry.sets) && entry.sets.length) {
      return entry.sets
        .map((s) => {
          const w = s.weight !== null && s.weight !== undefined ? `${s.weight}${unit}` : '—';
          const r = s.reps !== null && s.reps !== undefined ? `×${s.reps}` : '';
          return `S${s.setNumber}: <code>${escapeHtml(w + r)}</code>`;
        })
        .join(' · ');
    }
    const w = entry.weight !== null && entry.weight !== undefined ? `${entry.weight}${unit}` : '—';
    const r = entry.reps !== null && entry.reps !== undefined ? ` × ${entry.reps} reps` : '';
    return `<code>${escapeHtml(w + r)}</code>`;
  }

  function formatExerciseMessage({ user, day, exercise, entry }) {
    const unit = entry.unit || user.unit || 'kg';
    const prBadge = entry.isPR ? ' 🏆 <b>NUEVO PR</b>' : '';
    const lines = [
      `🏛️ <b>OLYMPUS LOG — DÍA ${day.dayNumber}: ${escapeHtml(day.title.toUpperCase())}</b>`,
      `👤 <b>Atleta:</b> ${escapeHtml(user.displayName)}`,
      `📅 ${escapeHtml(formatDateTime(entry.date))}`,
      '',
      `▪️ <b>${escapeHtml(exercise.name)}</b> (${exercise.sets}×${escapeHtml(exercise.reps)})${prBadge}`,
      `   ${formatEntryPerformance(entry, unit)}`
    ];

    if (entry.notes) {
      lines.push(`   📝 <i>${escapeHtml(entry.notes)}</i>`);
    }

    lines.push('');
    lines.push(`#${formatTag(user.displayName) || 'Atleta'} #Dia${day.dayNumber} #${formatTag(day.title) || 'Gym'}`);
    return lines.join('\n');
  }

  function formatDaySummaryMessage({ user, day, entriesByExercise }) {
    const lines = [
      `🏛️ <b>OLYMPUS LOG — DÍA ${day.dayNumber}: ${escapeHtml(day.title.toUpperCase())}</b>`,
      `👤 <b>Atleta:</b> ${escapeHtml(user.displayName)}`,
      `📅 ${escapeHtml(formatDateTime())}`,
      ''
    ];

    let count = 0;
    for (const ex of day.exercises) {
      const entry = entriesByExercise[ex.id];
      if (!entry) continue;
      count += 1;
      const unit = entry.unit || user.unit || 'kg';
      const prBadge = entry.isPR ? ' 🏆 <b>PR</b>' : '';
      lines.push(`▪️ <b>${escapeHtml(ex.name)}</b>${prBadge}`);
      lines.push(`   ${formatEntryPerformance(entry, unit)}`);
      if (entry.notes) {
        lines.push(`   📝 <i>${escapeHtml(entry.notes)}</i>`);
      }
    }

    if (count === 0) {
      return null;
    }

    lines.push('');
    lines.push(`✅ Ejercicios completados: <b>${count}/${day.exercises.length}</b>`);
    lines.push(`#${formatTag(user.displayName) || 'Atleta'} #Dia${day.dayNumber} #${formatTag(day.title) || 'Gym'}`);
    return lines.join('\n');
  }

  function formatRestDayMessage({ user, day, checkedTitles, note }) {
    const lines = [
      `🏛️ <b>OLYMPUS LOG — DÍA ${day.dayNumber}: DESCANSO</b>`,
      `👤 <b>Atleta:</b> ${escapeHtml(user.displayName)}`,
      `📅 ${escapeHtml(formatDateTime())}`,
      ''
    ];

    if (checkedTitles.length) {
      lines.push('🛡️ <b>Pilares de recuperación cumplidos:</b>');
      for (const title of checkedTitles) {
        lines.push(`  • ${escapeHtml(title)}`);
      }
    } else {
      lines.push('🛡️ Día de recuperación registrado.');
    }

    if (note) {
      lines.push('');
      lines.push(`📝 <i>${escapeHtml(note)}</i>`);
    }

    lines.push('');
    lines.push(`#${formatTag(user.displayName) || 'Atleta'} #Dia${day.dayNumber} #Descanso`);
    return lines.join('\n');
  }

  async function sendMessage(telegramConfig, htmlText) {
    const botToken = String(telegramConfig?.botToken || '').trim();
    const chatId = String(telegramConfig?.chatId || '').trim();

    if (!botToken || !chatId) {
      throw new Error('Configura el Bot Token y el Chat/Channel ID antes de enviar a Telegram.');
    }

    const endpoint = `https://api.telegram.org/bot${encodeURIComponent(botToken)}/sendMessage`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: htmlText,
        parse_mode: 'HTML',
        disable_web_page_preview: true
      })
    });

    let data = null;
    try {
      data = await response.json();
    } catch {
      throw new Error(`Respuesta inválida de Telegram (HTTP ${response.status}).`);
    }

    if (!response.ok || !data?.ok) {
      const description = data?.description || `Error HTTP ${response.status}`;
      throw new Error(`Telegram rechazó el envío: ${description}`);
    }

    return data.result;
  }

  async function testConnection(telegramConfig, athleteName) {
    const message = [
      '🏛️ <b>OLYMPUS LOG — Conexión verificada</b>',
      `👤 <b>Atleta:</b> ${escapeHtml(athleteName || 'Sin perfil')}`,
      `📅 ${escapeHtml(formatDateTime())}`,
      'El canal está listo para recibir tus registros de entrenamiento.'
    ].join('\n');
    return sendMessage(telegramConfig, message);
  }

  function encodeShareConfig(telegramConfig) {
    if (!telegramConfig?.botToken || !telegramConfig?.chatId) return '';
    const payload = JSON.stringify({
      t: telegramConfig.botToken,
      c: telegramConfig.chatId
    });
    const bytes = new TextEncoder().encode(payload);
    let bin = '';
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeShareConfig(encoded) {
    const norm = String(encoded || '').replace(/-/g, '+').replace(/_/g, '/');
    const pad = norm + '='.repeat((4 - (norm.length % 4)) % 4);
    const bin = atob(pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed?.t || !parsed?.c) return null;
    return { botToken: String(parsed.t), chatId: String(parsed.c) };
  }

  window.OlympusGym = window.OlympusGym || {};
  window.OlympusGym.Telegram = {
    formatExerciseMessage,
    formatDaySummaryMessage,
    formatRestDayMessage,
    sendMessage,
    testConnection,
    encodeShareConfig,
    decodeShareConfig
  };
})();
