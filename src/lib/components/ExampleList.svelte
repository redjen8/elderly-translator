<script lang="ts">
  let { examples, onpick }: { examples: string[]; onpick: (text: string) => void } = $props();
</script>

<div class="examples">
  <h2>예문으로 해 보기</h2>
  <div class="row">
    {#each examples as text (text)}<button type="button" onclick={() => onpick(text)}>{text}</button>{/each}
  </div>
</div>

<style>
  .examples{margin:22px 0}
  button{text-align:left;padding-block:8px}
  @media(max-width:680px){
    .examples{margin:20px 0 0}
    /* 예문은 옆으로 밀어 본다 */
    .row{flex-wrap:nowrap;gap:8px;margin:0 -16px;padding:4px 16px;overflow-x:auto;scrollbar-width:none;scroll-snap-type:x proximity;scroll-padding:16px}
    .row::-webkit-scrollbar{display:none}
    button{flex:none;max-width:78vw;font-size:15px;line-height:1.4;scroll-snap-align:start}
  }
</style>
