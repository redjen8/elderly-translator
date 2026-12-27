import { J, jong, setJ } from './hangul.ts';
import { heard, isLet, stem, wants } from './intent.ts';
import { A, V, bare, cop, dropL, fromHae, posOf, restoreL, verb, word } from './stems.ts';
import type { Clause, Parsed, Polite, Pos, Stem, TailTag } from './types.ts';

// ---------- 문장 끝 분석 ----------
// 알아내지 못하면 null을 돌려주고, 부르는 쪽은 원래 말끝을 그대로 둔다
export function parse(b: string, q: boolean): Parsed | null {
  const w = word(b);
  let m: RegExpMatchArray | null;
  if (/(^|\s)(노래|빨래|침대|올해)$/.test(b)) return null;
  const R = (kind: Clause['kind'], polite: Polite, o: Stem & { yo?: string } | null): Clause | null => o && { kind, polite, ...o };
  const subj = /(께서|[가-힣](은|는|이|가))\s/.test(b.replace(/(많|같|높|깊|없|굳|일찍|틈틈|곰곰)이(?=\s)/g, ''));
  // 존대
  if (/(십시오|십시요|십쇼)$/.test(b)) return { kind: 'req', polite: 2, s: b.replace(/십시[오요]$|십쇼$/, '') };
  if (/세요$/.test(b) && !/(이|아니)세요$/.test(b)) {
    const s = b.slice(0, -2);
    if (!q && !subj) return { kind: 'req', polite: 2, s };
    return R(q ? 'ask' : 'say', 2, { s: s + '시', pos: posOf(s.replace(/으$/, '')) });
  }
  if (/(으|이)?ㅂ시다$|읍시다$/.test(b) || (/시다$/.test(b) && jong(b.slice(0, -2)) === J.ㅂ)) return { kind: 'let', polite: 2, s: bare(setJ(b.replace(/시다$/, ''), 0)) };
  if ((m = b.match(/^(.*)습(니다|니까)$/s))) return R(m[2] === '니까' ? 'ask' : 'say', 2, verb(m[1]));
  if ((m = b.match(/^(.*)(니다|니까)$/s)) && jong(m[1]) === J.ㅂ) {
    const kind = m[2] === '니까' ? 'ask' : 'say', s = setJ(m[1], 0), x = word(s);
    if (/(^|\s)거$/.test(s)) return R(kind, 2, cop(s));
    if (x === '아니') return R(kind, 2, { s, pos: 'c' });
    if (/이$/.test(x) && x.length > 1 && !V.some(v => v.endsWith('이') && x.endsWith(v))) return R(kind, 2, cop(s.slice(0, -1)));
    return R(kind, 2, verb(restoreL(s)));
  }
  if (/아니(에|예)요$/.test(b)) return R(q ? 'ask' : 'say', 2, { s: b.slice(0, -2), pos: 'c' });
  if ((m = b.match(/^(.*?)(이에요|이예요|예요|에요)$/s)) && m[1]) return R(q ? 'ask' : 'say', 2, cop(m[1]));
  const cas = b.replace(/요$/, ''), po = cas === b ? 1 : 2, hd = heard(cas), wt = !hd && wants(cas);
  if (hd) return { kind: 'heard', polite: po, s: hd, cut: b };
  if (wt) return { kind: 'want', polite: po, s: wt, cut: b };
  for (const [re, tag] of [[/네요$/, '네요'], [/군요$/, '군요'], [/(지요|죠)$/, '지요'], [/거든요$/, '거든요'], [/(는|은|ㄴ|한|던|인)데요$/, '데요'], [/게요$/, '게요'], [/까요$/, '까요'], [/고요$/, '요']] as [RegExp, TailTag][])
    if (re.test(b)) return { kind: 'tail', tag, cut: b };
  if (q && /나요$/.test(b)) return { kind: 'tail', tag: '나요', cut: b };
  if (q && /가요$/.test(b) && jong(b.slice(0, -2)) === J.ㄴ) return { kind: 'tail', tag: '나요', cut: b };
  if (q && /는가요$/.test(b)) return { kind: 'tail', tag: '나요', cut: b };
  if (!q && !subj && /줘요$/.test(b)) return { kind: 'req', polite: 2, s: b.slice(0, -2) + '주' };
  const doing = q && /(^|\s)(왜|누가)\s(.*\s)?(그|이|저)래요?$/.test(b);   // 왜 그래 = 왜 그러냐
  if (doing && !/요$/.test(b)) return R('ask', 1, { s: b.slice(0, -1) + '러', pos: 'v' });
  if (/요$/.test(b)) {
    if (doing) return R('ask', 2, { s: b.slice(0, -2) + '러', pos: 'v', yo: b });
    const o = fromHae(b.slice(0, -1), false);
    if (!q && o && o.pos === 'v' && isLet(b, o.s)) return { kind: 'let', polite: 2, s: o.s, yo: b };
    return o ? R(q ? 'ask' : 'say', 2, { ...o, yo: b }) : { kind: 'tail', tag: '요', cut: b };
  }
  // 해라체
  if (/다$/.test(b) && w.length > 1) {
    const s = b.slice(0, -1), x = word(s);
    const k = q ? 'ask' : 'say';
    if (/[있없]$/.test(x) || jong(x) === J.ㅆ) return R(k, 0, { s, pos: 'p' });
    if (/는$/.test(x) && jong(x.slice(0, -1))) return R(k, 0, { s: s.slice(0, -1), pos: 'v' });
    if (jong(x) === J.ㄴ && x !== '신' && x !== '안') return R(k, 0, { s: restoreL(setJ(s, 0)), pos: 'v' });
    if (x === '안') return R(k, 0, { s: setJ(s, J.ㄹ), pos: 'v' });
    if (x === '아니') return R(k, 0, { s, pos: 'c' });
    if (/이$/.test(x) && x.length > 1) return R(k, 0, cop(s.slice(0, -1)));
    if (jong(x) || /하$/.test(x) || A.some(a => x === a || (a.length > 1 && x.endsWith(a)))) return R(k, 0, { s, pos: jong(x) || /하$/.test(x) ? (V.includes(x) ? 'v' : 'a') : 'a' });
    if (/시$/.test(x) && posOf(x) === 'a') return R(k, 0, { s, pos: 'a' });
    return R(k, 0, V.includes(x) && x.length > 1 ? { s, pos: 'v' } : cop(s));
  }
  // 묻는 말
  if (q) {
    if (/까$/.test(b)) return { kind: 'tail', tag: '까', cut: b };
    if (/(는가|은가|인가|는감)$/.test(b)) return { kind: 'tail', tag: '가', cut: b };
    if ((m = b.match(/^(.*?)(으냐|느냐|냐|니)$/s)) && m[1] && w !== '아니') {
      const s = m[1], x = word(s);
      if (/이$/.test(x) && x.length > 1 && !V.some(v => v.endsWith('이') && x.endsWith(v))) return R('ask', 1, cop(s.slice(0, -1)));
      return R('ask', 1, verb(restoreL(s)));
    }
    if (/나$/.test(b) && jong(b.slice(0, -1)) === J.ㅆ) return R('ask', 1, { s: b.slice(0, -1), pos: 'p' });
  }
  // 해체
  if (/(^|\s)아니야$/.test(b)) return R(q ? 'ask' : 'say', 1, { s: b.slice(0, -1), pos: 'c' });
  if ((m = b.match(/^(.*[^,\s])야$/s)) && !/,\s*\S+$/.test(b) && w.length > 1) {
    const n = /이$/.test(m[1]) && jong(m[1].slice(0, -1)) ? m[1].slice(0, -1) : m[1];
    return R(q ? 'ask' : 'say', 1, cop(n));
  }
  if (/자$/.test(b) && w.length > 1) { const x = w.slice(0, -1); if (V.some(v => x === v || (x.endsWith(v) && v.length > 1)) || /(하|말|가|오|보|주)$/.test(x)) return { kind: 'let', polite: 1, s: b.slice(0, -1) }; }
  if (/라$/.test(b) && w.length > 1) {
    if (/(^|\s)(마|말아)라$/.test(b)) return { kind: 'req', polite: 0, s: b.replace(/(마|말아)라$/, '말') };
    const o = fromHae(b.slice(0, -1), true);
    if (o && o.pos === 'v') return { kind: 'req', polite: 0, s: o.s };
  }
  if (/(구나|군)$/.test(b) && w.length > 1) return { kind: 'tail', tag: '구나', cut: b };
  if (/네$/.test(b) && w.length > 1 && (posOf(w.slice(0, -1)) !== 'v' || /[^\s]이네$/.test(w) || V.some(v => dropL(v) === w.slice(0, -1) || w.slice(0, -1).endsWith(dropL(v)) && v.length > 1) || /하네$/.test(w))) return { kind: 'tail', tag: '네', cut: b };
  if (/거든$/.test(b)) return { kind: 'tail', tag: '거든', cut: b };
  if (/음$/.test(b) && (jong(b.slice(0, -1)) === J.ㅆ || /[있없]음$/.test(b))) return R(q ? 'ask' : 'say', 1, { s: b.slice(0, -1), pos: 'p' });
  if (/지$/.test(b) && !/(^|\s)(잡지|(몇|여러|한|두|세|네|이|그|저) ?가지|가지)$/.test(b.replace(/(어디|언제|왜|누구랑) 가지$/, ''))) {
    const o = stem(b.slice(0, -1));
    if (o) return { kind: 'tail', tag: '지', cut: b, ...o };
  }
  if (/데$/.test(b) && jong(b.slice(0, -1)) === J.ㄴ && !/는데$/.test(b)) {
    const s = b.slice(0, -1), o = /[가-힣]인$/.test(s) ? { pos: 'c' } : stem(setJ(s, 0)) || (/운$/.test(s) && A.includes(word(setJ(s.slice(0, -1), J.ㅂ))) ? { pos: 'a' } : null);
    if (o && o.pos !== 'v') return { kind: 'tail', tag: '데', cut: b };
  }
  if (/는데$/.test(b)) return { kind: 'tail', tag: '데', cut: b };
  if (/게$/.test(b) && jong(b.slice(0, -1)) === J.ㄹ) return { kind: 'tail', tag: '게', cut: b };
  if (/잖아$|더라$|더라고$/.test(b)) return { kind: 'tail', tag: '끝', cut: b };
  if (/지 마$/.test(b)) return { kind: 'req', polite: 1, s: b.slice(0, -1) + '말' };
  if (/줘$/.test(w) && !q && !subj) return { kind: 'req', polite: 1, s: b.slice(0, -1) + '주' };
  if (/봐봐$/.test(b)) return { kind: 'req', polite: 1, s: b.slice(0, -1).replace(/봐$/, '보') };
  // "안 감", "못 함"처럼 줄여 쓴 말
  if (/(^|\s)(안|못)\s\S+$/.test(b) && jong(b) === J.ㅁ && stem(restoreL(setJ(b, 0)))) return R(q ? 'ask' : 'say', 1, stem(restoreL(setJ(b, 0))));
  const o = fromHae(b, true);
  if (!o) return null;
  // "저기 좀 봐", "앉아"처럼 시키는 말일 수 있으면 평서문으로 단정하지 않는다
  if (!q && o.pos === 'v' && isLet(b, o.s)) return { kind: 'let', polite: 1, s: o.s };
  const state = /(사랑하|좋아하|싫어하|생각하|모르|알|못하|않|되|짜증나|화나|열받|겁나|생각나|기억나|지치|질리|망하|생기|보이|들리|걸리|모자라|끝나|틀리|미치|꼬이|웃기|설레|떨리|늙)$/.test(o.s)
    || /(^|\s)(비|눈|전화|택배|버스|손님|잠|졸음)(도|만)? (또 |막 |많이 |계속 |안 )?오$/.test(o.s) || /(^|\s)(안|못|맨날|매일|요즘|아직|벌써)\s/.test(b)
    || (/(^|\s)(나|난|나도|저|전|저도)\s/.test(b) && !/(보|주|돕|믿|데리|따라오|기다리)$/.test(o.s));
  if (!q && !subj && o.pos === 'v' && !state)
    return /(^|\s)(좀|빨리|얼른|어서|제발|꼭)\s/.test(b) ? { kind: 'req', polite: 1, s: o.s } : { kind: 'tail', tag: '아', cut: b, s: o.s };
  return R(q ? 'ask' : 'say', 1, o);
}
