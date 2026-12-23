<script lang="ts">
  import type { Note } from '../engine/index.ts';
  let { notes }: { notes: Note[] } = $props();
</script>

{#if notes.length}
  <div class="notes">
    <h2>바뀐 낱말 풀이</h2>
    <ul>
      {#each notes as { from, to, why }}<li>{from} → <b>{to}</b><small>{why}</small></li>{/each}
    </ul>
  </div>
{/if}

<style>
  .notes{margin:28px 0 0}
  ul{list-style:none;margin:0;padding:0;columns:2;column-gap:40px}
  li{break-inside:avoid;padding:8px 0;border-bottom:1px solid var(--line)}
  b{color:var(--mark)}
  small{display:block;font-size:15px;color:var(--soft)}
  @media(max-width:680px){
    .notes{margin-top:20px}
    ul{columns:1}
    small{font-size:14px}
  }
</style>
