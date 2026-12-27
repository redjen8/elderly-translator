<script lang="ts">
  import { tick } from 'svelte';
  import ExampleList from './lib/components/ExampleList.svelte';
  import OptionGroup from './lib/components/OptionGroup.svelte';
  import PhotoSheet from './lib/components/PhotoSheet.svelte';
  import ResultPane from './lib/components/ResultPane.svelte';
  import SourcePane from './lib/components/SourcePane.svelte';
  import WordNotes from './lib/components/WordNotes.svelte';
  import { another, translate } from './lib/engine/index.ts';
  import { ERAS, EXAMPLES, LEVELS } from './lib/options.ts';
  import { loadSettings, saveChoice } from './lib/settings.ts';

  const settings = $state(loadSettings());
  const result = $derived(translate(settings.source, settings));

  let sourcePane: SourcePane;
  let resultPane: ResultPane;
  let photoSheet: PhotoSheet;
  let box: HTMLElement;

  /** "다르게 바꾸기"로 이미 보여 준 결과 */
  const seen = new Set<string>();

  $effect.pre(() => {
    document.documentElement.dataset.era = settings.era;
    saveChoice(settings.era, settings.level);
  });

  async function edited(pasted: boolean) {
    seen.clear();
    await tick();
    // 휴대폰에서 긴 글을 붙여 넣으면 원문과 결과가 함께 보이는 자리로 옮긴다
    if (pasted && matchMedia('(max-width:680px)').matches && resultPane.covered()) box.scrollIntoView({ block: 'start' });
  }

  function again() {
    const next = another(settings.source, settings, seen);
    if (next === null) return false;
    settings.seed = next;
    return true;
  }

  async function useExample(text: string) {
    settings.source = text;
    await tick();
    sourcePane.reveal();
  }
</script>

<header>
  <div><h1>늙크크 번역기</h1><p>평범한 문장을 넣으면 그 시절 말투로 바꿔 드립니다.</p></div>
  <OptionGroup legend="말투" name="era" options={ERAS} bind:value={settings.era} />
</header>
<main>
  <div class="box" bind:this={box}>
    <SourcePane bind:this={sourcePane} bind:value={settings.source} onedit={edited} />
    <ResultPane bind:this={resultPane} {settings} text={result.text} onagain={again} onphoto={(file, url) => photoSheet.show(file, url)} />
  </div>
  <div class="controls">
    <OptionGroup legend="진하기" name="level" options={LEVELS} bind:value={settings.level} />
  </div>
  <ExampleList examples={EXAMPLES} onpick={useExample} />
  <WordNotes notes={result.notes} />
</main>
<PhotoSheet bind:this={photoSheet} {settings} />
<footer>입력한 글은 어디로도 전송되지 않고 이 브라우저 안에서만 바뀝니다. 규칙으로 바꾸는 방식이라 복잡한 문장은 일부만 바뀔 수 있습니다.</footer>

<style>
  header{padding-top:28px;padding-bottom:18px;display:flex;flex-wrap:wrap;gap:16px 32px;align-items:end;justify-content:space-between}
  h1{font-synthesis:none;font:400 clamp(34px,6vw,52px)/1.05 var(--head);margin:0}
  header p{margin:8px 0 0;color:var(--soft)}
  .controls{display:flex;flex-wrap:wrap;gap:14px 32px;margin:20px 0}
  footer{padding-top:28px;padding-bottom:36px;color:var(--soft);font-size:15px}
  @media(max-width:680px){
    header{padding-top:calc(16px + env(safe-area-inset-top));padding-bottom:10px;gap:12px}
    header>div{width:100%}
    h1{font-size:30px}
    header p{margin-top:4px;font-size:14px;line-height:1.45}
    main{display:flex;flex-direction:column}
    .controls{order:-1;margin:0 0 12px}
    footer{padding-top:20px;padding-bottom:20px;font-size:13px}
  }
</style>
