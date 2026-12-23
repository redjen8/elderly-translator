/** 화면과 주소에서 쓰는 말투 이름 */
export type EraId = 'mix' | '80' | '90' | '2000';
/** 엔진 안에서 쓰는 말투 */
export type Era = 'mix' | 80 | 90 | 2000;
/** 진하기: 순한맛, 보통맛, 진한맛 */
export type Level = 1 | 2 | 3;

/** v 동사, a 형용사, p 있다/없다와 과거형, c 명사 + 이다 */
export type Pos = 'v' | 'a' | 'p' | 'c';
/** 0 해라체, 1 해체, 2 존대 */
export type Polite = 0 | 1 | 2;

export interface Stem { s: string; pos: Pos }
/** 평서문(say)이나 묻는 말(ask). yo는 "-요"로 끝난 원래 꼴 */
export interface Clause extends Stem { kind: 'say' | 'ask'; polite: Polite; yo?: string }
/** 시키는 말. s는 어간 */
export interface Request { kind: 'req'; polite: Polite; s: string; pos?: undefined }
/** 어간을 풀지 않고 말끝만 갈아 끼우는 문장 */
export interface Tail { kind: 'tail'; tag: TailTag; cut: string; pos?: undefined }
export type Parsed = Clause | Request | Tail;
export type TailTag =
  | '합시다' | '네요' | '군요' | '지요' | '거든요' | '데요' | '게요' | '까요' | '나요' | '요'
  | '까' | '가' | '자' | '구나' | '네' | '거든' | '데' | '게' | '끝';

export type Pick = (list: string[]) => string;
export interface Context { grief: boolean; me: boolean; q: boolean; b: string; sad: boolean }
/** 문장 사이에 이어지는 상태: 바로 앞 말끝, 앞 문장에 추임새를 붙였는지 */
export interface State { prev: string; lead: boolean }

export interface Note { from: string; to: string; why: string }
export interface Translation { text: string; notes: Note[] }
export interface Options { era?: EraId | Era; level?: Level | `${Level}`; seed?: number }
