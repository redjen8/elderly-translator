# 늙크크 번역기

https://elderly-translator.redjen.app

평범한 한국어 문장을 1980~2000년대 말투로 바꿔 주는 웹앱입니다. 서버가 없고, 입력한 글은 브라우저 밖으로 나가지 않습니다.

Svelte 5, Vite, TypeScript로 만들었습니다.

- `index.html`: 제목, 공유 정보, 글꼴
- `src/App.svelte`: 화면 배치와 상태
- `src/lib/components/`: 말투와 진하기 선택, 원래 문장, 결과, 예문, 낱말 풀이, 사진 저장 화면
- `src/lib/engine/`: 변환 엔진. 화면과 무관한 순수 함수
  - `vocab.ts`: 바꿀 낱말과 인사말. 새 표현은 대부분 여기에 넣습니다
  - `stems.ts`, `parse.ts`, `endings.ts`: 어간 활용, 문장 끝 분석, 말끝 붙이기
  - `intent.ts`: 함께하자는 말, 전하는 말, 하겠다는 말 가려내기
  - `patterns.ts`, `translate.ts`: 문장 분위기 판단, 전체 흐름과 추임새
- `src/lib/photo.ts`: 결과를 사진으로 그리기
- `src/app.css`: 말투별 색과 글꼴, 공통 모양
- `public/og.png`: 공유 썸네일. 원본은 `tools/og.html`
- `test/engine.test.ts`: 변환 규칙 검사
- `wrangler.jsonc`: Cloudflare Workers 정적 배포 설정

## 로컬 실행

Node.js 22.18 이상이 필요합니다.

```sh
npm install
npm run dev     # 개발 서버
npm test        # 변환 규칙 검사
npm run check   # 타입 검사
npm run build   # dist/에 배포용 파일 만들기
```

## 자동 배포 연결 (처음 한 번)

1. Cloudflare 대시보드의 **Workers & Pages**에서 **Create application**을 누릅니다.
2. **GitHub**을 고르고 이 저장소를 선택합니다.
3. Worker 이름을 `elderly-translator`로 둡니다. `wrangler.jsonc`의 `name`과 다르면 빌드가 실패합니다.
4. 빌드 명령은 비우고, 배포 명령은 `npx wrangler deploy`로 두고 **Save and Deploy**를 누릅니다. 빌드는 `wrangler.jsonc`의 `build` 설정에 따라 wrangler가 배포 직전에 실행합니다.

그다음부터는 기본 브랜치인 `master`에 푸시할 때마다 배포됩니다. Worker의 **Settings > Builds**에서 운영 브랜치가 `master`인지 확인하세요.
이미 있는 Worker에 저장소를 연결했다면 다음 푸시부터 빌드가 시작됩니다.
정적 파일 요청은 [무료이고 횟수 제한이 없습니다](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/).

## 말투 네 가지

- **들뜬 늙크크** (기본값): 철 지난 유행어와 2010년대 신조어를 섞은 들뜬 반말. 높임말도 반말로 바꿉니다.
- **80년대 아저씨**: -구먼, -단 말이지. 높임 여부를 지킵니다.
- **90년대 PC통신**: -슴다, -네여, 이모티콘.
- **00년대 누리꾼**: -삼, -셈, -다오와 오나전, 킹왕짱, 뭥미. 높임말과 반말을 가리지 않고 하삼체로 바꿉니다.

## 변환 방식

1. 문장을 나누고 따옴표 안, 주소, 이메일은 건드리지 않게 빼 둡니다.
2. 뜻이 같은 낱말만 바꾸고 조사를 맞춥니다. (카페는 → 커피숍은)
3. 문장 끝의 어간, 시제, 높임, 문장 종류를 알아낸 뒤 그 시절 말끝으로 다시 활용합니다.
   "같이 가요", "내일 봐요"처럼 함께하자는 말은 "같이 가자", "내일 보자"로 읽습니다.
4. 뜻이 없는 추임새를 진하기에 따라 붙입니다. 나쁜 소식은 세 단계로 나눕니다.
   - 부고, 위독, 중병(`GRIEF`): 추임새를 붙이지 않고, 들뜬 늙크크와 00년대 누리꾼은 문장을 그대로 둡니다.
   - 사고, 입원, 해고(`HARD`): 글 전체에서 신난 추임새를 뺍니다.
   - 그 밖의 속상한 일(`SAD`): 그 문장은 달래는 말만 붙이고, 바로 다음 문장까지 신난 추임새를 뺍니다.
5. "다르게 바꾸기"는 아직 보여 주지 않은 결과가 나올 때까지 후보를 찾습니다(`another`).

문장 끝을 알아내지 못하면 원래 말끝을 그대로 둡니다.

## 말투 자료

- 90년대 PC통신: [프레시안, 1996년 표현 인용](https://pressian.com/pages/articles/40424), [국립국어원 새국어소식](https://korean.go.kr/nkview/nknews/200201/42_5.html), [주간경향, 1990년대 신조어](https://weekly.khan.co.kr/article/201812171453101), [더팩트, 당근이지](https://news.tf.co.kr/read/life/1006008.htm)
- 요즘 말하는 늙크크 말투: [엘르](https://www.elle.co.kr/article/1913071), [경향신문](https://www.khan.co.kr/article/202609231203001), [옛 표현 모음](https://tali.kr/vintage-chat-slang)
- 들뜬 늙크크의 "오케이 휘비고", "개꿀 캡짱 아니냐", "공부방", "동년배"는 대학생인 척하는 늙크크 글을 옮긴 짤에서 가져왔습니다. "휘비고"의 유래는 확인하지 못했습니다.
- 80년대 말끝(-구먼, -단 말이지, -다 이거야)과 추임새는 문헌 목록이 아니라 일반적인 구어 지식을 바탕으로 골랐습니다.

### 00년대 누리꾼

당시에 나온 기사로 쓰인 때를 확인한 말만 넣었습니다.

- 2005년: [주간경향](https://weekly.khan.co.kr/article/10452) (-삼, -셈, -다오, 오나전, 지대, OTL, 출첵, 피방), [서울신문](https://m.seoul.co.kr/news/2005/12/29/20051229325001) (-하삼, 황당한 시추에이션)
- 2006년: [서울신문](https://m.seoul.co.kr/news/plan/2006/02/22/20060222026004) (하이루, 방가, ㅊㅋ, 강추, 열공, 드뎌, 글구), [한국교육신문](https://hangyo.com/mobile/article.html?no=51451) (안녕하삼, 반갑삼), [한림학보](http://news.hallym.ac.kr/news/articleView.html?idxno=4255) (ㄷㄷㄷ), [생글생글](https://sgsg.hankyung.com/article/2006112071111) (ㅇㅇ, ㄱㅅㄱㅅ, 일케, 캐-, 간지), [스포츠경향](https://sports.khan.co.kr/article/200612182134163) (안습, 완소, 므흣, 쌩얼)
- 2007년: [경향신문](https://www.khan.co.kr/article/200712071112181) (우왕ㅋ굳ㅋ, 킹왕짱, 고고씽)
- 2008년: [매일신문](https://www.imaeil.com/page/view/2008020209470205028) (대략 난감), [연세춘추](http://chunchu.yonsei.ac.kr/news/articleView.html?idxno=11732) (뭥미), [시사저널](https://www.sisajournal.com/news/articleView.html?idxno=124464) (솔까말), [서울신문](https://m.seoul.co.kr/news/2008/12/26/20081226500017) (눈화, 옵하, 초큼), [전북일보](https://www.jjan.kr/article/20081214292565) (신상)
- 2009년: [미주중앙일보](https://www.koreadaily.com/article/876852) (ㅎㄷㄷ, 걍)

'ㄹㅇ', '레전드', '개-'처럼 시기를 확인하지 못했거나 2010년대에 퍼진 말, 2010년대 말투인 음슴체는 넣지 않았습니다. '초딩'은 90년대에 나와 2000년대에도 쓰인 말입니다. '레알', '개꿀', '핵사이다' 같은 2010년대 말은 들뜬 늙크크에만 씁니다.
