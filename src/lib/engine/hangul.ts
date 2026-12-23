// ---------- 한글 음절 ----------
export const J = { ㄴ: 4, ㄹ: 8, ㅁ: 16, ㅂ: 17, ㅆ: 20, ㅎ: 27, ㄷ: 7, ㅅ: 19 };
export const isH = (c: string) => c >= '가' && c <= '힣';
export const dec = (c: string): [number, number, number] => { const n = c.charCodeAt(0) - 0xac00; return [Math.floor(n / 588), Math.floor(n / 28) % 21, n % 28]; };
export const com = (a: number, b: number, c: number) => String.fromCharCode(0xac00 + a * 588 + b * 28 + c);
export const last = (s: string) => s[s.length - 1] || '';
export const jong = (s: string) => isH(last(s)) ? dec(last(s))[2] : 0;
export const setJ = (s: string, j: number) => { const [a, b] = dec(last(s)); return s.slice(0, -1) + com(a, b, j); };
export const words = (s: string) => s.trim().split(/\s+/);
