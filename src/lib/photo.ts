import type { Part } from './diff.ts';

interface Run { text: string; font: string; hot: boolean }
interface Placed extends Run { x: number }

const TITLE = '늙크크 번역기';

/** 번역 결과를 지금 말투의 색과 글꼴로 그린 사진. source가 비어 있으면 결과만 그린다. */
export async function drawPhoto(source: string, parts: Part[]): Promise<HTMLCanvasElement> {
  const css = getComputedStyle(document.documentElement), v = (name: string) => css.getPropertyValue(name).trim();
  const W = 1080, PAD = 64, IN = 48, inner = W - PAD * 2 - IN * 2;
  const result = parts.map(p => p.text).join(''), len = result.length;
  const big = len < 60 ? 64 : len < 140 ? 52 : len < 400 ? 42 : 32, small = Math.min(36, big);
  const F = { head: `400 60px ${v('--head')}`, src: `400 ${small}px ${v('--body')}`, out: `400 ${big}px ${v('--body')}`, hot: `700 ${big}px ${v('--body')}` };
  // 글꼴이 늦게 와도 4초 넘게 기다리지 않는다
  const fonts = Promise.all(Object.values(F).map(f => document.fonts.load(f, TITLE + source + result))).catch(() => {});
  await Promise.race([fonts, new Promise(ok => setTimeout(ok, 4000))]);
  const cv = document.createElement('canvas'), g = cv.getContext('2d')!;

  // 어절 단위로 줄을 나누고, 한 줄보다 긴 어절만 글자 단위로 자른다
  function wrap(runs: Run[]) {
    const lines: Placed[][] = [[]];
    let x = 0;
    const put = (text: string, font: string, hot: boolean) => { const w = g.measureText(text).width; lines[lines.length - 1].push({ text, x, font, hot }); x += w; };
    const br = () => { lines.push([]); x = 0; };
    for (const { text, font, hot } of runs) for (const tok of text.split(/(\n|[^\S\n]+)/)) {
      if (!tok) continue;
      g.font = font;
      if (tok === '\n') { br(); continue; }
      if (/^\s+$/.test(tok)) { if (x) put(' ', font, hot); continue; }
      if (x && x + g.measureText(tok).width > inner) br();
      if (g.measureText(tok).width <= inner) { put(tok, font, hot); continue; }
      for (const ch of tok) { if (x + g.measureText(ch).width > inner) br(); put(ch, font, hot); }
    }
    return lines;
  }
  const A = source ? wrap([{ text: source, font: F.src, hot: false }]) : [];
  const B = wrap(parts.map(p => ({ text: p.text.replace(/\r/g, ''), font: p.changed ? F.hot : F.out, hot: p.changed })));
  const la = small * 1.6, lb = big * 1.55, ha = A.length ? A.length * la + IN * 1.4 : 0, hb = B.length * lb + IN * 2, top = PAD + 60 + 44;
  const H = Math.ceil(top + (ha ? ha + 28 : 0) + hb + PAD), k = Math.min(1, 14000 / H);  // iOS 캔버스 크기 제한
  cv.width = Math.round(W * k); cv.height = Math.round(H * k); g.scale(k, k);

  const box = (y: number, h: number) => {
    g.beginPath();
    // roundRect가 없는 옛 브라우저에서는 각진 칸으로 그린다
    if ('roundRect' in g) g.roundRect(PAD, y, W - PAD * 2, h, parseFloat(v('--radius')) ? 28 : 0);
    else (g as CanvasRenderingContext2D).rect(PAD, y, W - PAD * 2, h);
  };
  const write = (lines: Placed[][], y: number, lh: number) => lines.forEach((line, i) => line.forEach(s => {
    g.font = s.font; g.fillStyle = v(s.hot ? '--mark' : '--ink'); g.fillText(s.text, PAD + IN + s.x, y + lh * (i + .5));
  }));
  g.fillStyle = v('--bg'); g.fillRect(0, 0, W, H);
  g.textBaseline = 'middle'; g.fillStyle = v('--ink'); g.font = F.head; g.fillText(TITLE, PAD, PAD + 30);
  g.lineWidth = 5; g.strokeStyle = v('--line');
  let y = top;
  if (ha) { box(y, ha); g.stroke(); write(A, y + IN * .7, la); y += ha + 28; }
  box(y, hb); g.fillStyle = v('--panel'); g.fill(); g.stroke(); write(B, y + IN, lb);
  return cv;
}
