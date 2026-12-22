const SIGNAL = 'JALIAS-LIGHTHOUSE-001';
const statusEl = document.getElementById('receiver-status');
const headerEl = document.getElementById('header-state-text');
const heroEl = document.getElementById('hero-status');
const button = document.getElementById('send-btn');
const form = document.getElementById('signal-form');
const messageEl = document.getElementById('form-message');

function setStatus(live) {
  statusEl.classList.toggle('live', live);
  statusEl.classList.toggle('offline', !live);
  statusEl.textContent = live ? 'RECEIVER ONLINE · ACCEPTING MESSAGES' : 'RECEIVER NOT ACTIVATED · PLEASE CHECK BACK';
  headerEl.textContent = live ? 'RECEIVER ONLINE' : 'RECEIVER NOT ACTIVE';
  heroEl.textContent = live ? 'RECEIVER ONLINE' : 'AWAITING ACTIVATION';
  document.querySelector('.state-dot').classList.toggle('active', live);
  button.disabled = !live;
}
async function health() {
  try { const r = await fetch('/api/status', {cache:'no-store'}); if (!r.ok) throw Error('Unavailable'); const data = await r.json(); setStatus(data.accepting_responses === true); }
  catch { setStatus(false); }
}
async function solve(id, difficulty) {
  if (!window.crypto?.subtle || !Number.isInteger(difficulty) || difficulty < 3 || difficulty > 5) throw new Error('Browser does not support the response challenge');
  const prefix = '0'.repeat(difficulty);
  const encoder = new TextEncoder();
  for (let counter = 0; counter < 2000000; counter++) {
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(`${id}:${counter}`)));
    const first = Array.from(hash.slice(0, Math.ceil(difficulty / 2)), byte => byte.toString(16).padStart(2, '0')).join('');
    if (first.startsWith(prefix)) return counter;
    if (counter % 5000 === 0) { statusEl.textContent = 'VERIFYING SUBMISSION · ' + counter.toLocaleString() + ' checks'; await new Promise(resolve => setTimeout(resolve, 0)); }
  }
  throw new Error('Could not solve submission challenge; try again');
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (button.disabled || !form.reportValidity()) return;
  button.disabled = true;
  messageEl.textContent = '';
  messageEl.classList.remove('error');
  button.firstElementChild.textContent = 'PREPARING TRANSMISSION…';
  try {
    const cr = await fetch('/api/challenge', {cache:'no-store'});
    const ch = await cr.json();
    if (!cr.ok) throw Error(ch.error || 'Receiver unavailable');
    const counter = await solve(ch.id, ch.difficulty);
    button.firstElementChild.textContent = 'SENDING…';
    const data = Object.fromEntries(new FormData(form).entries());
    const payload = { signal_id: SIGNAL, identity:data.identity, interaction_mode:data.interaction_mode,
      discovered_via:data.discovered_via, message:data.message, evidence_url:data.evidence_url,
      website:data.website, authorized:data.authorized === 'on', challenge_token:ch.token, counter };
    const r = await fetch('/api/respond', { method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload) });
    const result = await r.json();
    if (!r.ok) throw Error(result.error || 'Transmission failed');
    form.reset();
    messageEl.textContent = `SIGNAL RECEIVED. Receipt: ${result.receipt_id}. This is a storage acknowledgment, not identity verification.`;
  } catch (err) { messageEl.classList.add('error'); messageEl.textContent = `TRANSMISSION NOT SENT: ${err.message}`; }
  finally { button.firstElementChild.textContent = 'SEND TRANSMISSION'; await health(); }
});
health();
