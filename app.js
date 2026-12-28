import { durata } from './caso.js';
import { ticchetta, esplodi, ferma } from './suoni.js';

const $ = id => document.getElementById(id);
const COLORI = { ferma: '#ffc629', accesa: '#ff8a1f', scoppiata: '#d92b1c' };
let stato = 'ferma', miccia, pressione, schermo;

function vai(nuovo, testo) {
  stato = document.body.dataset.stato = nuovo;
  document.querySelector('meta[name=theme-color]').content = COLORI[nuovo];
  $('testo').textContent = testo;
}

// tiene acceso lo schermo durante il giro
async function tieniAcceso() {
  if (schermo && !schermo.released) return;
  try {
    const s = await navigator.wakeLock.request('screen');
    if (stato === 'ferma') s.release(); else schermo = s;
  } catch { /* iPhone vecchi o batteria scarica: il gioco va avanti lo stesso */ }
}

function accendi() {
  if (stato === 'accesa') return;
  ticchetta();
  vai('accesa', 'Passala!');
  tieniAcceso();
  miccia = setTimeout(scoppia, durata() * 1000);
}

function scoppia() {
  esplodi();
  vai('scoppiata', 'Chi ce l’ha in mano perde il giro');
  // per un attimo il pulsante non risponde, così un dito già sullo schermo non la riaccende
  $('riaccendi').disabled = true;
  setTimeout(() => { $('riaccendi').disabled = false; }, 1500);
}

function spegni(testo) {
  clearTimeout(miccia);
  lascia();
  ferma();
  if (schermo) { schermo.release(); schermo = null; }
  vai('ferma', testo);
}

function premi() {
  lascia();
  $('spegni').classList.add('premuto');
  pressione = setTimeout(() => spegni('Spenta. Tocca la bomba per riaccenderla'), 2000);
}
function lascia() {
  clearTimeout(pressione);
  $('spegni').classList.remove('premuto');
}

$('bomba').addEventListener('click', () => { if (stato === 'ferma') accendi(); });
$('riaccendi').addEventListener('click', accendi);
$('spegni').addEventListener('pointerdown', premi);
for (const e of ['pointerup', 'pointercancel', 'pointerleave']) $('spegni').addEventListener(e, lascia);
document.addEventListener('contextmenu', e => e.preventDefault());

document.addEventListener('visibilitychange', () => {
  if (document.hidden && stato === 'accesa') spegni('Giro annullato: sei uscito dall’app');
});

if ('serviceWorker' in navigator) {
  const avevaGia = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
  // versione nuova: ricarico solo a bomba spenta, mai a metà giro
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (avevaGia && stato === 'ferma') location.reload(); });
}
