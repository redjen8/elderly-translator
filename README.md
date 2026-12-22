# 늙크크 번역기

https://elderly-translator.redjen.app

평범한 한국어 문장을 1980~90년대 말투로 바꿔 주는 웹앱입니다. 서버가 없고, 입력한 글은 브라우저 밖으로 나가지 않습니다.

- `public/index.html`: 앱 전체(화면, 변환 엔진)
- `public/og.png`: 공유 썸네일. 원본은 `tools/og.html`
- `test/engine.test.mjs`: 변환 규칙 검사 (`npm test`)
- `wrangler.jsonc`: Cloudflare Workers 정적 배포 설정

## 로컬 실행

`public/index.html`을 브라우저로 열면 됩니다. 설치할 것은 없습니다.

## 자동 배포 연결 (처음 한 번)

1. Cloudflare 대시보드의 **Workers & Pages**에서 **Create application**을 누릅니다.
2. **GitHub**을 고르고 이 저장소를 선택합니다.
3. Worker 이름을 `elderly-translator`로 둡니다. `wrangler.jsonc`의 `name`과 다르면 빌드가 실패합니다.
4. 빌드 명령은 비우고, 배포 명령은 `npx wrangler deploy`로 두고 **Save and Deploy**를 누릅니다.

그다음부터는 기본 브랜치인 `master`에 푸시할 때마다 배포됩니다. Worker의 **Settings > Builds**에서 운영 브랜치가 `master`인지 확인하세요.
이미 있는 Worker에 저장소를 연결했다면 다음 푸시부터 빌드가 시작됩니다.
정적 파일 요청은 [무료이고 횟수 제한이 없습니다](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/).

## 말투 세 가지

- **들뜬 늙크크** (기본값): 철 지난 유행어와 2010년대 신조어를 섞은 들뜬 반말. 높임말도 반말로 바꿉니다.
- **80년대 아저씨**: -구먼, -단 말이지. 높임 여부를 지킵니다.
- **90년대 PC통신**: -슴다, -네여, 이모티콘.

## 변환 방식

1. 문장을 나누고 따옴표 안, 주소, 이메일은 건드리지 않게 빼 둡니다.
2. 뜻이 같은 낱말만 바꾸고 조사를 맞춥니다. (카페는 → 커피숍은)
3. 문장 끝의 어간, 시제, 높임, 문장 종류를 알아낸 뒤 그 시절 말끝으로 다시 활용합니다.
4. 뜻이 없는 추임새를 진하기에 따라 붙입니다. 부고 같은 문장에는 붙이지 않고, 부정적인 문장에는 신난 추임새를 붙이지 않습니다.

문장 끝을 알아내지 못하면 원래 말끝을 그대로 둡니다.

## 말투 자료

- 90년대 PC통신: [프레시안, 1996년 표현 인용](https://pressian.com/pages/articles/40424), [국립국어원 새국어소식](https://korean.go.kr/nkview/nknews/200201/42_5.html), [주간경향, 1990년대 신조어](https://weekly.khan.co.kr/article/201812171453101), [더팩트, 당근이지](https://news.tf.co.kr/read/life/1006008.htm)
- 요즘 말하는 늙크크 말투: [엘르](https://www.elle.co.kr/article/1913071), [경향신문](https://www.khan.co.kr/article/202609231203001), [옛 표현 모음](https://tali.kr/vintage-chat-slang)
- 80년대 말끝(-구먼, -단 말이지, -다 이거야)과 추임새는 문헌 목록이 아니라 일반적인 구어 지식을 바탕으로 골랐습니다.

'뭥미', '킹왕짱', 'OTL', '-하삼'은 2000년대 표현이라 넣지 않았습니다. '레알', '개꿀', '핵사이다' 같은 2010년대 말은 들뜬 늙크크에만 씁니다.
