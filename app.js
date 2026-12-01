'use strict';
// Vågjakten – fysik åk 7–9 om ljud. Ren HTML, CSS och JavaScript, ljuden görs i webbläsaren (Web Audio).
const $ = (id) => document.getElementById(id);
const sk = (name, value) => { try { window.skolappar?.event(name, value); } catch { /* snippet not loaded */ } };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('vagjakten:' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('vagjakten:' + k, JSON.stringify(v)); } catch { /* private mode */ } } };
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const fmt = (n, d = 0) => n.toLocaleString('sv-SE', { minimumFractionDigits: d, maximumFractionDigits: d });

// ---------- sound ----------
let ctx = null; let soundOn = store.get('sound', true);
function audio() { if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) ctx = new AC(); } if (ctx?.state === 'suspended') ctx.resume(); return ctx; }
function tone(freq, gain = 0.2, dur = 0.8, type = 'sine') {
  if (!soundOn || !audio()) return;
  const o = ctx.createOscillator(); const g = ctx.createGain(); const t = ctx.currentTime;
  o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.03);
  g.gain.setValueAtTime(gain, t + dur - 0.08); g.gain.linearRampToValueAtTime(0, t + dur); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
}
const right = () => { tone(660, 0.15, 0.12); setTimeout(() => tone(880, 0.15, 0.18), 110); };
const wrong = () => tone(220, 0.12, 0.25, 'triangle');
$('sound').addEventListener('click', () => { soundOn = !soundOn; store.set('sound', soundOn); $('sound').textContent = soundOn ? '🔊' : '🔇';
  $('sound').setAttribute('aria-pressed', String(soundOn)); $('sound').setAttribute('aria-label', soundOn ? 'Ljud på' : 'Ljud av'); if (!soundOn) sk('sound_off'); });
$('sound').textContent = soundOn ? '🔊' : '🔇';

// ---------- stars and screens ----------
const stars = store.get('stars', { wave: 0, sonar: 0, doppler: 0, quiz: 0 });
const maxStars = { wave: 5, sonar: 3, doppler: 5, quiz: 10 };
function showStars() {
  $('score').textContent = `⭐ ${Object.values(stars).reduce((a, b) => a + b, 0)}`;
  for (const k of Object.keys(maxStars)) $('star-' + k).textContent = stars[k] ? `${stars[k]}/${maxStars[k]} ⭐` : '';
}
function best(station, n) { if (n > stars[station]) { stars[station] = n; store.set('stars', stars); } showStars(); }
const screens = ['home', 'wave', 'sonar', 'doppler', 'quiz'];
const starts = { wave: startWave, sonar: startSonar, doppler: startDoppler, quiz: startQuiz };
function go(id) {
  stopDrive();
  for (const s of screens) $(s).hidden = s !== id;
  $('back').hidden = id === 'home';
  window.scrollTo(0, 0);
  if (starts[id]) { sk('round_start'); sk('level', screens.indexOf(id)); starts[id](); }
}
document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => { audio(); go(b.dataset.go); }));
$('back').addEventListener('click', () => go('home'));
function feedback(el, ok, html) { el.className = 'feedback ' + (ok ? 'ok' : 'no'); el.innerHTML = html; ok ? right() : wrong(); }

// ---------- 1. waves: frequency, hertz, amplitude ----------
const fOf = (v) => 20 * Math.pow(100, v / 1000);           // slider 0–1000 → 20–2000 Hz, on a log scale like the ear
const vOf = (f) => Math.round(1000 * Math.log(f / 20) / Math.log(100));
const WAVE_TASKS = [
  { text: 'Ställ in frekvensen på <b>440 Hz</b> – A-tonen som en orkester stämmer efter.', ok: (f) => Math.abs(f - 440) <= 12,
    tip: (f) => (f < 440 ? 'För lågt – dra frekvensen åt höger.' : 'För högt – dra åt vänster.'), why: '440 Hz betyder att luften svänger fram och tillbaka 440 gånger per sekund.' },
  { text: 'Gör ljudet <b>starkare</b> – men behåll samma tonhöjd.', ok: (f, a, s) => a >= s.a + 25 && Math.abs(f - s.f) / s.f < 0.04,
    tip: (f, a, s) => (Math.abs(f - s.f) / s.f >= 0.04 ? 'Tonhöjden ändrades – rör bara amplituden.' : 'Dra amplituden mycket högre.'),
    why: 'Amplituden är hur stort utslaget är. Större amplitud = starkare ljud. Tonhöjden bestäms bara av frekvensen.' },
  { text: 'Hitta en ton där <b>en svängning tar 5 millisekunder</b> (perioden T = 5 ms).', ok: (f) => Math.abs(f - 200) <= 8,
    tip: (f) => `Nu är perioden ${fmt(1000 / f, 1)} ms. ${f < 200 ? 'Kortare period = högre frekvens.' : 'Längre period = lägre frekvens.'}`, why: 'f = 1 / T = 1 / 0,005 s = 200 Hz.' },
  { text: 'Gör en ton vars <b>våglängd i luft är 1 meter</b>. Ljudet går 340 m/s.', ok: (f) => Math.abs(f - 340) <= 12,
    tip: (f) => `Nu är våglängden ${fmt(340 / f, 2)} m. Använd v = f · λ.`, why: 'λ = v / f, så f = v / λ = 340 / 1 = 340 Hz.' },
  { text: 'Spela en ton som är <b>en oktav högre än 220 Hz</b>.', ok: (f) => Math.abs(f - 440) <= 12,
    tip: () => 'En oktav högre = dubbla frekvensen.', why: 'En oktav upp är dubbla frekvensen: 2 · 220 = 440 Hz.' },
];
let wave = { i: 0, got: 0, s: null };
function waveState() { return { f: fOf(+$('freq').value), a: +$('amp').value }; }
function startWave() { wave = { i: 0, got: 0, s: null }; $('freq').value = vOf(150); $('amp').value = 40; setWaveTask(); drawScope(); }
function setWaveTask() {
  const t = WAVE_TASKS[wave.i]; $('wave-task').innerHTML = `<b>${wave.i + 1}/${WAVE_TASKS.length}</b> ${t.text}`;
  wave.s = waveState(); $('wave-fb').textContent = ''; $('wave-check').textContent = 'Klar!';
}
function drawScope() {
  const c = $('scope'); const g = c.getContext('2d'); const { f, a } = waveState(); const W = c.width; const H = c.height; const ms = 20;
  g.clearRect(0, 0, W, H); g.strokeStyle = '#1f3d57'; g.lineWidth = 1;
  for (let x = 0; x <= W; x += W / 10) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();
  g.strokeStyle = '#7fe0ff'; g.lineWidth = 4; g.beginPath();
  for (let x = 0; x <= W; x++) { const t = (x / W) * ms / 1000; const y = H / 2 - (a / 100) * (H / 2 - 12) * Math.sin(2 * Math.PI * f * t); x ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.stroke(); g.fillStyle = '#9fb7c9'; g.font = '20px system-ui'; g.fillText('20 ms', W - 70, H - 10);
  $('f-out').textContent = `${fmt(f)} Hz`; $('a-out').textContent = `${a} %`;
  $('wave-read').innerHTML = `<span>f = ${fmt(f)} Hz</span><span>${fmt(f)} svängningar per sekund</span><span>T = ${fmt(1000 / f, 2)} ms</span><span>λ = ${fmt(340 / f, 2)} m i luft</span>`;
}
$('freq').addEventListener('input', drawScope); $('amp').addEventListener('input', drawScope);
$('play-tone').addEventListener('click', () => { const { f, a } = waveState(); tone(f, 0.05 + 0.35 * (a / 100) ** 2, 1.2); });
$('wave-check').addEventListener('click', () => {
  if (wave.i >= WAVE_TASKS.length) { go('home'); return; }
  const t = WAVE_TASKS[wave.i]; const { f, a } = waveState();
  if (t.ok(f, a, wave.s)) {
    wave.got++; wave.i++; feedback($('wave-fb'), true, `Rätt! ${t.why}`);
    if (wave.i < WAVE_TASKS.length) setTimeout(setWaveTask, 2200);
    else { best('wave', wave.got); sk('round_done', Math.round(100 * wave.got / WAVE_TASKS.length)); $('wave-check').textContent = 'Till stationerna'; }
  } else feedback($('wave-fb'), false, `Inte än. ${t.tip(f, a, wave.s)}`);
});

// ---------- 2. sonar: echo, depth, speed of sound in water ----------
let sonar = { i: 0, got: 0, depth: 0, t: 0, pinged: false, tries: 0, anim: 0 };
const SONAR_ROUNDS = 3;
function startSonar() { sonar = { i: 0, got: 0 }; newDepth(); }
function newDepth() {
  const t = [0.4, 0.6, 0.8, 1.2, 1.6, 2.0, 2.4, 3.2, 4.0][Math.floor(Math.random() * 9)];
  Object.assign(sonar, { t, depth: 750 * t, pinged: false, tries: 0 });
  $('echo-time').textContent = 'Tid fram och tillbaka: –'; $('depth').value = ''; $('sonar-fb').textContent = ''; $('sonar-hint').textContent = '';
  $('sonar-check').textContent = 'Svara'; drawSea(-1);
}
function drawSea(p) {   // p: where the ping is, 0 → 1 → 2 (down and back up); -1 = no ping
  const c = $('sea'); const g = c.getContext('2d'); const W = c.width; const H = c.height; const top = H * 0.18; const floor = H - 30;
  g.clearRect(0, 0, W, H);
  g.fillStyle = '#6b5a3c'; g.beginPath(); g.moveTo(0, floor); for (let x = 0; x <= W; x += 40) g.lineTo(x, floor - 8 * Math.sin(x / 70)); g.lineTo(W, H); g.lineTo(0, H); g.fill();
  g.font = '54px system-ui'; g.textAlign = 'center'; g.fillText('🚢', W / 2, top + 8);
  g.font = '30px system-ui'; g.fillText('🐟', W * 0.22, H * 0.55); g.fillText('🐠', W * 0.78, H * 0.7);
  g.fillStyle = '#ffffffcc'; g.font = '20px system-ui'; g.textAlign = 'left'; g.fillText(sonar.pinged ? 'djup = ?' : '', W / 2 + 20, (top + floor) / 2);
  if (p >= 0) {
    const y = p <= 1 ? top + 14 + (floor - top - 20) * p : floor - 6 - (floor - top - 20) * (p - 1);
    g.strokeStyle = p <= 1 ? '#7fe0ff' : '#ffd166'; g.lineWidth = 4;
    for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(W / 2, y + (p <= 1 ? -k * 10 : k * 10), 26 - k * 6, p <= 1 ? 0.15 * Math.PI : 1.15 * Math.PI, p <= 1 ? 0.85 * Math.PI : 1.85 * Math.PI); g.stroke(); }
  }
}
$('ping').addEventListener('click', () => {
  cancelAnimationFrame(sonar.anim); audio(); tone(1200, 0.18, 0.15);
  const ms = 900 + 450 * sonar.t; const t0 = performance.now(); $('echo-time').textContent = 'Tid fram och tillbaka: …';
  const step = (now) => { const p = Math.min(2, 2 * (now - t0) / ms); drawSea(p);
    if (p < 2) sonar.anim = requestAnimationFrame(step);
    else { tone(1200, 0.08, 0.15); sonar.pinged = true; drawSea(-1); $('echo-time').textContent = `Tid fram och tillbaka: ${fmt(sonar.t, 2)} s`; } };
  sonar.anim = requestAnimationFrame(step);
});
$('sonar-check').addEventListener('click', () => {
  if (sonar.i >= SONAR_ROUNDS) { go('home'); return; }
  if ($('sonar-check').textContent === 'Nästa havsbotten') { newDepth(); return; }
  if (!sonar.pinged) { feedback($('sonar-fb'), false, 'Skicka en ping först, så får du tiden.'); return; }
  const v = parseFloat(String($('depth').value).replace(',', '.'));
  if (!Number.isFinite(v)) { feedback($('sonar-fb'), false, 'Skriv djupet i meter.'); return; }
  const calc = `Ljudet går ner <i>och</i> upp: sträcka = 1500 m/s · ${fmt(sonar.t, 2)} s = ${fmt(1500 * sonar.t)} m. Djupet är hälften: <b>${fmt(sonar.depth)} m</b>.`;
  if (Math.abs(v - sonar.depth) <= sonar.depth * 0.03) {
    if (!sonar.tries) sonar.got++; sonar.i++; feedback($('sonar-fb'), true, `Rätt! ${calc}`);
    if (sonar.i < SONAR_ROUNDS) $('sonar-check').textContent = 'Nästa havsbotten';
    else { best('sonar', sonar.got); sk('round_done', Math.round(100 * sonar.got / SONAR_ROUNDS)); $('sonar-check').textContent = 'Till stationerna'; }
  } else {
    sonar.tries++; sk('hint');
    if (Math.abs(v - 1500 * sonar.t) < 1) feedback($('sonar-fb'), false, 'Nästan! Det där är hela vägen ner <i>och</i> upp igen. Hur djupt är det då?');
    else feedback($('sonar-fb'), false, sonar.tries > 1 ? `Så här: ${calc}` : 'Inte riktigt. Tänk: sträcka = fart · tid.');
    $('sonar-hint').textContent = 'Ekolod, fladdermöss och ultraljud på sjukhus fungerar likadant: mät tiden tills ekot kommer tillbaka.';
  }
});

// ---------- 3. the Doppler effect ----------
const DOP = [
  { q: 'Tryck på <b>Kör förbi</b> och lyssna. Vad händer med tonhöjden när ambulansen passerar dig?', a: ['Den går från högre till lägre', 'Den går från lägre till högre', 'Den är samma hela tiden'],
    why: 'När bilen kommer mot dig hör du en högre frekvens än sirenen sänder. När den åker ifrån dig blir frekvensen lägre.' },
  { q: 'Varför låter sirenen högre (ljusare) när den kommer mot dig?', a: ['Vågtopparna trycks ihop – fler når örat per sekund, så frekvensen blir högre', 'Ljudet går fortare när bilen kör fort', 'Amplituden blir större när bilen kommer närmare'],
    why: 'Bilen hinner fram en bit mellan varje vågtopp, så topparna kommer tätare. Ljudets fart i luften är densamma – det är frekvensen som ändras.' },
  { q: 'Dra upp farten och kör förbi igen. Vad händer med <b>skillnaden</b> i tonhöjd?', a: ['Skillnaden blir större', 'Skillnaden blir mindre', 'Ingenting – farten spelar ingen roll'],
    why: 'Ju fortare källan rör sig, desto mer trycks vågorna ihop framför den och dras isär bakom den.' },
  { q: 'Hör ambulansföraren att tonen ändras?', a: ['Nej – föraren rör sig med sirenen, så tonen är densamma', 'Ja, precis som du', 'Ja, men tvärtom'],
    why: 'Dopplereffekten kräver att källan och den som lyssnar rör sig i förhållande till varandra.' },
  { q: 'Var används dopplereffekten?', a: ['I polisens fartradar och i ultraljud som mäter blodflöde', 'I mikrovågsugnar', 'När ett ekolod mäter djupet'],
    why: 'Radarn och ultraljudet skickar ut vågor och mäter hur mycket frekvensen ändrats när de studsat mot något som rör sig.' },
];
let dop = { i: 0, got: 0, missed: false, driving: null };
function startDoppler() { dop = { i: 0, got: 0, missed: false, driving: null }; showDop(); drawRoad(-1); }
function showDop() {
  const t = DOP[dop.i]; $('dop-task').innerHTML = `<b>${dop.i + 1}/${DOP.length}</b> ${t.q}`; $('dop-fb').textContent = ''; dop.missed = false;
  const box = $('dop-choices'); box.innerHTML = '';
  for (const text of shuffle(t.a)) { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.onclick = () => answerDop(b, text === t.a[0]); box.append(b); }
}
function answerDop(btn, ok) {
  if (btn.classList.contains('right')) return;
  if (ok) {
    btn.classList.add('right'); if (!dop.missed) dop.got++; feedback($('dop-fb'), true, `Rätt! ${DOP[dop.i].why}`); dop.i++;
    setTimeout(() => { if (dop.i < DOP.length) showDop(); else { best('doppler', dop.got); sk('round_done', Math.round(100 * dop.got / DOP.length));
      $('dop-task').innerHTML = `Klart! Du fick ${dop.got} av ${DOP.length} på första försöket.`; $('dop-choices').innerHTML = ''; } }, 2600);
  } else { btn.classList.add('wrong'); dop.missed = true; sk('hint'); feedback($('dop-fb'), false, 'Inte riktigt – kör förbi och lyssna en gång till.'); }
}
function drawRoad(x) {   // x: the ambulance's position in metres, listener at 0; -1000 = not shown
  const c = $('road'); const g = c.getContext('2d'); const W = c.width; const H = c.height; const scale = W / 240;
  g.clearRect(0, 0, W, H); g.strokeStyle = '#fff'; g.setLineDash([24, 18]); g.lineWidth = 4; g.beginPath(); g.moveTo(0, H * 0.75); g.lineTo(W, H * 0.75); g.stroke(); g.setLineDash([]);
  g.font = '46px system-ui'; g.textAlign = 'center'; g.fillText('🧍', W / 2, H * 0.58); g.font = '16px system-ui'; g.fillStyle = '#13283d'; g.fillText('du', W / 2, H * 0.58 + 18);
  if (x > -1000) { g.save(); g.translate(W / 2 + x * scale, H * 0.8); g.scale(-1, 1); g.font = '54px system-ui'; g.fillText('🚑', 0, 0); g.restore();
    g.strokeStyle = '#ff7a3d88'; g.lineWidth = 2; for (let k = 1; k <= 4; k++) { g.beginPath(); g.arc(W / 2 + x * scale, H * 0.72, k * 22, 0, 2 * Math.PI); g.stroke(); } }
  const v = +$('speed').value; $('v-out').textContent = `${v} m/s (${Math.round(v * 3.6)} km/h)`;
}
$('speed').addEventListener('input', () => { if (!dop.driving) drawRoad(-1000); });
function stopDrive() { if (dop.driving) { cancelAnimationFrame(dop.driving.raf); try { dop.driving.o.stop(); } catch { /* stopped */ } dop.driving = null; } }
$('drive').addEventListener('click', () => {
  stopDrive(); const v = +$('speed').value; const f0 = 700; const c = 340; const d = 8; const x0 = -120; const t0 = performance.now(); const dur = (240 / v) * 1000;
  let o = null; let g = null;
  if (soundOn && audio()) { o = ctx.createOscillator(); g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f0; g.gain.value = 0; o.connect(g).connect(ctx.destination); o.start(); }
  const step = (now) => {
    const t = (now - t0) / 1000; const x = x0 + v * t; const r = Math.hypot(x, d); const toward = -x / r;   // the part of the speed that comes towards you
    const wobble = 1 + 0.04 * Math.sin(t * 2 * Math.PI * 2.5);                                            // the siren goes up and down a little
    if (o) { o.frequency.setTargetAtTime(f0 * wobble * c / (c - v * toward), ctx.currentTime, 0.015); g.gain.setTargetAtTime(Math.min(0.35, 6 / r), ctx.currentTime, 0.03); }
    drawRoad(x);
    if (now - t0 < dur) dop.driving.raf = requestAnimationFrame(step);
    else { if (o) { g.gain.setTargetAtTime(0, ctx.currentTime, 0.05); setTimeout(() => { try { o.stop(); } catch { /* stopped */ } }, 300); } dop.driving = null; drawRoad(-1000); }
  };
  dop.driving = { o, raf: requestAnimationFrame(step) };
});

// ---------- 4. test practice ----------
const BANK = [
  ['Hur uppstår ljud?', 'Något svänger (vibrerar) och sätter luften i rörelse', 'Ljus träffar örat', 'Luften blir varmare', 'Ett ljud uppstår i hjärnan', 'En sträng, ett stämband eller ett högtalarmembran svänger och trycker ihop luften i förtätningar och förtunningar.'],
  ['Vilken sorts våg är ljud i luft?', 'Longitudinell – förtätningar och förtunningar', 'Transversell – som vågor på vatten', 'Elektromagnetisk – som ljus', 'Ljud är ingen våg', 'Luftmolekylerna svänger fram och tillbaka i samma riktning som ljudet går.'],
  ['Varför hörs inget ljud i rymden?', 'Där finns inga molekyler som kan föra ljudet vidare', 'Det är för kallt', 'Ljudet går för fort', 'Rymden är för stor', 'Ljud behöver ett medium – gas, vätska eller fast ämne. I vakuum finns inget som kan svänga.'],
  ['Var går ljudet snabbast?', 'I stål', 'I vatten', 'I luft', 'Lika fort överallt', 'Luft ca 340 m/s, vatten ca 1 500 m/s, stål ca 5 000 m/s. Ju tätare partiklarna sitter ihop, desto snabbare.'],
  ['Vad betyder 1 Hz?', 'En svängning per sekund', 'En meter per sekund', 'En decibel', 'En svängning per minut', 'Hertz (Hz) är enheten för frekvens: antal svängningar per sekund.'],
  ['Vad bestämmer tonhöjden?', 'Frekvensen', 'Amplituden', 'Ljudets fart', 'Hur långt bort man står', 'Hög frekvens = ljus ton, låg frekvens = mörk ton.'],
  ['Vad bestämmer hur starkt ett ljud är?', 'Amplituden', 'Frekvensen', 'Våglängden', 'Perioden', 'Större amplitud = större tryckskillnader = starkare ljud. Ljudnivån mäts i decibel (dB).'],
  ['Vilka frekvenser kan en ung människa höra?', 'Ungefär 20 – 20 000 Hz', 'Ungefär 2 – 200 Hz', 'Ungefär 200 – 200 000 Hz', 'Alla frekvenser', 'Under 20 Hz kallas infraljud, över 20 000 Hz ultraljud. Med åldern försvinner de högsta tonerna först.'],
  ['Vad är ultraljud?', 'Ljud med högre frekvens än vi kan höra', 'Väldigt starkt ljud', 'Ljud som går fortare än vanligt', 'Ljud under 20 Hz', 'Ultraljud är över 20 000 Hz. Fladdermöss, delfiner och sjukhusens ultraljud använder det.'],
  ['En ton har frekvensen 170 Hz. Ljudet går 340 m/s. Hur lång är våglängden?', '2 m', '0,5 m', '170 m', '57 800 m', 'λ = v / f = 340 / 170 = 2 m.'],
  ['Du ropar mot en klippvägg och hör ekot efter 2 s. Hur långt bort är väggen? (340 m/s)', '340 m', '680 m', '170 m', '2 m', 'Ljudet går 340 · 2 = 680 m fram och tillbaka. Väggen är hälften så långt bort: 340 m.'],
  ['Vad händer med våglängden om frekvensen dubblas (samma fart)?', 'Den halveras', 'Den dubblas', 'Den blir oförändrad', 'Den blir fyra gånger längre', 'v = f · λ. Om f blir dubbelt så stor och v är densamma måste λ bli hälften så stor.'],
  ['Hur fungerar ett ekolod?', 'Det mäter tiden tills ett ljud studsat mot botten och kommit tillbaka', 'Det mäter hur kallt vattnet är', 'Det lyser med en lampa mot botten', 'Det mäter vattnets tryck', 'Djup = (ljudets fart i vatten · tiden) / 2.'],
  ['En ambulans kör mot dig. Vad hör du?', 'En högre ton än sirenen egentligen har', 'En lägre ton', 'Samma ton som föraren hör', 'Ingen ton alls', 'Dopplereffekten: vågorna trycks ihop framför ambulansen, så frekvensen blir högre.'],
  ['Vilken period har en ton på 500 Hz?', '2 ms', '0,5 s', '500 ms', '5 ms', 'T = 1 / f = 1 / 500 s = 0,002 s = 2 ms.'],
  ['Ljudnivån ökar med 10 dB. Vad händer?', 'Ljudintensiteten blir ungefär tio gånger större', 'Ljudet blir dubbelt så högfrekvent', 'Ljudet går fortare', 'Ingenting märkbart', 'Decibelskalan är logaritmisk: +10 dB = tio gånger mer energi. Vi upplever det som ungefär dubbelt så starkt.'],
];
let quiz = { qs: [], i: 0, got: 0, missed: false };
function startQuiz() { quiz = { qs: shuffle(BANK).slice(0, 10), i: 0, got: 0, missed: false }; showQ(); }
function showQ() {
  const [q, ...rest] = quiz.qs[quiz.i]; const answers = rest.slice(0, 4); const why = rest[4];
  $('q-count').textContent = `${quiz.i + 1}/10`; $('q-text').textContent = q; $('q-fb').textContent = ''; $('q-next').hidden = true; quiz.missed = false;
  const box = $('q-choices'); box.innerHTML = '';
  for (const a of shuffle(answers)) { const b = document.createElement('button'); b.type = 'button'; b.textContent = a;
    b.onclick = () => { if ($('q-next').hidden === false) return;
      if (a === answers[0]) { b.classList.add('right'); if (!quiz.missed) quiz.got++; feedback($('q-fb'), true, `Rätt! ${why}`); $('q-next').hidden = false; $('q-next').textContent = quiz.i < 9 ? 'Nästa fråga' : 'Se resultatet'; }
      else { b.classList.add('wrong'); quiz.missed = true; sk('hint'); feedback($('q-fb'), false, 'Inte riktigt. Prova igen!'); } };
    box.append(b); }
}
$('q-next').addEventListener('click', () => {
  if (quiz.i === 10) { startQuiz(); sk('round_start'); return; }          // after the result: a new round, new questions
  if (quiz.i < 9) { quiz.i++; showQ(); return; }
  best('quiz', quiz.got); sk('round_done', quiz.got * 10); quiz.i = 10;
  $('q-count').textContent = '';
  $('q-text').textContent = `${quiz.got} av 10 rätt på första försöket. ${quiz.got >= 8 ? 'Du är redo för provet! 🎉' : quiz.got >= 5 ? 'Bra! Kör en gång till – frågorna blandas.' : 'Gå igenom stationerna och prova sedan igen.'}`;
  $('q-choices').innerHTML = ''; $('q-fb').textContent = ''; $('q-next').textContent = 'Ny omgång';
});

showStars();
