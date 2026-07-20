export const projects = [
  {
    title: 'Compass',
    summary: '비밀번호 공유 기능을 핵심으로 하는 패스워드 매니저 서비스 (2인 · 서버/웹/인프라)',
    description:
      'Spring Security 기반 JWT 인증/인가를 구현하고, Redis Lua 원자 연산으로 Refresh Token Rotate 및 재사용 탐지 구조를 설계해 재사용 토큰 감지 시 세션을 즉시 폐기하도록 했습니다. MyBatis batch 처리와 조회 패턴 기반 복합 인덱스로 다건 작업·목록 조회 성능을 개선하고, GCP에 Docker Compose로 mysql·redis·api·nginx·web 멀티 컨테이너 인프라를 구성해 운영하고 있습니다.',
    tech: ['Java 17', 'Spring Boot 3', 'Spring Security', 'JWT', 'Redis', 'Lua', 'Next.js', 'MySQL', 'Docker', 'GCP'],
    github: null,
    demo: 'https://compasslock.com/v1',
    thumbnail: null,
  },
  {
    title: 'Fruit Fruit',
    summary: '농산물 직거래 쇼핑몰 웹 서비스 (6인 · 백엔드/웹)',
    description:
      '회원가입·로그인·계정 관리와 주문 요청/수락 등 주문 거래 프로세스를 개발하고, 공지·이벤트·문의 등 고객센터 및 관리자 기능과 거래 상태 변경 기반 사용자 알림 기능을 구현했습니다.',
    tech: ['Java 17', 'Spring Boot 3', 'MyBatis', 'JSP', 'Thymeleaf', 'Oracle'],
    github: null,
    demo: null,
    thumbnail: null,
  },
];
