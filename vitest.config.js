// Node 22+는 실험적 Web Storage API(localStorage)를 기본 활성화하는데, 이 기능이
// jsdom이 자체적으로 설치하는 window.localStorage를 가로채 undefined로 만든다
// (--localstorage-file 백업 파일을 지정하지 않았기 때문). worker_threads는 부모 프로세스의
// 부트스트랩 상태를 공유해 이 시점에 process.env를 바꿔도 소용없으므로, pool을 'forks'로
// 바꿔 워커를 별도 Node 프로세스로 띄우고 그 프로세스가 부팅 시점에 NODE_OPTIONS를 다시
// 읽게 한다.
if (Number(process.versions.node.split('.')[0]) >= 22) {
  process.env.NODE_OPTIONS = [process.env.NODE_OPTIONS, '--no-experimental-webstorage'].filter(Boolean).join(' ');
}

import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.js'],
    include: ['src/**/*.test.{js,jsx}', 'scripts/**/*.test.js'],
    pool: 'forks',
  },
});
