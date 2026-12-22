import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const code = html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1];
const { translate } = new Function(code + ';return Neulk')();
const runs = (t, era, level = 2) => Array.from({ length: 60 }, (_, seed) => translate(t, { era, level, seed }).text);
const all = (t, era, re, level) => runs(t, era, level).forEach(o => assert.match(o, re, `${t} → ${o}`));
const none = (t, era, re, level) => runs(t, era, level).forEach(o => assert.doesNotMatch(o, re, `${t} → ${o}`));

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
  for (const era of [80, 90]) {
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
  for (const era of [80, 90]) {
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
  for (const era of [80, 90]) none('할머니가 돌아가셨습니다.', era, /[~^!]|허허|글쎄|에헴|당/, 3);
  for (const lv of [2, 3]) none('시험에 떨어졌다.', 90, /\^/, lv);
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
