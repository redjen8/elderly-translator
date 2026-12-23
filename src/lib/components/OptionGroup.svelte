<script lang="ts" generics="T extends string">
  import type { Option } from '../options.ts';

  interface Props { legend: string; name: string; options: Option<T>[]; value: T }
  let { legend, name, options, value = $bindable() }: Props = $props();
</script>

<fieldset style:--count={options.length}>
  <legend>{legend}</legend>
  {#each options as option (option.value)}
    <label><input type="radio" {name} value={option.value} bind:group={value}><span>{option.label}</span></label>
  {/each}
</fieldset>

<style>
  fieldset{border:0;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
  legend{float:left;margin-right:10px;color:var(--soft)}
  label{position:relative;display:inline-flex}
  input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
  span{min-height:44px;display:inline-flex;align-items:center;padding:0 16px;border:2px solid var(--line);border-radius:var(--radius);background:transparent;color:var(--ink);font:inherit}
  input:checked+span{background:var(--hot);border-color:var(--hot);color:var(--hotink);font-weight:700}
  input:focus-visible+span{outline:3px solid var(--ink);outline-offset:3px}
  @media(max-width:680px){
    /* 선택지 수만큼 한 줄을 나눠 엄지로 고르기 쉽게 한다 */
    fieldset{width:100%;display:grid;grid-template-columns:repeat(var(--count),minmax(0,1fr));gap:6px}
    legend{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
    label{touch-action:manipulation;-webkit-tap-highlight-color:transparent}
    span{width:100%;min-height:46px;justify-content:center;padding:4px;text-align:center;font-size:15px;line-height:1.25}
  }
</style>
