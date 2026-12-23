<script lang="ts">
  interface Props {
    value: string;
    /** 직접 고치거나 붙여 넣었을 때 부른다. 예문을 고르거나 지울 때는 부르지 않는다 */
    onedit: (pasted: boolean) => void;
  }
  let { value = $bindable(), onedit }: Props = $props();
  let input: HTMLTextAreaElement;

  export function reveal() {
    input.scrollIntoView({ block: 'center' });
  }
  function clear() {
    value = '';
    input.focus();
  }
</script>

<section>
  <h2><label for="src">원래 문장</label></h2>
  <textarea id="src" bind:this={input} bind:value oninput={e => onedit(e instanceof InputEvent && e.inputType === 'insertFromPaste')} maxlength="5000" spellcheck="false" placeholder="바꾸고 싶은 문장을 적어 주세요."></textarea>
  <div class="row"><button type="button" onclick={clear}>지우기</button></div>
</section>

<style>
  textarea{flex:1;width:100%;min-height:200px;resize:vertical;border:0;background:transparent;color:inherit;font:inherit;font-size:19px;line-height:1.7;padding:0}
  @media(max-width:680px){
    h2{padding-right:80px}
    /* 긴 글을 넣어도 결과가 버튼 뒤로 밀리지 않게 입력칸 높이를 묶고 안에서 스크롤한다 */
    textarea{field-sizing:content;min-height:96px;max-height:max(100px,16vh);max-height:max(100px,16svh);resize:none;font-size:18px;line-height:1.6}
    textarea:focus-visible{outline-width:2px;outline-offset:2px}
    .row{position:absolute;top:2px;right:4px;margin:0}
    button{border-color:transparent;padding:0 12px;font-size:15px;color:var(--soft)}
  }
</style>
