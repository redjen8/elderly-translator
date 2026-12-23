export interface Part { text: string; changed: boolean }

/** 결과를 어절로 나누고, 원문에 없던 어절을 표시한다. */
export function diffWords(before: string, after: string): Part[] {
  const x = before.split(/\s+/).filter(Boolean), y = after.split(/(\s+)/), w = y.filter((_, i) => i % 2 === 0);
  const L = Array.from({ length: x.length + 1 }, () => new Uint16Array(w.length + 1));
  for (let i = x.length; i--;) for (let j = w.length; j--;) L[i][j] = x[i] === w[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const same = new Set<number>();
  let i = 0, j = 0;
  while (i < x.length && j < w.length) {
    if (x[i] === w[j]) { same.add(j); i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) i++;
    else j++;
  }
  return y.map((text, k) => ({ text, changed: k % 2 === 0 && text !== '' && !same.has(k / 2) }));
}
