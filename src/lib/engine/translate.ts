import { ending, ida, mixTone, plain } from './endings.ts';
import { J, jong } from './hangul.ts';
import { parse } from './parse.ts';
import { GOOD, GRIEF, HARD, ME, NEG, SAD, UNPAID, UNSAD } from './patterns.ts';
import { verb } from './stems.ts';
import type { Era, Level, Note, Options, Pick, State, Translation } from './types.ts';
import { ADV, COP, FEEL, FEEL00, JOSA, NOUN, WHOLE, fixJosa, type Feel } from './vocab.ts';

// "내가" 없이 한턱내는 말: "커피 한 잔 살게요". "혼자 살게"와 가르려고 먹을 것이 있을 때만 읽는다
const TREAT = /^((?:.*\s)?(?:밥|점심|저녁|커피|술|맥주|치킨|피자|떡볶이|고기|간식|아이스크림|한턱)(?:은|는|을|를|도)?\s(?:한 ?(?:번|잔|끼|턱)\s)?)(살게|쏠게)요?$/;

function hash(s: string) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }

function sentence(raw: string, era: Era, lv: Level, seed: string, state: State, notes: Note[]): string {
  const m = raw.match(/^(\s*)([\s\S]*?)([.!?…~。？！]*)(\s*)$/)!;
  let [, pre, b, punct, post] = m;
  if (!b || !/[가-힣]/.test(b)) return raw;
  // 물음표를 빼고 쓴 반말 물음: "지금 뭐해", "왜 안 와"
  const q = /[?？]/.test(punct) || (!punct && jong(b.slice(0, -1)) === J.ㄹ && /까$/.test(b)) || (!punct && !/요$|다$|까$|자$|라$|네$|데$/.test(b) && /(^|\s)(뭐|뭘|왜|어디|언제|누가|누구|얼마나?|무슨 [가-힣]+)\s?((안|못|이렇게|그렇게|자꾸) )?[가-힣]+$/.test(b) && !/(^|\s)(왜냐|어디든|언제나|언젠가|누구나|뭐든|뭔가)/.test(b));
  let h = hash(b + seed);
  const step = () => { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; return h >>> 16; };
  const tail = (t: string) => t.replace(/[^가-힣]/g, '').slice(-2);
  // 바로 앞 문장과 같은 말끝은 피한다
  const pick: Pick = list => { const fresh = list.filter(t => !tail(t) || tail(t) !== state.prev), pool = fresh.length ? fresh : list, t = pool[step() % pool.length]; if (tail(t)) state.prev = tail(t); return t; };
  const chance = (n: number) => step() % 100 < n;
  const note = (from: string, to: string, why: string) => { if (!notes.some(x => x.to === to)) notes.push({ from, to, why }); };
  const grief = GRIEF.test(b), unpaid = UNPAID.test(b), unsad = !unpaid && UNSAD.test(b), sad = unpaid || SAD.test(b) && !unsad, heavy = state.heavy, me = ME.test(b), greeting = /고맙|고마|감사|축하|미안|죄송/.test(b);
  // calm: 들뜬 말끝을 쓰지 않는다. mute: 신난 추임새를 붙이지 않는다
  const calm = sad || heavy, mute = heavy || state.sad || (unsad && SAD.test(b));
  state.sad = sad;
  if (grief && (era === 'mix' || era === 2000)) return raw;

  if (!heavy) for (const [e, re, out, why] of WHOLE) if (e === era && re.test(b) && (!q || /^안녕하/.test(b))) { const t = pick(out.length > 1 ? out : [out[0], /~!?$/.test(out[0]) ? out[0].replace(/~!?$/, '!') : out[0] + '~']); note(b, t.replace(/[~^!\s]+$/, ''), why); return pre + t + post; }

  const swap = (list: Feel[]) => {
    if (q && /(지|지요|죠)$/.test(b)) return;   // "치사하지?"는 맞장구를 구하는 말이라 그대로 둔다
    for (const [stems, to, why] of list) for (const [stem, re] of stems) if (re.test(b)) {
      note(plain(verb(stem)), to, why);
      b = b.replace(re, (_, s, now) => s + to + (now ? ida(to) + '다' : jong(to) ? '이었다' : '였다'));
      return;
    }
  };
  if (era === 'mix') {
    b = b.replace(/(^|\s)저(는|도|를|한테|에게|만)(?=\s)/g, '$1나$2').replace(/(^|\s)제(가)?(?=\s)/g, '$1내$2').replace(/(^|\s)저희(?=[는가도를의\s])/g, '$1우리');
    if (!heavy) b = b.replace(/^(맞아요?|맞습니다), ?(?=\S)/, (_, w) => { note(w, '맞지맞지', '맞장구'); return '맞지맞지, '; });
    const buy = b.match(/^((?:.*\s)?내가\s(?!.*(?:에서|에|서)\s).*?)(살게|쏠게)요?$/) || b.match(TREAT);
    if (buy && !q && !heavy && !/(^|\s)(총|활|화살|대포)/.test(b)) { note(buy[2], '쏜다', '한턱낸다는 말'); return pre + (lv > 1 ? pick(['좋아 기분이다! ', '에라 모르겠다! ', '오늘은 내가 왕이다! ']) : '') + buy[1] + pick(['쏜다!', '쏜다! 빵야~!']) + (lv > 2 ? ' 오예~!' : '') + post; }
    b = b.replace(/(^|\s)(?:정말|진짜|너무|매우|아주|굉장히|엄청) 좋(다|아|아요|습니다|네|네요|(았(?:다|어|어요|습니다|네요)))$/, (_, s, t, past) => { note('정말 좋다', '완전 캡짱이다', '"캡"과 "짱"을 겹친 90년대 말'); return s + '완전 캡짱' + (past ? '이었다' : '이다'); });
    // "정말 좋지 않아?"는 좋다는 말이지만 "몸이 정말 좋지 않아?"는 걱정하는 말이다
    if (q && !heavy && !/(몸|기분|속|상태|컨디션|건강|사이|안색|표정)(이|가|은|는|도)?\s/.test(b))
      b = b.replace(/(^|\s)(?:정말|진짜|완전|엄청) 좋지 않(?:아|아요|니|냐|나요|습니까)$/, (_, s) => { note('정말 좋지 않아?', '개꿀 캡짱 아니냐?', '"개꿀"과 "캡짱"을 겹쳐 맞장구를 구하는 말'); return s + '완전 개꿀 캡짱 아니야'; });
    if (!heavy) swap(FEEL);
  }

  if (era === 2000) {
    const what = q && b.match(/^(.*?)(뭐야|뭐예요|뭐에요|뭡니까|뭐냐|뭐지)$/);
    if (what && /^$|\s$/.test(what[1])) { note(what[2], '뭥미', '"뭐임"을 잘못 친 오타가 굳은 말'); return pre + what[1] + pick(['뭥미?', '뭥미?!']) + post; }
    b = b.replace(/(^|\s)열심히 공부(?:를 )?(?=하|했|해|한|할|합)/, (_, s) => { note('열심히 공부', '열공', '열심히 공부한다는 말'); return s + '열공'; });
    b = b.replace(/(^|\s)(정말|진짜) (?=맛있|멋있|멋지|재미있|재밌|좋|예쁘|예뻐|웃기|시원하)/, (_, s, w) => { note(w, '지대', '"제대로"를 줄인 말'); return s + '지대 '; });
    if (!heavy) swap(FEEL00);
  }

  if (!grief) {
    // 뜻이 같은 말끼리만 바꾼다
    if (era === 80 && lv > 1) b = b.replace(/(^|\s)(정말|진짜|너무|매우|아주|굉장히|엄청) (?=맛있|멋있|멋지|재미있|좋|시원하)/, (_, s, w) => { note(w, '끝내주게', '더할 나위 없이 좋다는 말'); return s + '끝내주게 '; });
    if (era === 90) b = b.replace(/(^|\s)재미있/g, (_, s) => { note('재미있다', '잼있다', 'PC통신 줄임말'); return s + '잼있'; });
    for (const [e, min, from, to, why] of NOUN) if (e === era && lv >= min)
      b = b.replace(new RegExp(`(^|[\\s(,])(${from})(${JOSA}|${COP})?(?=$|[\\s,)])`, 'g'), (_, s, w, t) => { note(w, to, why); return s + fixJosa(to, t); });
    const used = new Set();
    for (const [e, min, from, to, why] of ADV) if (e === era && lv >= min && !(calm && to === '울트라 캡숑'))
      b = b.replace(new RegExp(`(^|\\s)(${from})(?=[\\s,])(?!\\s?(?:이름|이유|가짜|범인|[가-힣]+지 (?:않|마|말)))`, 'g'), (all, s, w) => { if (used.has(w)) return all; used.add(w); note(w, to, why); return s + to; });
    if (era === 80 && lv > 2) b = b.replace(/^나(는|도) /, (_, j) => { note('나' + j, '이 몸' + (j === '는' ? '은' : j), '자신을 짐짓 높여 부르는 말'); return '이 몸' + (j === '는' ? '은' : j) + ' '; });
  }

  const p = parse(b, q);
  if (grief && (!p || p.kind !== 'say' || p.polite === 1)) return raw;
  let out;
  if (p) {
    // 문장부호만 달라지는 말끝은 다른 후보가 둘 이상 있으면 뺀다
    const bare = (s: string) => s.replace(/[\s~!.?]/g, ''), fresh: Pick = list => { const x = list.filter(s => bare(s) !== bare(m[2])); return pick(x.length > 1 ? x : list); };
    out = ending(p, era, lv, fresh, { grief, me, q, b, calm, mute });
    if (q) out = out.replace(/\? (ㅋ+)$/, '?$1');
    if (q && !/\?ㅋ*$/.test(out)) out += '?';
    if (!q && /!/.test(punct) && !/!$/.test(out)) out = out.replace(/~$/, '') + '!';
    if (!q && /…|\.\./.test(punct)) out = out.replace(/[~.!]+$/, '') + '...';
    if (/[가-힣]$/.test(out)) out += /[.…]/.test(punct) ? '.' : '';
  } else if (/[어아해여져다요]$/.test(b) && /^\.?$/.test(punct) && b.length < 30) {
    // 활용을 모르는 짧은 말은 낱말을 두고 말맛만 보탠다
    out = pick(era === 'mix' ? mixTone(b, lv, calm) : era === 80 ? [b + '~', b + ', 거참~'] : era === 90 ? [b.replace(/요$/, '여') + '~', b.replace(/요$/, '여') + '...'] : [b + '~', b + '!']);
  } else out = b + punct;

  // 뜻을 보태지 않는 추임새
  if (era === 'mix') {
    const good = GOOD.test(m[2]) && !sad && !NEG.test(m[2]), rate = [0, 0, 45, 85][lv];
    if (p && p.kind === 'say' && !greeting && !(mute && !sad)) {
      if (!state.lead && !/^\S{1,4},|^그/.test(b) && chance(rate) && (good || sad || !NEG.test(m[2]))) { out = pick(good ? ['이야~ ', '캬~ ', /앗싸/.test(out) ? '우와~ ' : '앗싸~ '] : sad ? ['아이고~ ', '에구구~ '] : ['야, ', '있잖냐, ', '어디 보자~ ']) + out; state.lead = true; }
      else { state.lead = false; if (good && chance(rate)) out += pick([' 오예~!', ' ^^', ' 얼씨구~!']); }
    }
  } else if (era === 2000) {
    if (lv > 2 && p && p.pos === 'a') out = out.replace(/오나전 (?=\S+$)/, () => { note('너무', '캐-', '아주, 많이. 형용사 앞에 붙이던 말'); return '캐'; });
    if (p && p.kind === 'say' && !greeting && !(mute && !sad) && chance([0, 0, 60, 90][lv])) {
      const wow = /무섭|무서|놀라|놀랐|놀랍|충격|춥|추워|추웠|비싸|비쌌/.test(m[2]), neg = NEG.test(m[2]) || /아니|병원/.test(m[2]);
      const low = sad, good = GOOD.test(m[2]) && !low && !neg;
      const add = HARD.test(m[2]) || heavy ? [' ㅠㅠ'] : wow ? [' ㄷㄷㄷ', ' ㅎㄷㄷ'] : low ? [' OTL', ' ㅠㅠ'] : good ? [' 우왕ㅋ굳ㅋ', ' ^^', ' ㅋㅋ'] : neg ? [] : [' ㅋㅋ', ' ㅋㅋㅋ'];
      if (add.length) out = out.replace(/[~.]$/, '') + pick(add);
    }
  } else if (!grief && p) {
    const rate = [0, 0, 45, 85][lv];
    if (era === 80) {
      if (p.kind === 'say' && !greeting && !(mute && !sad) && !state.lead && chance(rate) && !/^(그|허나|헌데|왜냐|글쎄)|^\S{1,4},/.test(b)) { out = pick(sad ? ['거참, ', '아이고, '] : ['아 글쎄, ', '거 뭐냐, ', '에헴, ']) + out; state.lead = true; }
      else { state.lead = false; if (!sad && !mute && !NEG.test(b) && p.kind === 'say' && lv > 2 && chance(50)) out += ' 허허.'; }
    } else if (lv > 1 && (sad || (!mute && !NEG.test(b))) && chance(rate)) out += ' ' + pick(sad ? (heavy ? ['ㅠ.ㅠ', 'ㅜ.ㅜ'] : ['ㅠ.ㅠ', '-_-;']) : q ? ['^^?', '*.*'] : ['^^', '*^^*', '^_^', '^o^']);
  }
  return pre + out + post;
}

export function translate(text: string, { era = 'mix', level = 2, seed = 0 }: Options = {}): Translation {
  // 따옴표 안, 주소, 이메일은 그대로 둔다
  const kept: string[] = [], hold = (s: string) => { kept.push(s); return String.fromCharCode(0xe000 + kept.length - 1); };
  const masked = text.replace(/[\ue000-\uf8ff]/g, '').replace(/https?:\/\/\S+|[\w.+-]+@[\w-]+\.[\w.]+|"[^"\n]*"|“[^”\n]*”|‘[^’\n]*’|「[^」\n]*」|『[^』\n]*』|'[^'\n]*'/g, hold);
  const notes: Note[] = [], bad = (s: string) => GRIEF.test(s) || (HARD.test(s) && !UNSAD.test(s));
  const parts = masked.match(/\n+|[^\n]+?(?:[.!?…~。？！]+(?=\s|$)[ \t]*|(?=\n|$))/g) || [];
  const state: State = { prev: '', lead: false, sad: false, heavy: parts.some(bad) };
  const out = parts.map((s, i) => /^\n+$/.test(s) ? s : sentence(s, era === 'mix' ? era : +era as Era, +level as Level, seed + ':' + i, state, notes)).join('');
  return { text: out.replace(/[\ue000-\uf8ff]/g, c => kept[c.charCodeAt(0) - 0xe000] ?? ''), notes };
}
// "다르게 바꾸기": 지금까지 보여 준 것과 다른 결과가 나오는 seed를 찾는다.
// seen은 보여 준 글의 모음. 다 보여 줬으면 비우고 다시 돌고, 결과가 하나뿐이면 null
export function another(text: string, { seed = 0, ...opt }: Options = {}, seen = new Set<string>()): number | null {
  const now = translate(text, { ...opt, seed }).text;
  seen.add(now);
  let again: number | null = null;
  for (let i = 1; i <= 40; i++) {
    const s = translate(text, { ...opt, seed: seed + i }).text;
    if (!seen.has(s)) { seen.add(s); return seed + i; }
    if (again === null && s !== now) again = seed + i;
  }
  if (again !== null) { seen.clear(); seen.add(now); }
  return again;
}
