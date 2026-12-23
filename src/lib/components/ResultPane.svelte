<script lang="ts">
  import { INAPP, download } from '../browser.ts';
  import { diffWords } from '../diff.ts';
  import { drawPhoto } from '../photo.ts';
  import type { Settings } from '../settings.ts';

  interface Props {
    settings: Settings;
    text: string;
    /** 다르게 바꾼다. 보여 줄 다른 결과가 없으면 false */
    onagain: () => boolean;
    /** 내려받기 대신 사진을 띄워 보여 줘야 할 때 부른다 */
    onphoto: (file: File, url: string) => void;
  }
  let { settings, text, onagain, onphoto }: Props = $props();

  const COPY = '복사하기', PHOTO = '사진으로 저장', AGAIN = '다르게 바꾸기';
  let output: HTMLElement, actions: HTMLElement;
  let copyLabel = $state(COPY), photoLabel = $state(PHOTO), againLabel = $state(AGAIN), drawing = $state(false);

  const empty = $derived(!settings.source.trim());
  const parts = $derived(diffWords(settings.source, text));

  // 결과가 바뀌면 "복사했습니다" 같은 안내를 되돌린다
  $effect(() => {
    void [settings.source, settings.era, settings.level, settings.seed];
    copyLabel = COPY; photoLabel = PHOTO; againLabel = AGAIN;
  });

  /** 결과 끝이 아래에 고정된 버튼 뒤로 가려졌는지 */
  export function covered() {
    return output.getBoundingClientRect().bottom > actions.getBoundingClientRect().top;
  }

  function again() {
    if (!onagain()) againLabel = '다른 말투가 없어요';
  }

  async function copy() {
    try { await navigator.clipboard.writeText(text); copyLabel = '복사했습니다'; }
    catch { getSelection()?.selectAllChildren(output); copyLabel = '선택됨, 직접 복사해 주세요'; }
  }

  async function photo() {
    drawing = true; photoLabel = '만드는 중';
    try {
      const canvas = await drawPhoto(settings.withSource ? settings.source.trim() : '', parts);
      const blob = await new Promise<Blob | null>(ok => canvas.toBlob(ok, 'image/png'));
      if (!blob) throw new Error('canvas');
      const file = new File([blob], 'neulkkeu.png', { type: 'image/png' });
      // 휴대폰과 앱 안 브라우저는 파일 내려받기가 막히는 일이 많아 사진을 띄워 준다
      if (matchMedia('(pointer:coarse)').matches || INAPP) onphoto(file, canvas.toDataURL('image/png'));
      else download(file);
      photoLabel = PHOTO;
    } catch { photoLabel = '사진을 만들지 못했습니다'; }
    drawing = false;
  }
</script>

<section>
  <h2>늙크크 말투</h2>
  <!-- 공백을 그대로 보여 주는 칸이라 태그 사이를 띄우지 않는다 -->
  <p id="out" class={{ empty }} aria-live="polite" bind:this={output}>{#if empty}여기에 바뀐 문장이 나옵니다.{:else}{#each parts as part}{#if part.changed}<mark class={{ short: part.text.length < 15 }}>{part.text}</mark>{:else}{part.text}{/if}{/each}{/if}</p>
  <div class="row actions" bind:this={actions}>
    <button class="main" type="button" disabled={empty} onclick={copy}>{copyLabel}</button>
    <button type="button" disabled={empty || drawing} onclick={photo}>{photoLabel}</button>
    <button type="button" disabled={empty} onclick={again}>{againLabel}</button>
  </div>
  <label class="check"><input type="checkbox" bind:checked={settings.withSource}> 사진에 원래 문장도 넣기</label>
</section>

<style>
  p{flex:1;font-size:19px;line-height:1.7;white-space:pre-wrap;margin:0}
  mark{background:none;color:var(--mark);font-weight:700}
  .short{white-space:nowrap}
  .empty{color:var(--soft)}
  .check{display:inline-flex;align-items:center;gap:8px;min-height:44px;margin-top:6px;font-size:15px;color:var(--soft);cursor:pointer}
  .check input{width:20px;height:20px;accent-color:var(--hot)}
  @media(max-width:680px){
    p{min-height:88px;font-size:19px;line-height:1.6}
    .check{margin-top:4px}
    /* 결과 버튼은 화면 아래에 늘 보이게 둔다. 조상에 transform이나 filter를 주면 고정이 풀린다 */
    .actions{position:fixed;z-index:1;left:0;right:0;bottom:0;margin:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding:10px max(12px,env(safe-area-inset-right)) calc(10px + env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));background:var(--panel);border-top:3px solid var(--line)}
    .actions button{min-height:52px;justify-content:center;padding:4px;font-size:15px;line-height:1.25}
  }
</style>
