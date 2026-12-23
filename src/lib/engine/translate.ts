import { jong } from './hangul.ts';
import { ending, ida, plain } from './endings.ts';
import { parse } from './parse.ts';
import { GOOD, GRIEF, ME, NEG, SAD } from './patterns.ts';
import { verb } from './stems.ts';
import type { Era, Level, Note, Options, Pick, State, Translation } from './types.ts';
import { ADV, COP, FEEL, FEEL00, JOSA, NOUN, WHOLE, fixJosa, type Feel } from './vocab.ts';

function hash(s: string) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }

function sentence(raw: string, era: Era, lv: Level, seed: string, state: State, notes: Note[]): string {
  const m = raw.match(/^(\s*)([\s\S]*?)([.!?…~。？！]*)(\s*)$/)!;
  let [, pre, b, punct, post] = m;
  if (!b || !/[가-힣]/.test(b)) return raw;
  const q = /[?？]/.test(punct);
  let h = hash(b + seed);
  const step = () => { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; return h >>> 16; };
  const tail = (t: string) => t.replace(/[^가-힣]/g, '').slice(-2);
  // 바로 앞 문장과 같은 말끝은 피한다
  const pick: Pick = list => { const fresh = list.filter(t => tail(t) !== state.prev), pool = fresh.length ? fresh : list, t = pool[step() % pool.length]; if (tail(t)) state.prev = tail(t); return t; };
  const chance = (n: number) => step() % 100 < n;
  const note = (from: string, to: string, why: string) => { if (!notes.some(x => x.to === to)) notes.push({ from, to, why }); };
  const grief = GRIEF.test(b), sad = SAD.test(b), me = ME.test(b), greeting = /고맙|고마|감사|축하|미안|죄송/.test(b);

  for (const [e, re, out, why] of WHOLE) if (e === era && re.test(b) && (!q || /^안녕하/.test(b))) { const t = pick(out); note(b, t.replace(/[~^!\s]+$/, ''), why); return pre + t + post; }

  const swap = (list: Feel[]) => {
    for (const [stems, to, why] of list) for (const [stem, re] of stems) if (re.test(b)) {
      note(plain(verb(stem)), to, why);
      b = b.replace(re, (_, s, now) => s + to + (now ? ida(to) + '다' : jong(to) ? '이었다' : '였다'));
      return;
    }
  };
  if (era === 'mix') {
    if (grief) return raw;
    b = b.replace(/(^|\s)저(는|도|를|한테|에게|만)(?=\s)/g, '$1나$2').replace(/(^|\s)제(가)?(?=\s)/g, '$1내$2').replace(/(^|\s)저희(?=[는가도를의\s])/g, '$1우리');
    const buy = b.match(/^((?:.*\s)?내가\s(?!.*(?:에서|에|서)\s).*?)살게요?$/);
    if (buy && !q) { note('살게', '쏜다', '한턱낸다는 말'); return pre + (lv > 1 ? '좋아 기분이다! ' : '') + buy[1] + '쏜다!' + (lv > 2 ? ' 오예~!' : '') + post; }
    b = b.replace(/(^|\s)(?:정말|진짜|너무|매우|아주|굉장히|엄청) 좋(다|아|아요|습니다|네|네요|(았(?:다|어|어요|습니다|네요)))$/, (_, s, t, past) => { note('정말 좋다', '완전 캡짱이다', '"캡"과 "짱"을 겹친 90년대 말'); return s + '완전 캡짱' + (past ? '이었다' : '이다'); });
    swap(FEEL);
  }

  if (era === 2000) {
    if (grief) return raw;
    const what = q && b.match(/^(.*?)(뭐야|뭐예요|뭐에요|뭡니까|뭐냐|뭐지)$/);
    if (what && /^$|\s$/.test(what[1])) { note(what[2], '뭥미', '"뭐임"을 잘못 친 오타가 굳은 말'); return pre + what[1] + '뭥미?' + post; }
    b = b.replace(/(^|\s)열심히 공부(?:를 )?(?=하|했|해|한|할|합)/, (_, s) => { note('열심히 공부', '열공', '열심히 공부한다는 말'); return s + '열공'; });
    b = b.replace(/(^|\s)(정말|진짜) (?=맛있|멋있|멋지|재미있|재밌|좋|예쁘|예뻐|웃기|시원하)/, (_, s, w) => { note(w, '지대', '"제대로"를 줄인 말'); return s + '지대 '; });
    swap(FEEL00);
  }

  if (!grief) {
    // 뜻이 같은 말끼리만 바꾼다
    if (era === 80 && lv > 1) b = b.replace(/(^|\s)(정말|진짜|너무|매우|아주|굉장히|엄청) (?=맛있|멋있|멋지|재미있|좋|시원하)/, (_, s, w) => { note(w, '끝내주게', '더할 나위 없이 좋다는 말'); return s + '끝내주게 '; });
    if (era === 90) b = b.replace(/(^|\s)재미있/g, (_, s) => { note('재미있다', '잼있다', 'PC통신 줄임말'); return s + '잼있'; });
    for (const [e, min, from, to, why] of NOUN) if (e === era && lv >= min)
      b = b.replace(new RegExp(`(^|[\\s(,])(${from})(${JOSA}|${COP})?(?=$|[\\s,)])`, 'g'), (_, s, w, t) => { note(w, to, why); return s + fixJosa(to, t); });
    const used = new Set();
    for (const [e, min, from, to, why] of ADV) if (e === era && lv >= min)
      b = b.replace(new RegExp(`(^|\\s)(${from})(?=[\\s,])(?!\\s?(?:이름|이유|가짜|범인|[가-힣]+지 (?:않|마|말)))`, 'g'), (all, s, w) => { if (used.has(w)) return all; used.add(w); note(w, to, why); return s + to; });
    if (era === 80 && lv > 2) b = b.replace(/^나(는|도) /, (_, j) => { note('나' + j, '이 몸' + (j === '는' ? '은' : j), '자신을 짐짓 높여 부르는 말'); return '이 몸' + (j === '는' ? '은' : j) + ' '; });
  }

  const p = parse(b, q);
  let out;
  if (p) {
    out = ending(p, era, lv, pick, { grief, me, q, b, sad });
    if (q && !/\?$/.test(out)) out += '?';
    if (!q && /!/.test(punct) && !/!$/.test(out)) out = out.replace(/~$/, '') + '!';
    if (!q && /…|\.\./.test(punct)) out = out.replace(/[~.!]+$/, '') + '...';
    if (/[가-힣]$/.test(out)) out += /[.…]/.test(punct) ? '.' : '';
  } else out = b + punct;

  // 뜻을 보태지 않는 추임새
  if (era === 'mix') {
    const good = GOOD.test(m[2]) && !sad && !NEG.test(m[2]), rate = [0, 0, 45, 85][lv];
    if (p && p.kind === 'say' && !greeting) {
      if (!state.lead && !/^\S{1,4},|^그/.test(b) && chance(rate) && (good || sad || !NEG.test(m[2]))) { out = pick(good ? ['이야~ ', '캬~ ', /앗싸/.test(out) ? '우와~ ' : '앗싸~ '] : sad ? ['아이고~ ', '에구구~ '] : ['야, ', '있잖냐, ', '어디 보자~ ']) + out; state.lead = true; }
      else { state.lead = false; if (good && chance(rate)) out += pick([' 오예~!', ' ^^', ' 얼씨구~!']); }
    }
  } else if (era === 2000) {
    if (lv > 2 && p && p.pos === 'a') out = out.replace(/오나전 (?=\S+$)/, () => { note('너무', '캐-', '아주, 많이. 형용사 앞에 붙이던 말'); return '캐'; });
    if (p && p.kind === 'say' && !greeting && chance([0, 0, 60, 90][lv])) {
      const wow = /무섭|무서|놀라|놀랐|놀랍|충격|춥|추워|추웠|비싸|비쌌/.test(m[2]), neg = NEG.test(m[2]) || /아니|입원|수술|사고|병원|응급|해고|이혼|파산|불합격|탈락|불이 났/.test(m[2]);
      const low = sad || /안타깝|안타까|안쓰러|안쓰럽|불쌍/.test(m[2]), good = GOOD.test(m[2]) && !low && !neg;
      const add = wow ? [' ㄷㄷㄷ', ' ㅎㄷㄷ'] : low ? [' OTL', ' ㅠㅠ'] : good ? [' 우왕ㅋ굳ㅋ', ' ^^', ' ㅋㅋ'] : neg ? [] : [' ㅋㅋ', ' ㅋㅋㅋ'];
      if (add.length) out = out.replace(/[~.]$/, '') + pick(add);
    }
  } else if (!grief && p) {
    const rate = [0, 0, 45, 85][lv];
    if (era === 80) {
      if (p.kind === 'say' && !greeting && !state.lead && chance(rate) && !/^(그|허나|헌데|왜냐|글쎄)|^\S{1,4},/.test(b)) { out = pick(sad ? ['거참, ', '아이고, '] : ['아 글쎄, ', '거 뭐냐, ', '에헴, ']) + out; state.lead = true; }
      else { state.lead = false; if (!sad && !NEG.test(b) && p.kind === 'say' && lv > 2 && chance(50)) out += ' 허허.'; }
    } else if (lv > 1 && (sad || !NEG.test(b)) && chance(rate)) out += ' ' + pick(sad ? ['ㅠ.ㅠ', '-_-;'] : q ? ['^^?', '*.*'] : ['^^', '*^^*', '^_^', '^o^']);
  }
  return pre + out + post;
}

export function translate(text: string, { era = 'mix', level = 2, seed = 0 }: Options = {}): Translation {
  // 따옴표 안, 주소, 이메일은 그대로 둔다
  const kept: string[] = [], hold = (s: string) => { kept.push(s); return String.fromCharCode(0xe000 + kept.length - 1); };
  const masked = text.replace(/[\ue000-\uf8ff]/g, '').replace(/https?:\/\/\S+|[\w.+-]+@[\w-]+\.[\w.]+|"[^"\n]*"|“[^”\n]*”|‘[^’\n]*’|「[^」\n]*」|『[^』\n]*』|'[^'\n]*'/g, hold);
  const notes: Note[] = [], state: State = { prev: '', lead: false };
  const parts = masked.match(/\n+|[^\n]+?(?:[.!?…~。？！]+(?=\s|$)[ \t]*|(?=\n|$))/g) || [];
  const out = parts.map((s, i) => /^\n+$/.test(s) ? s : sentence(s, era === 'mix' ? era : +era as Era, +level as Level, seed + ':' + i, state, notes)).join('');
  return { text: out.replace(/[\ue000-\uf8ff]/g, c => kept[c.charCodeAt(0) - 0xe000] ?? ''), notes };
}
