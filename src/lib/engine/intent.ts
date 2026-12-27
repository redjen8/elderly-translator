import { J, jong, setJ } from './hangul.ts';
import { A, Aset, V, Vset, cop, restoreL, verb, word } from './stems.ts';
import type { Stem } from './types.ts';

// ---------- 함께하자는 말 ----------
// "같이 가요", "내일 봐요"는 "같이 간다"가 아니라 "같이 가자"는 뜻이다
const MEET = /^(?:(?:그럼|그러면|자|그래|네|응|우리|좋아|꼭|또|다시|곧|조금|있다|이따|이따가|있다가|오늘|내일|모레|나중에|다음|다음에|다음번에|담에|그때|오전|오후|주말에|아침에|점심에|점심때|저녁에|밤에|새벽에|거기서|여기서|\S+에서|\S+[시분주달일]에?|\S+요일에?),?\s+)+(?:봐|봬|만나|통화해|얘기해|이야기해)요?$/;
const WHEN = /(^|\s)(또|다시|곧|있다|이따|이따가|있다가|오늘|내일|모레|나중에|다음|다음에|다음번에|담에|그때|주말에|아침에|점심에|점심때|저녁에|밤에|새벽에|\S+[시분주달일]에|\S+요일에?),?\s/;
export function isLet(b: string, s: string) {
  if (/(살|다니|지내|일하|있|알|모르|좋아하|사랑하|생각하|결혼하|되|않|못하)$/.test(s)) return false;
  if (/(^|\s)(안|못|매일|맨날|항상|늘|자주|가끔|지금|요즘|보통|주로|원래|벌써|아직)\s/.test(b)) return false;
  if (MEET.test(b) && WHEN.test(b)) return true;
  const x = b.replace(/같이|떡볶이|고양이|나들이|놀이|휴가|(오늘|내일|이번에|다음에|주말에|저녁에|점심에)[은는]/g, '같아');
  if (/[가-힣](은|는|이|가|께서)\s/.test(x)) return false;
  if (/(^|\s)(다같이|같이|함께)\s/.test(b)) return /(^|\s)(나|저|우리|저희)(랑|와|하고)\s/.test(b) || !/(랑|와|과|하고)\s(같이|함께)/.test(b);
  return /(^|\s)우리\s(이제|그만|오늘|내일|이따|다음에|나중에|주말에|언제|밥|저녁|점심|아침|술|커피|차|영화|헤어져|화해해|힘내)/.test(b);
}
// 어미를 떼고 남은 말이 용언인지 본다 (강아|지, 침|대 같은 이름씨를 거른다)
export function stem(s: string): Stem | null {
  const w = word(s);
  if (!w) return null;
  if (/[있없]$/.test(w) || jong(w) === J.ㅆ) return { s, pos: 'p' };
  if (/(^|\s)(뭐|누구|어디|언제|얼마|거|아니)$/.test(s)) return { s, pos: 'c' };
  if (/^(않|못하)$/.test(w) || (/(하|되)$/.test(w) && w.length > 1)) return verb(s);
  if (V.includes(w) || A.includes(w) || [...Vset, ...Aset].some(x => x.length > 1 && w.endsWith(x)) || /[아어해여와워려져](가|오|보|주|지|내)$/.test(w)) return verb(s);
  if (/.이$/.test(w) && jong(w.slice(0, -1))) return cop(s.slice(0, -1));
  return null;
}
// 전하는 말: 결혼한대 → 결혼한다, 학생이래 → 학생이라
export function heard(b: string): string | null {
  if (/.이래$/.test(b) && jong(b.slice(0, -2)) && !/(^|\s)\S이래$/.test(b)) return b.slice(0, -1) + '라';
  if (/(^|\s)(진짜|가짜|최고|남자|여자|거)래$/.test(b)) return b.slice(0, -1) + '라';
  if (!/대$/.test(b)) return null;
  const s = b.slice(0, -1), w = word(s);
  if (/는$/.test(w) && w.length > 1) return stem(s.slice(0, -1)) ? s + '다' : null;
  if (jong(w) === J.ㄴ && !/(^|\s)(한|두|세|네|몇|열) ?$/.test(s.slice(0, -w.length)) && stem(restoreL(setJ(s, 0)))) return s + '다';
  const o = stem(s);
  return o && (o.pos === 'p' || o.pos === 'a') ? s + '다' : null;
}
// 하겠다는 말: 갈래 → 가, 먹을래 → 먹
export function wants(b: string): string | null {
  if (!/래$/.test(b) || jong(b.slice(0, -1)) !== J.ㄹ || /빨래$/.test(b)) return null;
  const s = b.slice(0, -1), o = stem(s) || stem(/을$/.test(s) ? s.slice(0, -1) : setJ(s, 0));
  return o && o.pos !== 'c' ? o.s : null;
}
