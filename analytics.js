(() => {
  'use strict';
  if (!window.AZAL_ANALYTICS_ENABLED || !/^https?:$/.test(location.protocol)) return;
  document.getElementById('analytics-info')?.removeAttribute('hidden');
  if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true) return;
  try {
    if (new URLSearchParams(location.search).get('analytics') === 'off') sessionStorage.setItem('azal-analytics-off', '1');
    if (sessionStorage.getItem('azal-analytics-off') === '1') return;
  } catch { return; }
  const KEY = 'azal-analytics-session-v1';
  let state;
  try { state = JSON.parse(sessionStorage.getItem(KEY)); } catch {}
  const now = Date.now();
  const newSession = !state || !Number.isFinite(state.last) || now - state.last > 30 * 60 * 1000;
  if (newSession) state = { last: now, used: false };
  function persist() { try { state.last = Date.now(); sessionStorage.setItem(KEY, JSON.stringify(state)); } catch {} }
  let source = 'direct';
  try {
    const campaign = new URLSearchParams(location.search).get('utm_source')?.toLowerCase();
    const host = document.referrer ? new URL(document.referrer).hostname : '';
    source = ['facebook', 'github', 'search'].includes(campaign) ? campaign
      : /(^|\.)(facebook\.com|fb\.com)$/.test(host) ? 'facebook'
      : /(^|\.)github\.com$/.test(host) ? 'github'
      : /(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com)$/.test(host) ? 'search'
      : host && host !== location.hostname ? 'other' : 'direct';
  } catch {}
  // Deliberately send only two allowlisted labels. Never serialize forms or URLs.
  function event(name) {
    persist();
    fetch('/api/usage', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: name, source }), keepalive: true,
      credentials: 'omit', referrerPolicy: 'no-referrer'
    }).catch(() => {});
  }
  event('page_view');
  if (newSession) event('session_start');
  document.querySelector('main')?.addEventListener('input', e => {
    if (!state.used && e.target.matches('input,textarea,select') && !e.target.closest('dialog')) {
      state.used = true; event('calculator_used');
    }
  });
  const actions = { 'print-client': 'client_preview', 'print-management': 'management_preview',
    'quote-print': 'client_print', 'management-print': 'management_print', 'snapshot': 'scenario_saved' };
  document.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (button && actions[button.id]) event(actions[button.id]);
    const link = e.target.closest('a[href]');
    if (link) try { if (new URL(link.href).hostname === 'github.com') event('github_click'); } catch {}
  });
})();
