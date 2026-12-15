/** "1 dia", "2 dias" — e o verbo "falta/faltam" que acompanha. */
export const dias = (n: number) => `${n} ${n === 1 ? "dia" : "dias"}`;
export const faltam = (n: number) => (n === 1 ? `falta ${n}` : `faltam ${n}`);
