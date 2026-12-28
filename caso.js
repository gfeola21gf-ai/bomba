// La casualità della bomba: una durata qualsiasi fra 10 e 60 secondi, tutte con la stessa probabilità.
// Usa il generatore di numeri casuali di sicurezza del telefono, quello delle password: non si può prevedere.
export const MIN = 10, MAX = 60; // secondi

export function durata() {
  const n = new Uint32Array(1);
  crypto.getRandomValues(n);
  return MIN + (n[0] / 2 ** 32) * (MAX - MIN);
}
