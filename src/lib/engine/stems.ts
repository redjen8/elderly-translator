import { J, com, dec, isH, jong, last, setJ, words } from './hangul.ts';
import type { Pos, Stem } from './types.ts';

// ---------- 용언 사전 ----------
export const V = words(`가 오 보 주 하 되 사 자 타 서 쓰 끄 뜨 마시 먹 읽 앉 입 신 씻 찾 받 잡 웃 벗 믿 닫 얻 넣 놓 쌓 낳 듣 걷 묻 깨닫 싣 돕 줍 굽 눕 짓 낫 잇 붓 젓
  만들 알 살 놀 팔 열 울 걸 들 날 불 빌 돌 밀 풀 썰 졸 흔들 떠들 줄 늘 말 모르 부르 고르 흐르 오르 누르 자르 기르 서두르 따르 들르 치르 배우 싸우 키우 지우 세우 피우 외우 채우 태우 나누 바꾸 꾸 추 두
  기다리 다니 빌리 버리 내리 올리 달리 걸리 들리 누리 그리 살리 돌리 놀리 알리 때리 틀리 어울리 가리키 시키 지키 마치 고치 다치 미치 지 이기 즐기 남기 옮기 넘기 숨기 생기 챙기 웃기 느끼 아끼
  던지 만지 가지 보내 지내 끝내 내 꺼내 나타나 나 만나 일어나 떠나 끝나 태어나 지나 깨 매 메 세 베 건너 켜 펴 건네 보이 움직이 줄이 높이 먹이 붙이 쌓이 모이 속이 끓이 죽이 쓰이 놓이 섞이 망설이 반짝이
  남 참 감 넘 숨 심 닮 굶 잃 앓 끓 늙 바라 자라 놀라 모자라 뛰 쉬 바뀌 사귀 튀 잊 찢 꽂 찍 막 녹 썩 익 묶 볶 깎 닦 섞 겪 계시 주무시 드시 잡수시 돌아가시 모시 견디 비 피 치 켜지 헤어지 떨어지 데리 막히 잡히 밀리 팔리 열리 닫히 읽히 잠기 쌓이 멈추 비추 맞추 갖추 낮추 늦추 감추 그치 스치 펼치 넘치 훔치 부딪치 도망치 적시 식히 익히 입히 앉히 눕히 밝히 괴롭히 부탁드리 드리
  나가 나오 들어가 들어오 돌아가 돌아오 올라가 올라오 내려가 내려오 다녀오 짜증나 화나 열받 겁나 생각나 기억나 지치 질리 망하 꼬이 설레 깎이 밀리 부러지 쓰러지 뒤집어지 사라지`);
export const A = words(`좋 많 맞 싫 편찮 괜찮 귀찮 작 적 높 낮 넓 좁 짧 길 멀 달 힘들 얇 두껍 무겁 가볍 춥 덥 뜨겁 차갑 맵 싱겁 어렵 쉽 귀엽 아름답 고맙 반갑 즐겁 무섭 외롭 그립 부럽 가깝 어둡 시끄럽 더럽 부드럽 새롭 해롭
  예쁘 이쁘 나쁘 바쁘 아프 슬프 기쁘 고프 크 싸 비싸 차 짜 다르 빠르 푸르 느리 흐리 어리 시리 졸리 배부르 목마르 젊 늦 밝 맑 붉 낡 굵 싶 같 옳 깊 얕 그렇 이렇 어떻 저렇 빨갛 파랗 노랗 하얗 까맣`);
const AH = new Set(words(`위독 위급 위태 참담 비참 중요 필요 행복 건강 피곤 심심 편 편리 불편 유명 조용 친절 깨끗 따뜻 시원 복잡 간단 가능 불가능 완벽 특별 특이 이상 비슷 똑똑 착 급 다양 충분 부족 안전 위험 정확 확실 분명 당연 뻔 심 심각 강 약 순수 미안 죄송 답답 우울 불안 궁금 신기 대단 훌륭 솔직 성실 뚱뚱 날씬 쌀쌀 썰렁 한가 화려 소중 부지런 지루 황당 억울 섭섭 서운 창피 든든 튼튼 뿌듯 허전 고소 달콤 새콤 씁쓸 진 연 신선 상쾌 유쾌 불쾌 유리 불리 적당 완전 친 절실 간절 익숙 험 멍청 무식 유치 촌스러 얌전 막막 섬세 거대 웅장 평범 평온 푸짐 짭짤 담백 느끼`));
const LAX = new Set(['따르', '들르', '치르', '푸르']);
const irrB = (s: string) => jong(s) === J.ㅂ && !/[좁잡입씹뽑접업집꼽]$/.test(s);
const irrD = (s: string) => /(듣|걷|묻|깨닫|싣)$/.test(s);
const irrS = (s: string) => /(짓|낫|잇|붓|젓)$/.test(s);
const irrH = (s: string) => /[렇떻갛랗얗맣]$/.test(s);

// 아/어 활용형
export function hae(s: string): string {
  if (/하$/.test(s)) return s.slice(0, -1) + '해';
  if (irrH(s)) { const [a, b] = dec(last(s)); return s.slice(0, -1) + com(a, b === 2 ? 3 : 1, 0); }
  if (irrB(s)) return setJ(s, 0) + (/(돕|곱)$/.test(s) ? '와' : '워');
  if (irrD(s)) s = setJ(s, J.ㄹ);
  else if (irrS(s)) { const v = dec(last(s))[1]; return setJ(s, 0) + (v === 0 || v === 8 ? '아' : '어'); }
  const [a, b, c] = dec(last(s)), h = s.slice(0, -1), bright = (v: number) => v === 0 || v === 8 || v === 2;
  if (c) return s + (bright(b) ? '아' : '어');
  if (last(s) === '르' && !LAX.has(s) && h) return setJ(h, J.ㄹ) + (bright(dec(last(h))[1]) ? '라' : '러');
  if (b === 18) return h + com(a, h && isH(last(h)) && bright(dec(last(h))[1]) ? 0 : 4, 0);
  if (b === 8) return h + com(a, 9, 0);
  if (b === 13) return h + com(a, 14, 0);
  if (b === 20) return h + com(a, 6, 0);
  if (b === 11) return h + com(a, 10, 0);
  if (b === 16) return s + '어';
  return s;
}
// 으-계열 어미가 붙는 꼴: 먹→먹으, 돕→도우, 듣→들으, 만들→만들
export function eu(s: string): string {
  if (irrH(s)) return setJ(s, 0);
  if (irrB(s)) return setJ(s, 0) + '우';
  if (irrD(s)) return setJ(s, J.ㄹ) + '으';
  if (irrS(s)) return setJ(s, 0) + '으';
  const j = jong(s);
  return j && j !== J.ㄹ ? s + '으' : s;
}
export const dropL = (s: string) => jong(s) === J.ㄹ ? setJ(s, 0) : s;

const HAE = new Map<string, Stem>();
for (const [list, pos] of [[A, 'a'], [V, 'v']] as [string[], Pos][]) for (const s of list) { const k = hae(s); if (!HAE.has(k)) HAE.set(k, { s, pos }); }
HAE.set('나', { s: '나', pos: 'v' });
HAE.set('봬', { s: '보', pos: 'v' });
const Lstems = [...V, ...A].filter(s => jong(s) === J.ㄹ).sort((a, b) => b.length - a.length);
export const Aset = [...A].sort((a, b) => b.length - a.length), Vset = [...V].sort((a, b) => b.length - a.length);
export const word = (s: string): string => s.split(/\s/).pop() ?? '';

export function posOf(s: string): Pos {
  const w = word(s);
  if (/[있없]$/.test(w) || jong(w) === J.ㅆ) return 'p';
  if (/(않|못하)$/.test(w)) {
    const prev = s.trim().split(/\s+/).slice(0, -1).pop() || '';
    const m = prev.match(/^(.+?)지(는|도|를)?$/);
    return m && posOf(m[1]) !== 'v' ? 'a' : 'v';
  }
  if (/하$/.test(w)) return AH.has(w.slice(0, -1)) ? 'a' : 'v';
  if (/(스럽|롭|답)$/.test(w) && w.length > 1) return 'a';
  if (/시$/.test(w) && w.length > 1 && !/(마|계|주무|드|모)시$/.test(w)) return posOf(s.slice(0, -1).replace(/으$/, ''));
  const a = Aset.find(x => w.endsWith(x)), v = Vset.find(x => w.endsWith(x));
  if (w === a) return 'a';
  if (w === v) return 'v';
  return a && (!v || a.length > v.length) && (a.length > 1 || jong(a)) ? 'a' : 'v';
}

// 받침을 뺀 꼴(만드·가)에서 어간 복원
export function restoreL(s: string): string {
  const w = word(s);
  if (/시$/.test(w)) return s;
  if (V.includes(w) || A.includes(w)) return s;
  const L = Lstems.find(x => w === setJ(x, 0) || (x.length > 1 && w.endsWith(setJ(x, 0))));
  return L ? setJ(s, J.ㄹ) : s;
}
export const verb = (s: string): Stem => ({ s, pos: posOf(s) });
export const cop = (n: string): Stem => {
  if (/(^|\s)(것|거)$/.test(n)) return { s: n.replace(/것$/, '거'), pos: 'c' };
  return { s: n, pos: 'c' };
};

export function fromHae(body: string, strict: boolean): Stem | null {
  const w = word(body), head = body.slice(0, body.length - w.length);
  if (/ㅆ/.test(w)) return null;
  const m = w.match(/^(.*)어$/);
  if (m && jong(m[1]) === J.ㅆ) return { s: head + m[1], pos: 'p' };
  if (m && /[있없]$/.test(m[1])) return { s: head + m[1], pos: 'p' };
  if (w === '않아' || w === '못해') return verb(head + (w === '않아' ? '않' : '못하'));
  if (w === '들어' && /(음악|노래|소리|이야기|얘기|라디오|수업|강의|말|소식)(을|를|도|만)?\s/.test(head)) return { s: head + '듣', pos: 'v' };
  if (w === '걸어' && !/(전화|옷|말|시비|기대)(을|를)?\s*$/.test(head)) return { s: head + '걷', pos: 'v' };
  if (/해$/.test(w)) return verb(head + w.slice(0, -1) + '하');
  if (/(스러|로|다)워$/.test(w)) return { s: head + setJ(w.slice(0, -1), J.ㅂ), pos: 'a' };
  for (let i = 0; i < w.length; i++) {
    const k = w.slice(i), hit = HAE.get(k);
    if (!hit) continue;
    if (i && strict && k.length === 1 && !/[아어해여와워려져]$/.test(w.slice(0, i))) return null;
    return { s: head + w.slice(0, i) + hit.s, pos: hit.pos };
  }
  return null;
}

// 들뜬 반말: 높임말도 반말로 바꾼다
export const bare = (s: string) => {                                   // 앉으(세요) → 앉, 도우(세요) → 돕
  const w = word(s), head = s.slice(0, s.length - w.length);
  if (/(^|지\s*)마$/.test(w)) return s.slice(0, -1) + '말';
  if (w === '드') return head + '먹';
  if (w === '주무') return head + '자';
  const b = /우$/.test(w) && w.length > 1 && !V.includes(w) ? setJ(w.slice(0, -1), J.ㅂ) : '';
  if (V.includes(b)) return head + b;
  return /으$/.test(w) && jong(w.slice(0, -1)) ? s.slice(0, -1) : restoreL(s);
};
