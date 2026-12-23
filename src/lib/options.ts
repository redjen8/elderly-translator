import type { EraId, Level } from './engine/index.ts';

export interface Option<T extends string> { value: T; label: string }

export const ERAS: Option<EraId>[] = [
  { value: 'mix', label: '들뜬 늙크크' },
  { value: '80', label: '80년대 아저씨' },
  { value: '90', label: '90년대 PC통신' },
  { value: '2000', label: '00년대 누리꾼' },
];

export const LEVELS: Option<`${Level}`>[] = [
  { value: '1', label: '순한맛' },
  { value: '2', label: '보통맛' },
  { value: '3', label: '진한맛' },
];

export const EXAMPLES = [
  '오늘 회사에서 너무 피곤했다. 그래서 집에 오자마자 잤다.',
  '날씨가 정말 좋습니다. 제가 떡볶이를 살게요.',
  '그건 너무 치사하다.',
  '어제 친구와 카페에서 드라마 이야기를 했어요.',
  '이 집 김치찌개는 정말 맛있다.',
  '내일 시험이 있어서 공부를 해야 한다.',
  '안녕하세요. 만나서 반갑습니다.',
  '주말에 같이 영화 볼까요?',
  '오늘은 날씨가 너무 춥다.',
];
