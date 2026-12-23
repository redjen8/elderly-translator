import type { EraId, Level } from './engine/index.ts';
import { ERAS, EXAMPLES, LEVELS, type Option } from './options.ts';

export interface Settings {
  source: string;
  era: EraId;
  level: `${Level}`;
  /** 바꾸면 같은 문장도 다르게 바뀐다 */
  seed: number;
  /** 사진에 원래 문장도 넣을지 */
  withSource: boolean;
}

// 저장이 막힌 브라우저에서도 앱은 돌아가야 한다
const read = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key: string, value: string) => { try { localStorage.setItem(key, value); } catch { /* 저장하지 않고 넘어간다 */ } };

const valid = <T extends string>(options: Option<T>[], value: string | null) => options.find(o => o.value === value)?.value;

/** 지난번에 고른 말투와 진하기로 시작한다. 카카오톡에서 "다른 브라우저로 열기"로 넘어왔으면 그 상태를 되살린다. */
export function loadSettings(): Settings {
  const settings: Settings = {
    source: EXAMPLES[1] + ' ' + EXAMPLES[4],
    era: valid(ERAS, read('mood')) ?? 'mix',
    level: valid(LEVELS, read('level')) ?? '2',
    seed: 0,
    withSource: true,
  };
  const link = new URLSearchParams(location.hash.slice(1)), source = link.get('text');
  if (source === null) return settings;
  history.replaceState(null, '', location.pathname + location.search);
  return {
    source,
    era: valid(ERAS, link.get('era')) ?? settings.era,
    level: valid(LEVELS, link.get('level')) ?? settings.level,
    seed: parseInt(link.get('seed') ?? '', 10) || 0,
    withSource: link.get('withsrc') !== '0',
  };
}

export function saveChoice(era: EraId, level: `${Level}`) {
  write('mood', era);
  write('level', level);
}

/** 지금 상태를 되살리는 주소. 문장은 # 뒤에 실어 서버로 전송되지 않게 한다. */
export function settingsLink({ source, era, level, seed, withSource }: Settings) {
  const state = new URLSearchParams({ text: source, era, level, seed: String(seed), withsrc: withSource ? '1' : '0' });
  return location.href.split('#')[0] + '#' + state;
}
