import { J, jong, setJ } from './hangul.ts';
import { THANKS, WH } from './patterns.ts';
import { V, dropL, eu, hae, restoreL, word } from './stems.ts';
import type { Clause, Context, Era, Level, Parsed, Pick, Stem } from './types.ts';

// ---------- 어미 붙이기 ----------
export const ida = (n: string) => jong(n) ? '이' : '';
export const plain = (o: Stem): string => o.pos === 'c' ? o.s + (o.s.endsWith('아니') ? '' : ida(o.s)) + '다'
  : o.pos !== 'v' ? o.s + '다'
  : jong(o.s) && jong(o.s) !== J.ㄹ ? o.s + '는다' : setJ(o.s, J.ㄴ) + '다';
const quote = (o: Stem) => o.pos === 'c' ? plain(o).slice(0, -1) + '라' : plain(o);          // 간다 / 좋다 / 학생이라
const guman = (o: Stem) => o.pos === 'v' ? dropL(o.s) + '는구먼' : o.pos === 'c' ? plain(o).slice(0, -1) + '구먼' : o.s + '구먼';
const nega = (o: Stem) => o.pos === 'v' || o.pos === 'p' ? dropL(o.s) + '는가' : o.pos === 'c' ? (/(아니|뭐|거)$/.test(o.s) ? setJ(o.s, J.ㄴ) : o.s + '인') + '가' : setJ(eu(o.s), J.ㄴ) + '가';
const mnida = (o: Stem, j: number, tail: string) => o.pos === 'c' ? (o.s.endsWith('아니') ? setJ(o.s, j) : /(^|\s)(거|뭐)$/.test(o.s) ? setJ(o.s, j) : o.s + setJ('이', j)) + tail
  : jong(o.s) && jong(o.s) !== J.ㄹ ? o.s + (j === J.ㅁ ? '슴' : '습') + tail : setJ(o.s, j) + tail;
const ne = (o: Stem) => o.pos === 'c' ? plain(o).slice(0, -1) + '네' : dropL(o.s) + '네';

// 들뜬 반말: 높임말도 반말로 바꾼다
const bare = (s: string) => {                                   // 앉으(세요) → 앉, 도우(세요) → 돕
  const w = word(s), head = s.slice(0, s.length - w.length);
  if (/(^|지\s*)마$/.test(w)) return s.slice(0, -1) + '말';
  if (w === '드') return head + '먹';
  if (w === '주무') return head + '자';
  const b = /우$/.test(w) && w.length > 1 && !V.includes(w) ? setJ(w.slice(0, -1), J.ㅂ) : '';
  if (V.includes(b)) return head + b;
  return /으$/.test(w) && jong(w.slice(0, -1)) ? s.slice(0, -1) : restoreL(s);
};
const nya = (o: Stem) => o.pos === 'c' ? (/(^|\s)(뭐|거)$/.test(o.s) ? o.s : plain(o).slice(0, -1)) + '냐' : dropL(o.s) + '냐';
const inde = (o: Stem) => o.pos === 'c' ? (/(아니|뭐|거)$/.test(o.s) ? setJ(o.s, J.ㄴ) : o.s + '인') + '데' : o.pos === 'a' ? setJ(eu(o.s), J.ㄴ) + '데' : dropL(o.s) + '는데';
function mixEnding(p: Parsed, lv: Level, pick: Pick, { me, q }: Context): string {
  if (p.kind === 'tail') {
    const b = p.cut, cut = (n: number) => b.slice(0, -n), together = lv > 1 && /같이|함께|우리/.test(b) && !WH.test(b);
    switch (p.tag) {
      case '군요': return cut(2) + '구나~!';
      case '구나': return b.replace(/군$/, '구나') + '~!';
      case '지요': return b.replace(/죠$|지요$/, '지') + '~!';
      case '네요': case '거든요': case '게요': return cut(1) + '~!';
      case '데요': return cut(1) + ' 말이야~!';
      case '데': return b + ' 말이야~!';
      case '까요': case '까': return b.replace(/요$/, '') + '?' + (together ? ' 콜~?' : '');
      case '나요': return /나요$/.test(b) ? cut(2) + '냐?' : cut(1) + '?';
      case '가': return b + '?';
      case '합시다': { const s = b.replace(/시다$/, ''); return bare(setJ(s, 0)) + '자~!' + (lv > 1 ? ' 고고씽~!' : ''); }
      case '자': return b + '~!' + (lv > 1 ? ' 고고씽~!' : '');
      default: return b.replace(/요$/, '') + (q ? '?' : '~!') + (q && together ? ' 콜~?' : '');
    }
  }
  if (p.kind === 'req') {
    const s = p.polite === 2 ? bare(p.s) : p.s;
    if (/(^|\s)말$/.test(s)) return s.slice(0, -1) + '마라~!';
    if (/주$/.test(s)) return s.slice(0, -1) + '줘~!' + (lv > 1 ? ' 플리즈~!' : '');
    return hae(s) + '라~!' + (lv > 2 ? ' 오케이?' : '');
  }
  if (p.kind === 'ask') return nya(p) + (lv > 2 ? pick(['? 응?', ' 짜샤?']) : '?');
  const will = /겠$|(^|\s)거$/.test(p.s);
  if (THANKS.test(p.s)) return plain(p).replace('죄송', '미안').replace('감사하', '고맙') + ' 친구야~!';
  const c = [plain(p) + '!', plain(p) + '~!'];
  if (lv > 1) c.push(setJ(quote(p), J.ㄴ) + ' 말씀!', quote(p) + '니까~!');
  if (!will && (p.pos === 'c' || p.pos === 'p' && !/[있없]$/.test(p.s))) c.push(plain(p).slice(0, -1) + '지~!');
  if (!me && !will && (p.pos === 'c' || p.pos === 'a')) c.push((p.pos === 'c' ? plain(p).slice(0, -1) + '로구나' : p.s + '구나') + '~!');
  if (lv > 1 && !me && !will && (p.pos === 'c' || p.pos === 'a')) c.push(inde(p) + '~?');
  return pick(c);
}

// 2000년대 하삼체. 음슴체와 새오체는 2010년대 말투라 쓰지 않는다
function samEnding(p: Parsed, lv: Level, pick: Pick, { q, b, sad }: Context): string {
  if (p.kind === 'tail') {
    const go = lv > 1 && !WH.test(b) && /^(합시다|자|까요|까)$/.test(p.tag) && (/^(합시다|자)$/.test(p.tag) || /같이|함께|우리/.test(b));
    return p.cut + (q ? '?' : '~') + (go ? (q ? ' 고고씽~?' : ' 고고씽~') : '');
  }
  if (p.kind === 'req') { const s = dropL(eu(p.s)); return pick([s + '삼~', s + '셈~']); }
  const sam = (p.pos === 'c' ? plain(p).slice(0, -1) : p.s) + '삼';
  if (p.kind === 'ask') return sam + '?';
  const c = [sam + '~', sam];
  if (lv > 1 && !THANKS.test(p.s) && !/겠$/.test(p.s)) c.push(quote(p) + '오~');
  return sad ? pick(c).replace(/~$/, '') : pick(c);
}

export function ending(p: Parsed, era: Era, lv: Level, pick: Pick, ctx: Context): string {
  if (era === 'mix') return mixEnding(p, lv, pick, ctx);
  if (era === 2000) return samEnding(p, lv, pick, ctx);
  const { grief, me } = ctx, t = lv === 1 ? '' : '~';
  if (p.kind === 'tail') {
    const b = p.cut, cut = (n: number) => b.slice(0, -n);
    if (era === 80) switch (p.tag) {
      case '네요': return b + ' 그려' + t;
      case '네': return b + '그려' + t;
      case '군요': return cut(2) + '구먼요' + t;
      case '구나': return b.replace(/(구나|군)$/, '구먼') + t;
      case '지요': return b.replace(/죠$/, '지요') + t;
      case '데요': return cut(1) + ' 말입니다' + t;
      case '데': return b + ' 말이야' + t;
      case '게요': return cut(2) + '랍니다' + t;
      case '게': return cut(1) + '란다' + t;
      case '까요': return cut(2) + '깝쇼?';
      case '까': return b + '나?';
      case '나요': return b + '?';
      case '가': return b.replace(/가$/, '감') + '?';
      case '합시다': return b + ' 그려' + t;
      case '자': return b + '구' + t;
      default: return b + (ctx.q ? '?' : t);
    }
    switch (p.tag) {
      case '네': return cut(1) + '넹' + t;
      case '구나': return b.replace(/(구나|군)$/, '구낭') + t;
      case '게요': return cut(2) + '께여' + t;
      case '게': return cut(1) + '께' + t;
      case '거든요': return cut(3) + '거덩여' + t;
      case '거든': return cut(2) + '거덩' + t;
      case '합시다': return cut(1) + '당' + t;
      case '자': return b + '구' + t;
      case '까': return b + '나?';
      case '가': return b + '여?';
      case '데': return b + '...';
      default: return b.replace(/지요$/, '져').replace(/죠$/, '져').replace(/요$/, '여') + (ctx.q ? '?' : t);
    }
  }
  if (p.kind === 'req') {
    if (p.polite === 2) return p.s + (era === 80 ? '십쇼' : '세여') + t;
    if (era === 80) return /주$/.test(p.s) ? p.s + '게나' + t : eu(p.s) + '라구' + t;
    return /주$/.test(p.s) ? p.s.slice(0, -1) + '줘잉' + t : eu(p.s) + '라구' + t;
  }
  if (p.kind === 'ask') {
    if (era === 80) return p.polite === 2 ? pick([mnida(p, J.ㅂ, '니까') + ' 그래?', nega(p) + '요?']) : pick([nega(p) + '?', nega(p).slice(0, -1) + '감?']);
    if (p.polite === 1) return p.pos === 'v' || p.pos === 'p' ? dropL(p.s) + '남?' : nega(p).slice(0, -1) + '감?';
    if (p.yo) return p.yo.slice(0, -1) + '여?';
    return p.pos === 'v' || p.pos === 'p' ? dropL(p.s) + '나여?' : nega(p) + '여?';
  }
  // 평서문
  const pol = p.polite === 2, will = /겠$/.test(p.s), thanks = THANKS.test(p.s);
  if (era === 80) {
    if (grief) return pol ? setJ(quote(p), J.ㅂ) + '니다.' : quote(p) + '네.';
    if (thanks) return pol ? mnida(p, J.ㅂ, '니다') + ' 그려' + t : guman(p) + t;
    const c = [pol ? setJ(quote(p), J.ㅂ) + '니다' + t : quote(p) + '네' + t, setJ(quote(p), J.ㄴ) + (pol ? ' 말입니다' : ' 말이지') + t];
    if (!me && !will) c.push(guman(p) + (pol ? '요' : '') + t);
    if (lv > 1) c.push(quote(p) + (pol ? ' 이겁니다' : ' 이거야') + '!');
    if (!will && p.pos === 'p' && !/[있없]$/.test(p.s)) c.push(p.s + (pol ? '지 뭡니까' : '지 뭐야') + t);
    return pick(c);
  }
  if (p.polite === 1) {
    const c = [plain(p).slice(0, -1) + '당' + t];
    if (p.pos === 'p') c.push(p.s + '엉' + t);
    if (!me && !will && p.pos !== 'v') c.push(setJ(ne(p), 21) + t);
    return pick(c);
  }
  if (grief) return mnida(p, J.ㅂ, '니다') + '.';
  const c = [mnida(p, J.ㅁ, '다') + t, mnida(p, J.ㅂ, '니당') + t];
  if (p.yo) c.push(p.yo.slice(0, -1) + '여' + t, p.yo.slice(0, -1) + '여' + t);
  else if (p.pos === 'p') c.push(p.s + '어여' + t);
  if (!thanks && lv > 1) c.push(setJ(quote(p), J.ㅂ) + '니당' + t);
  if (!me && !will && !thanks) c.push(ne(p) + '여' + t);
  return pick(c);
}
