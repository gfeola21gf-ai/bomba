// I suoni sono calcolati qui, numero per numero: nessun file da scaricare, funzionano senza rete.
let ctx, ticchettio, scoppio, inCorso;

// porta il suono al volume massimo senza distorcerlo
function buffer(secondi, onda) {
  const hz = ctx.sampleRate, b = ctx.createBuffer(1, Math.ceil(secondi * hz), hz), d = b.getChannelData(0);
  let picco = 0;
  for (let i = 0; i < d.length; i++) { d[i] = onda(i / hz, hz); picco = Math.max(picco, Math.abs(d[i])); }
  for (let i = 0; i < d.length; i++) d[i] *= 0.95 / picco;
  return b;
}

const rumore = () => Math.random() * 2 - 1;

// un secondo esatto, «tic» all'inizio e «tac» a metà, da ripetere uguale all'infinito
function creaTicchettio() {
  return buffer(1, t => {
    const tac = t >= 0.5, u = tac ? t - 0.5 : t, nota = tac ? 1500 : 2100;
    if (u > 0.09) return 0;
    return Math.sin(2 * Math.PI * nota * u) * Math.exp(-u * 70)
      + 0.5 * Math.sin(2 * Math.PI * nota * 2.7 * u) * Math.exp(-u * 130)
      + 0.7 * rumore() * Math.exp(-u * 400);
  });
}

function creaScoppio() {
  let basso = 0, fase = 0;
  return buffer(2.8, (t, hz) => {
    const taglio = 250 + 6000 * Math.exp(-t * 5);
    basso += (1 - Math.exp(-2 * Math.PI * taglio / hz)) * (rumore() - basso);
    fase += 2 * Math.PI * (45 + 130 * Math.exp(-t * 9)) / hz;
    const fine = Math.min(1, (2.8 - t) / 0.4);
    return Math.tanh(5 * (basso * 1.6 + 0.6 * Math.sin(fase)) * Math.exp(-t * 1.7)) * fine;
  });
}

function suona(b, ripeti) {
  ferma();
  inCorso = ctx.createBufferSource();
  inCorso.buffer = b;
  inCorso.loop = ripeti;
  inCorso.connect(ctx.destination);
  inCorso.start();
}

export function ferma() {
  if (inCorso) { inCorso.stop(); inCorso.disconnect(); inCorso = null; }
}

// va chiamata durante un tocco: iPhone permette il suono solo così
export function ticchetta() {
  // «playback» = come la musica: si sente anche con l'iPhone in silenzioso
  if (navigator.audioSession) navigator.audioSession.type = 'playback';
  if (!ctx || ctx.state !== 'running') {
    if (ctx) { ferma(); ctx.close(); }
    ctx = new AudioContext();
    ctx.resume();
    ticchettio = creaTicchettio();
    scoppio = creaScoppio();
  }
  suona(ticchettio, true);
}

export function esplodi() { suona(scoppio, false); }
