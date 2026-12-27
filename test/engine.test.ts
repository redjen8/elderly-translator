import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { another, translate, type EraId } from '../src/lib/engine/index.ts';

type EraArg = EraId | 80 | 90 | 2000;
const runs = (t: string, era: EraArg, level: 1 | 2 | 3 = 2) => Array.from({ length: 60 }, (_, seed) => translate(t, { era, level, seed }).text);
const all = (t: string, era: EraArg, re: RegExp, level?: 1 | 2 | 3) => runs(t, era, level).forEach(o => assert.match(o, re, `${t} → ${o}`));
const none = (t: string, era: EraArg, re: RegExp, level?: 1 | 2 | 3) => runs(t, era, level).forEach(o => assert.doesNotMatch(o, re, `${t} → ${o}`));

test('활용이 맞다', () => {
  all('음악을 들어요.', 80, /듣는/);
  all('케이크를 만듭니다.', 80, /만드는|만든/);
  all('날씨가 추워요.', 80, /춥/);
  all('저것은 사과다.', 80, /사과(라|란|구먼)/);
  all('그는 학생이다.', 80, /학생이(라|란|구먼)/);
  all('다음 줄이다.', 80, /줄이(라|란|구먼)/);
  all('이게 뭐야?', 80, /뭔(가|감)\?/);
});

test('부정, 추측, 물음, 부탁이 뒤집히지 않는다', () => {
  for (const era of [80, 90] as const) {
    all('나는 가지 않는다.', era, /가지 않/);
    all('그것은 사실이 아니다.', era, /사실이 아[니닙님]/);
    all('내일 비가 올 것이다.', era, /올 [거겁검]/);
    all('밥 먹었어?', era, /먹었.*\?/);
    all('문을 닫아 주세요.', era, /닫아 주(십쇼|세여)/);
    all('저기 좀 봐.', era, /보라구/);
    all('걱정하지 마.', era, /하지 말라구/);
  }
});

test('높임 여부를 지킨다', () => {
  all('어제 영화를 봤습니다.', 80, /(니다|구먼요|뭡니까)[~!]?$/);
  none('어제 영화를 봤다.', 80, /니다|요[~!]?$/);
  all('밥을 먹었어.', 90, /(당|엉|넹)~/);
});

test('따옴표 안, 주소, 숫자는 그대로 둔다', () => {
  for (const era of [80, 90] as const) {
    all('그는 "너무 좋다. 최고다."라고 말했다.', era, /"너무 좋다\. 최고다\."라고/);
    all('https://a.com/드라마 에 들어갔다.', era, /https:\/\/a\.com\/드라마 에/);
    all('원주율은 3.14이다.', era, /3\.14/);
  }
});

test('낱말을 바꾸면 조사도 맞춘다', () => {
  all('카페는 드라마를 틀었다.', 80, /커피숍은 연속극을/);
  none('카페인이 많다.', 80, /커피숍/);
});

test('부고에는 장난을 붙이지 않는다', () => {
  for (const era of [80, 90] as const) none('할머니가 돌아가셨습니다.', era, /[~^!]|허허|글쎄|에헴|당/, 3);
  for (const lv of [2, 3] as const) none('시험에 떨어졌다.', 90, /\^/, lv);
});

test('줄바꿈과 빈 입력을 지킨다', () => {
  assert.equal(translate('').text, '');
  assert.equal(translate('hello world.').text, 'hello world.');
  runs('비가 온다.\n\n바람이 분다.', 80).forEach(o => assert.equal(o.split('\n').length, 3));
});

test('들뜬 늙크크: 반말로 바꾸되 뜻은 지킨다', () => {
  all('날씨가 정말 좋습니다.', 'mix', /날씨가 완전 캡짱/);
  all('제가 떡볶이를 살게요.', 'mix', /내가 떡볶이를 쏜다!/);
  all('내가 서울에서 살게.', 'mix', /서울에서 살게/);
  all('그건 너무 치사하다.', 'mix', /치사빤스/);
  all('정말 통쾌했다.', 'mix', /핵사이다였/);
  none('이 노래가 최고다.', 'mix', /이다니까/);
  all('기분이 좋지 않다.', 'mix', /좋지 않/);
  none('기분이 좋지 않다.', 'mix', /캡짱|오예|앗싸|\^/, 3);
  all('그것은 사실이 아니다.', 'mix', /사실이 아[니닌]/);
  all('내일 비가 올 것이다.', 'mix', /올 거/);
  all('이거 비싸요?', 'mix', /비싸냐.*\?$/, 3);
  all('많이 드세요.', 'mix', /많이 먹어라/);
  all('들어가지 마세요.', 'mix', /들어가지 마라/);
  all('저는 제 가방을 저 책상에 뒀습니다.', 'mix', /나는 내 가방을 저 책상에 뒀/);
  all('할머니가 어제 돌아가셨습니다.', 'mix', /^할머니가 어제 돌아가셨습니다\.$/, 3);
});

test('들뜬 늙크크: 짤에서 가져온 표현', () => {
  assert.ok(runs('알겠습니다.', 'mix').some(o => /오케이 휘비고~!/.test(o)));
  assert.ok(runs('야호!', 'mix').some(o => /오예~ 오케이 휘비고~!/.test(o)));
  all('이거 정말 좋지 않아요?', 'mix', /이거 완전 개꿀 캡짱 아니냐.*\?$/);
  all('몸이 정말 좋지 않아요?', 'mix', /좋지 않/);
  all('이 노래는 정말 좋지 않아.', 'mix', /좋지 않/);
  all('너무 치사했죠.', 'mix', /치사빤스 왕빤스 타잔빤스였/);
  none('너무 치사했죠?', 'mix', /빤스/);
  all('맞아요, 그건 비겁했어요.', 'mix', /맞지맞지, 그건 치사빤스/);
  all('커피 한 잔 살게요.', 'mix', /커피 한 잔 쏜다!/);
  all('떡볶이는 제가 쏠게요.', 'mix', /떡볶이는 내가 쏜다!/);
  for (const s of ['혼자 살게요.', '저녁에 살게요.', '화살은 내가 쏠게.']) none(s, 'mix', /쏜다/);
  all('또래와 독서실에 갔어요.', 'mix', /동년배와 공부방에 갔/);
  none('교통사고가 났어요. 알겠습니다. 맞아요, 정말 비겁했죠.', 'mix', /휘비고|빤스|맞지맞지/, 3);
});

test('00년대 누리꾼: 하삼체로 바꾸되 뜻은 지킨다', () => {
  all('오늘 날씨가 너무 춥다.', 2000, /오나전 춥(삼|다오)/, 2);
  all('오늘 날씨가 너무 춥다.', 2000, /캐춥(삼|다오)/, 3);
  all('이 노래가 최고다.', 2000, /킹왕짱이(삼|라오)/);
  all('이게 뭐야?', 2000, /이게 뭥미\?/);
  all('어제 열심히 공부했어요.', 2000, /열공했/);
  all('지금 어디예요?', 2000, /어디삼\?/);
  all('문을 닫아 주세요.', 2000, /닫아 주[삼셈]/);
  all('케이크를 만드세요.', 2000, /만드[삼셈]/);
  all('걱정하지 마.', 2000, /하지 마[삼셈]/);
  all('나는 가지 않는다.', 2000, /가지 않/);
  all('그것은 사실이 아니다.', 2000, /사실이 아니[^ㅋ]*$/);
  all('내일 비가 올 것이다.', 2000, /올 거/);
  all('그는 "너무 좋다. 최고다."라고 말했다.', 2000, /"너무 좋다\. 최고다\."라고/);
  all('할머니가 돌아가셨습니다.', 2000, /^할머니가 돌아가셨습니다\.$/, 3);
  for (const s of ['아버지가 입원했다.', '시험에 불합격했다.', '그 사람이 너무 불쌍하다.', '회사에 늦었다.']) none(s, 2000, /ㅋ|\^/, 3);
});

test('00년대 누리꾼: 2010년대 이후 말이 섞이지 않는다', () => {
  const recent = /ㄹㅇ|레알|개꿀|핵|갓|존맛|JMT|TMI|꿀잼|노잼|대박사건|인정|ㅇㅈ|레전드|폼 미쳤|킹받|억까|갑분싸|헐랭|심쿵|극혐|어쩔|머선|무야호|점메추|개춥|개좋|(음|슴|임|함)[.~]?( |$)|새오|에오/;
  const lines = ['오늘 날씨가 너무 춥다.', '날씨가 정말 좋습니다.', '정말 통쾌했다.', '이득이다.', '이 노래가 최고다.', '그건 황당하다.', '정말 멋있어요.', '너무 안타까워요.', '솔직히 조금 비싸요.', '당연하지.', '고맙습니다.', '같이 가자.', '너무 무서웠어요.', '밥을 먹었다.', '그건 너무 치사하다.', '주말에 같이 영화 볼까요?'];
  for (const s of lines) for (const lv of [1, 2, 3] as const) none(s, 2000, recent, lv);
});

const ERAS = ['mix', 80, 90, 2000] as const;
const CHEER = /ㅋ|\^|오예|얼씨구|앗싸|캬|이야~|우와|허허|에헴|말씀|고고씽|짜샤|이거야|이겁니다/;

test('나쁜 소식에는 웃는 표현을 붙이지 않는다', () => {
  const bad = ['할아버지가 위독하세요.', '교통사고가 났어요.', '월급이 깎였어요.', '월급이 안 들어왔어요.', '휴가가 취소됐어요.', '회사에서 잘렸어요.', '아빠가 암이래.', '할머니가 편찮으세요.',
    '할머니가 돌아가셨어.', '친구가 입원했대.', '동생이 다리를 다쳤어요.', '지갑을 잃어버렸어.', '남자친구랑 헤어졌어요.', '짜증나', '집에 불이 났어요.', '많이 아프세요?'];
  for (const s of bad) for (const era of ERAS) for (const lv of [1, 2, 3] as const) none(s, era, CHEER, lv);
  for (const era of ['mix', 2000] as const) all('할아버지가 위독하세요.', era, /^할아버지가 위독하세요\.$/, 3);
});

test('큰일이 있는 글은 다른 문장도 들뜨지 않는다', () => {
  for (const era of ERAS) {
    none('교통사고가 났어요. 내일 약속은 못 가요. 날씨가 좋네요. 같이 가요. 떡볶이는 내가 살게.', era, CHEER, 3);
    none('할머니가 돌아가셨어요. 내일 장례식장에 가요. 감사합니다.', era, CHEER, 3);
  }
});

test('나쁜 소식처럼 보이는 말에 속지 않는다', () => {
  none('다치지 않았어요.', 'mix', /아이고|에구구/, 3);
  none('춤을 배운다.', 'mix', /아이고|에구구/, 3);
  none('헤어스타일이 예뻐졌어요.', 'mix', /아이고|에구구/, 3);
  none('가방 사고 싶어요.', 'mix', /아이고|에구구/, 3);
  none('문화유산을 봤어요.', 'mix', /봤어요/);
});

test('함께하자는 말의 뜻을 지킨다', () => {
  for (const s of ['같이 가요.', '같이 가', '저랑 같이 가요.', '오늘은 같이 가요.']) {
    all(s, 'mix', /같이 가자/);
    all(s, 80, /같이 (갑시다|가자구|가세)/);
    all(s, 90, /같이 (갑시당|갑시다여|가여|가자구|가장)/);
    all(s, 2000, /같이 가(삼|셈|자)/);
  }
  for (const s of ['내일 봐요', '내일 봐', '이따 봐요.', '내일 3시에 강남역에서 만나요.']) all(s, 'mix', /(보|만나)자/);
  all('우리 밥 먹어요.', 80, /먹읍시다/);
  all('같이 만들자.', 80, /같이 (만들자구|만드세)/);
  all('가지 맙시다.', 'mix', /가지 말자/);
  // 함께하자는 말이 아닌 것
  for (const s of ['친구랑 같이 가요.', '동생이 같이 가요.', '매일 같이 가요.']) all(s, 'mix', /같이 간/);
  all('같이 안 가요.', 'mix', /안 간/);
  all('내일 영화 봐요.', 'mix', /영화 본/);
});

test('짧은 반말도 바꾼다', () => {
  const plain = (s: string) => s.replace(/[\s~!.?]/g, '');
  for (const s of ['졸려', '짜증나', '오늘 뭐 먹지?', '친구가 결혼한대', '비 와', '안 가', '뭐해', '왜 안 와', '맛있지?', '나 집에 갈래', '배고픈데', '밥 먹었음', '이거 봐봐', '오늘 회사 안 감'])
    for (const era of ['mix', 2000] as const) runs(s, era).forEach(o => assert.notEqual(plain(o), plain(s), `${s} → ${o}`));
  for (const s of ['졸려', '짜증나', '오늘 뭐 먹지?', '친구가 결혼한대', '나 집에 갈래'])
    for (const era of [80, 90] as const) assert.ok(runs(s, era).some(o => plain(o) !== plain(s)), s);
  all('졸려', 'mix', /졸리|졸린/);
  all('친구가 결혼한대', 'mix', /결혼한(다더라|다지|대)/);
  all('지금 뭐해', 'mix', /뭐하냐.*\?$/);
  all('왜 그래?', 'mix', /왜 그러냐/);
  for (const s of ['침대', '노래', '내 강아지', '회의 안건']) for (const era of ERAS) assert.deepEqual([...new Set(runs(s, era))], [s]);
});

test('"다르게 바꾸기"는 다른 결과를 낸다', () => {
  for (const s of ['졸려', '같이 가요.', '밥 먹었어?', '문을 닫아 주세요.', '날씨가 정말 좋습니다.', '감사합니다.', '죄송해요.', '이게 뭐야?', '못 가', '이거 비싸네요.', '월급이 깎였어요.', '안녕하세요.'])
    for (const era of ERAS) for (const level of [1, 2, 3] as const) {
      let seed = 0; const seen = new Set<string>();
      for (let i = 0; i < 12; i++) {
        const before = translate(s, { era, level, seed }).text;
        const next = another(s, { era, level, seed }, seen);
        assert.ok(next !== null, `${s} ${era}/${level}`);
        seed = next;
        assert.notEqual(translate(s, { era, level, seed }).text, before);
      }
    }
  assert.equal(another('할아버지가 위독하세요.', { era: 'mix', level: 2 }), null);
});

test('오래된 Safari가 읽지 못하는 정규식을 쓰지 않는다', () => {
  const dir = new URL('../src/lib/', import.meta.url);
  const files = readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter(f => /\.(ts|svelte)$/.test(f));
  assert.ok(files.length > 10);
  for (const f of files) assert.doesNotMatch(readFileSync(new URL(f, dir), 'utf8').replace(/^\s*\/\/.*$/gm, ''), /\(\?<[!=]/, f);
  for (const s of ['세계유산을 봤어요.', '자연유산을 봤어요.', '유산균을 먹었어요.']) none(s, 'mix', /요\.$/);
  for (const s of ['유산했어요.', '아이를 유산했어요.', '전화 유산 소식을 들었어요.']) all(s, 'mix', /요\.$/);
});
