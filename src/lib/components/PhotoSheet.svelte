<script lang="ts">
  import { INAPP, KAKAO, download } from '../browser.ts';
  import { settingsLink, type Settings } from '../settings.ts';

  let { settings }: { settings: Settings } = $props();
  let dialog: HTMLDialogElement;
  let photo = $state.raw<{ file: File; url: string }>();
  const canShare = $derived(!!photo && !!navigator.canShare?.({ files: [photo.file] }));

  export function show(file: File, url: string) {
    photo = { file, url };
    dialog.showModal();
  }
  const share = () => navigator.share({ files: [photo!.file] }).catch(() => {});
  const openOutside = () => { location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(settingsLink(settings)); };
</script>

<dialog bind:this={dialog} aria-labelledby="sheettitle">
  <h2 id="sheettitle">사진을 길게 눌러 저장하세요</h2>
  <img src={photo?.url} alt="번역 결과 사진">
  {#if KAKAO}<p>저장이 안 되면 다른 브라우저로 열어 다시 저장해 주세요. 쓰던 문장은 그대로 옮겨집니다.</p>{/if}
  <div class="row">
    {#if canShare}<button class="main" type="button" onclick={share}>공유하거나 저장</button>{/if}
    {#if !INAPP}<button type="button" onclick={() => photo && download(photo.file)}>파일로 받기</button>{/if}
    {#if KAKAO}<button class="outside" type="button" onclick={openOutside}>다른 브라우저로 열기</button>{/if}
    <button type="button" onclick={() => dialog.close()}>닫기</button>
  </div>
</dialog>

<style>
  dialog{width:min(92vw,520px);max-height:92vh;overflow:auto;padding:20px;border:3px solid var(--line);border-radius:var(--radius);background:var(--panel);color:var(--ink)}
  dialog::backdrop{background:#000a}
  img{display:block;width:100%;max-height:60vh;object-fit:contain;-webkit-touch-callout:default}
  @media(max-width:680px){
    /* 아래에서 올라온 판처럼 붙인다 */
    dialog{width:100%;max-width:none;max-height:92vh;max-height:92dvh;margin:auto 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));border-width:3px 0 0;border-radius:var(--radius) var(--radius) 0 0}
    h2{text-align:center}
    img{max-height:56vh;max-height:56dvh}
    .row{gap:8px}
    button{flex:1 1 40%;justify-content:center;min-height:50px}
    button.main,.outside{flex-basis:100%}
  }
</style>
