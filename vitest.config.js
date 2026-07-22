import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Node 22+는 실험적 Web Storage API(localStorage)를 기본 활성화하는데, 이 기능이
// jsdom이 자체적으로 설치하는 window.localStorage를 가로채 undefined로 만든다
// (--localstorage-file 백업 파일을 지정하지 않았기 때문). 이를 막기 위해
// --no-experimental-webstorage 플래그를 테스트 워커의 NODE_OPTIONS로 전달한다.
// 플래그가 없는(더 낮은 버전이거나, 기능이 안정화되어 플래그가 제거/개명된) Node에서는
// process.allowedNodeEnvironmentFlags로 지원 여부를 확인해 조용히 건너뛴다.
if (process.allowedNodeEnvironmentFlags.has('--no-experimental-webstorage')) {
  process.env.NODE_OPTIONS = [process.env.NODE_OPTIONS, '--no-experimental-webstorage'].filter(Boolean).join(' ');
}

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.js'],
    include: ['src/**/*.test.{js,jsx}', 'scripts/**/*.test.js'],
  },
});
