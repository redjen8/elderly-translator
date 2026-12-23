import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [svelte()],
  // <dialog>를 쓸 수 있는 가장 오래된 브라우저에 맞춘다. 카카오톡 안 브라우저는 버전이 낮은 일이 있다
  build: { target: ['chrome92', 'safari15.4', 'firefox98'] },
});
