import { J, jong, setJ } from './hangul.ts';
import { NEG, THANKS, WH } from './patterns.ts';
import { bare, dropL, eu, hae } from './stems.ts';
import type { Context, Era, Level, Parsed, Pick, Stem } from './types.ts';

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
const nya = (o: Stem) => o.pos === 'c' ? (/(^|\s)(뭐|거)$/.test(o.s) ? o.s : plain(o).slice(0, -1)) + '냐' : dropL(o.s) + '냐';
const inde = (o: Stem) => o.pos === 'c' ? (/(아니|뭐|거)$/.test(o.s) ? setJ(o.s, J.ㄴ) : o.s + '인') + '데' : o.pos === 'a' ? setJ(eu(o.s), J.ㄴ) + '데' : dropL(o.s) + '는데';
// 뜻을 건드리지 않고 말맛만 달리하는 끝
export const mixTone = (x: string, lv: Level, calm: boolean) => calm ? [x + '~', x + '.'] : [x + '~!', x + '!', ...(lv > 1 ? [x + ', 친구야~!', x + ', 짜샤~!'] : [])];
const mixAsk = (x: string, lv: Level, calm: boolean) => [x + '?', x + '~?', ...(lv > 1 && !calm ? [x + ', 응?', x + ', 엉?'] : [])];
const letda = (s: string) => setJ(dropL(eu(s)), J.ㅂ) + '시다';   // 갑시다, 먹읍시다, 만듭시다
const goes = (lv: Level, s: string, calm = false) => lv > 1 && !calm && !/(말|보|만나|헤어지|통화하|얘기하|이야기하)$/.test(s);
function mixEnding(p: Parsed, lv: Level, pick: Pick, { me, q, calm }: Context): string {
  if (p.kind === 'let') {
    const x = p.s + '자';
    if (calm) return pick([x + '~', x + '구~']);
    return pick(goes(lv, p.s) ? [x + '~! 고고씽~!', x + '구~! 고고씽~!', x + ', 친구야~!'] : [x + '~!', x + '구~!', ...(lv > 1 ? [x + ', 친구야~!'] : [])]);
  }
  if (p.kind === 'heard') return pick(q ? [p.s.replace(/다$/, '다냐').replace(/라$/, '라냐') + '?', p.cut.replace(/요$/, '') + '?'] : mixTone(p.s + '더라', 1, calm).concat(p.s + '지 뭐냐' + (calm ? '~' : '~!'), p.cut.replace(/요$/, '') + (calm ? '~' : '~!')));
  if (p.kind === 'want') { const l = setJ(dropL(eu(p.s)), J.ㄹ), go = lv > 1 && /같이|함께|우리/.test(p.cut) ? ' 콜~?' : ''; return pick(q ? [l + '래?' + go, l + ' 거냐?' + go] : [l + '란다' + (calm ? '~' : '~!'), l + ' 거다' + (calm ? '~' : '~!'), l + '래' + (calm ? '~' : '~!')]); }
  if (p.kind === 'tail') {
    const b = p.cut, cut = (n: number) => b.slice(0, -n), together = lv > 1 && /같이|함께|우리/.test(b) && !WH.test(b);
    const say = (x: string) => pick(mixTone(x, lv, calm)), ask = (x: string) => pick(mixAsk(x, lv, calm).map(s => s + (together && !calm ? ' 콜~?' : '')));
    switch (p.tag) {
      case '군요': return say(cut(2) + '구나');
      case '구나': return say(b.replace(/(구나|군)$/, '구나'));
      case '지요': return (q ? ask : say)(b.replace(/죠$|지요$/, '지'));
      case '네요': case '거든요': case '게요': return say(cut(1));
      case '데요': return say(cut(1) + ' 말이야');
      case '데': return say(b + ' 말이야');
      case '까요': case '까': return ask(b.replace(/요$/, ''));
      case '나요': return ask(/나요$/.test(b) ? cut(2) + '냐' : cut(1));
      case '가': return ask(b);
      case '지': return q && WH.test(b) ? pick([nya(p) + '?', nya(p) + '~?', cut(1) + '지~?']) : (q ? ask : say)(b);
      default: return (q ? ask : say)(b.replace(/요$/, ''));
    }
  }
  if (p.kind === 'req') {
    const s = p.polite === 2 ? bare(p.s) : p.s;
    if (/(^|\s)말$/.test(s)) return pick(mixTone(s.slice(0, -1) + '마라', lv, calm));
    const x = /주$/.test(s) ? s.slice(0, -1) + '줘' : hae(s) + '라', more = /주$/.test(s) ? ' 플리즈~!' : lv > 2 ? ' 오케이?' : '';
    return pick(calm ? [x + '~', x + '.'] : lv > 1 ? [x + '~!' + more, x + '!' + more, x + ', 친구야~!' + more] : [x + '~!', x + '!']);
  }
  if (p.kind === 'ask') return pick(calm ? [nya(p) + '?', nya(p) + '~?'] : lv > 2 ? [nya(p) + '? 응?', nya(p) + ' 짜샤?'] : mixAsk(nya(p), lv, calm));
  const will = /겠$|(^|\s)거$/.test(p.s);
  if (THANKS.test(p.s)) {
    const x = plain(/감사하$/.test(p.s) ? { s: p.s.replace(/감사하$/, '고맙'), pos: 'a' } : p).replace('죄송', '미안');
    return pick(calm ? [x + '~', x + '.'] : [x + ' 친구야~!', x + ' 짜샤~!']);
  }
  if (calm) return pick([plain(p) + '~', quote(p) + '니까~', ...(p.pos === 'p' && !will && !/[있없]$/.test(p.s) ? [p.s + '지 뭐냐~'] : [plain(p) + '.'])]);
  const c = [plain(p) + '!', plain(p) + '~!'];
  if (lv > 1) c.push(setJ(quote(p), J.ㄴ) + ' 말씀!', quote(p) + '니까~!');
  if (!will && (p.pos === 'c' || p.pos === 'p' && !/[있없]$/.test(p.s))) c.push(plain(p).slice(0, -1) + '지~!');
  if (!me && !will && (p.pos === 'c' || p.pos === 'a')) c.push((p.pos === 'c' ? plain(p).slice(0, -1) + '로구나' : p.s + '구나') + '~!');
  if (lv > 1 && !me && !will && (p.pos === 'c' || p.pos === 'a')) c.push(inde(p) + '~?');
  return pick(c);
}

// 2000년대 하삼체. 음슴체와 새오체는 2010년대 말투라 쓰지 않는다
function samEnding(p: Parsed, lv: Level, pick: Pick, { q, b, calm, mute }: Context): string {
  const fun = lv > 1 && !calm && !mute && !NEG.test(b);
  const tone = (x: string) => calm ? [x + '~', x] : [x + '~', x + '!', ...(fun ? [x + ' ㅋㅋ', x + ' ㅋㅋㅋ'] : [])];
  const sams = (s: string) => [dropL(eu(s)) + '삼', dropL(eu(s)) + '셈'];
  if (p.kind === 'let') return pick([...sams(p.s).map(x => x + '~'), p.s + '자~' + (goes(lv, p.s, calm) ? ' 고고씽~' : '')]);
  if (p.kind === 'heard') { const x = p.cut.replace(/요$/, ''); return pick(q ? [x + '?', x + '~?'] : [p.s + '오~', x + '~', p.s + '오']); }
  if (p.kind === 'want') return pick(q ? [p.s + '겠삼?', p.s + '겠삼??'] : [p.s + '겠삼~', p.s + '겠셈~']);
  if (p.kind === 'tail') {
    if (p.tag === '아') return pick(sams(p.s).map(x => x + '~'));
    if (p.tag === '지' && q && WH.test(b)) { const x = p.pos === 'c' ? p.s : dropL(p.s); return pick([x + '삼?', x + '삼??']); }
    const go = lv > 1 && !calm && !WH.test(b) && /^까요?$/.test(p.tag) && /같이|함께|우리/.test(b) ? ' 고고씽~?' : '';
    return pick(q ? [p.cut + '?' + go, p.cut + '~?' + go, ...(fun && !go ? [p.cut + '? ㅋㅋ', p.cut + '? ㅋㅋㅋ'] : [])] : tone(p.cut));
  }
  if (p.kind === 'req') return pick(sams(p.s).map(x => x + '~'));
  const base = p.pos === 'c' ? plain(p).slice(0, -1) : p.s, sam = base + '삼';
  if (p.kind === 'ask') return pick([sam + '?', sam + '??']);
  const c = calm && !THANKS.test(p.s) ? [sam] : [sam + '~', sam];
  if (!THANKS.test(p.s) && !/겠$/.test(p.s) && (lv > 1 || calm)) c.push(quote(p) + '오' + (calm ? '' : '~'));
  return pick(c);
}

export function ending(p: Parsed, era: Era, lv: Level, pick: Pick, ctx: Context): string {
  if (era === 'mix') return mixEnding(p, lv, pick, ctx);
  if (era === 2000) return samEnding(p, lv, pick, ctx);
  const { grief, me, calm, q } = ctx, t = lv === 1 ? '' : '~', pol = p.polite === 2;
  if (p.kind === 'let') {
    if (era === 80) return pick(pol ? [letda(p.s) + ' 그려' + t, letda(p.s) + t] : [p.s + '자구' + t, dropL(p.s) + '세' + t]);
    if (pol) return pick([letda(p.s).slice(0, -1) + '당' + t, p.yo ? p.yo.slice(0, -1) + '여' + t : letda(p.s) + '여' + t]);
    return pick([p.s + '자구' + t, p.s + '장' + t]);
  }
  if (p.kind === 'heard') {
    const x = p.cut.replace(/요$/, '');
    if (era === 80) return pick(q ? (pol ? [setJ(p.s, J.ㅂ) + '디까?', x + '요?'] : [p.s + '던가?', p.s + '든가?']) : pol ? [setJ(p.s, J.ㅂ) + '디다' + t, p.s + '는구먼요' + t] : [p.s + '는구먼' + t, p.s + '더구먼' + t]);
    return pick(q ? (pol ? [x + '여?', x + '여~?'] : [setJ(x, 21) + '?', x + '~?']) : pol ? [x + '여' + t, p.s + '네여' + t] : [setJ(x, 21) + t, p.s + '넹' + t]);
  }
  if (p.kind === 'want') {
    const l = setJ(dropL(eu(p.s)), J.ㄹ);
    if (era === 80) return pick(q ? (pol ? [l + '랍니까?', l + '라우?'] : [l + ' 텐가?', l + '라나?']) : pol ? [l + '랍니다' + t, l + '라오' + t] : [l + '란다' + t, l + '라네' + t]);
    return pick(q ? (pol ? [l + '래여?', l + '래여~?'] : [l + '랭?', l + '래~?']) : pol ? [l + '래여' + t, l + '래여' + (lv === 1 ? '~' : '!')] : [l + '랭' + t, l + '래' + t + '!']);
  }
  if (p.kind === 'tail') {
    const b = p.cut, cut = (n: number) => b.slice(0, -n), yo = /[요죠]$/.test(b);
    const say80 = (x: string) => yo ? [x + t, x + ' 그려' + t] : [x + t, x + ', 이 사람아' + t];
    const ask80 = (x: string) => yo ? [x + '?', x + ', 예?'] : [x + '?', x + ', 응?'];
    const two = (x: string) => q ? [x + '?', x + '~?'] : [x + t, x + (lv === 1 ? '~' : '!')];
    if (era === 80) return pick((() => { switch (p.tag) {
      case '네요': return [b + ' 그려' + t, b + ', 허 참' + t];
      case '네': return [b + '그려' + t, b + ', 이 사람아' + t];
      case '군요': return say80(cut(2) + '구먼요');
      case '구나': return say80(b.replace(/(구나|군)$/, '구먼'));
      case '지요': return (q ? ask80 : say80)(b.replace(/죠$/, '지요'));
      case '데요': return say80(cut(1) + ' 말입니다');
      case '데': return say80(b + ' 말이야');
      case '게요': return [cut(2) + '랍니다' + t, cut(2) + '게요' + t];
      case '게': return [cut(1) + '란다' + t, cut(1) + '라네' + t];
      case '까요': return [cut(2) + '깝쇼?', b + ', 예?'];
      case '까': return [b + '나?', b + ', 응?'];
      case '나요': return ask80(b);
      case '가': return [b.replace(/가$/, '감') + '?', b + '?'];
      case '지': return q && WH.test(b) ? [nega(p) + '?', dropL(p.pos === 'c' ? p.s : eu(p.s)) + (p.pos === 'c' ? '지, 응?' : '려나?')] : q ? ask80(b) : [b + ', 암' + t, b + ', 그럼' + t];
      default: return (q ? ask80 : say80)(b);
    } })());
    return pick((() => { switch (p.tag) {
      case '네': return two(cut(1) + '넹');
      case '구나': return two(b.replace(/(구나|군)$/, '구낭'));
      case '게요': return two(cut(2) + '께여');
      case '게': return [cut(1) + '께' + t, cut(1) + '껭' + t];
      case '거든요': return two(cut(3) + '거덩여');
      case '거든': return two(cut(2) + '거덩');
      case '까': return [b + '나?', setJ(b, 21) + '?'];
      case '가': return [b + '여?', setJ(b, 21) + '?'];
      case '데': return [b + '...', setJ(b, 21) + '...'];
      case '지': return [cut(1) + '쥐' + (q ? '?' : t), cut(1) + '징' + (q ? '?' : t)];
      case '아': return [setJ(b, jong(b) || 21) + t, b + (lv === 1 ? '~' : '!')];
      default: { const x = b.replace(/지요$/, '져').replace(/죠$/, '져').replace(/요$/, '여'); return two(x); }
    } })());
  }
  if (p.kind === 'req') {
    if (pol) return pick(era === 80 ? [p.s + '십쇼' + t, p.s + '십쇼 그려' + t] : [p.s + '세여' + t, p.s + '세여' + (lv === 1 ? '~' : '!')]);
    const give = /주$/.test(p.s);
    if (era === 80) return pick(give ? [p.s + '게나' + t, p.s + '게' + t] : [eu(p.s) + '라구' + t, eu(p.s) + '라구, 이 사람아' + t]);
    return pick(give ? [p.s.slice(0, -1) + '줘잉' + t, p.s.slice(0, -1) + '주라' + t] : [eu(p.s) + '라구' + t, eu(p.s) + '라구' + (lv === 1 ? '~' : '!')]);
  }
  if (p.kind === 'ask') {
    if (era === 80) return pol ? pick([mnida(p, J.ㅂ, '니까') + ' 그래?', nega(p) + '요?']) : pick([nega(p) + '?', nega(p).slice(0, -1) + '감?']);
    const vp = p.pos === 'v' || p.pos === 'p';
    if (p.polite === 1) return pick(vp ? [dropL(p.s) + '남?', dropL(p.s) + '낭?'] : [nega(p).slice(0, -1) + '감?', nega(p).slice(0, -1) + '강?']);
    const x = p.yo ? p.yo.slice(0, -1) + '여' : vp ? dropL(p.s) + '나여' : nega(p) + '여';
    return pick([x + '?', x + '~?']);
  }
  // 평서문
  const will = /겠$/.test(p.s), thanks = THANKS.test(p.s);
  if (era === 80) {
    if (grief) return pol ? setJ(quote(p), J.ㅂ) + '니다.' : quote(p) + '네.';
    if (thanks) return pick(pol ? [mnida(p, J.ㅂ, '니다') + ' 그려' + t, mnida(p, J.ㅂ, '니다') + (t || '~')] : [guman(p) + t, guman(p) + ', 이 사람아' + t]);
    const c = [pol ? setJ(quote(p), J.ㅂ) + '니다' + t : quote(p) + '네' + t, setJ(quote(p), J.ㄴ) + (pol ? ' 말입니다' : ' 말이지') + t];
    if (!me && !will) c.push(guman(p) + (pol ? '요' : '') + t);
    if (lv > 1 && !calm) c.push(quote(p) + (pol ? ' 이겁니다' : ' 이거야') + '!');
    if (!will && p.pos === 'p' && !/[있없]$/.test(p.s)) c.push(p.s + (pol ? '지 뭡니까' : '지 뭐야') + t);
    return pick(c);
  }
  if (p.polite === 1) {
    const c = [plain(p).slice(0, -1) + '당' + t];
    if (p.pos !== 'p') c.push(plain(p).slice(0, -1) + '당' + (lv === 1 ? '~' : '!'));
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
