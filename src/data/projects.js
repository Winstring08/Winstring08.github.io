export const projects = [
  {
    title: 'Compass',
    period: '2025.07 – 진행중',
    team: '2인',
    role: '서버 · 웹 · 인프라',
    summary: '비밀번호 공유 기능을 핵심으로 하는 패스워드 매니저 서비스',
    links: { demo: 'https://compasslock.com/v1', github: null },
    stack: [
      {
        group: 'Backend',
        items: [
          'Java 17',
          'Spring Boot 3.4.1',
          'Spring Security 6',
          'JWT',
          'JPA 3.4.1',
          'MyBatis 3',
          'Lua 5.1',
          'Flyway 10.20.1',
          'Swagger 2.7.0',
        ],
      },
      { group: 'Frontend', items: ['JavaScript', 'React', 'Next.js', 'i18n'] },
      { group: 'Database', items: ['MySQL 8.0', 'Redis 7'] },
      { group: 'Infra', items: ['Ubuntu 22.04', 'Docker 29.1.3', 'Nginx', 'GCP'] },
    ],
    highlights: [
      'Spring Security 기반 JWT 인증/인가 구현 및 JwtFilter를 통한 API 접근 제어',
      'Flyway 기반 스키마 버전 관리로 배포 환경 간 DB 변경 이력 일관성 확보',
      'GCP Linux 환경에서 Docker Compose로 mysql·redis·api·nginx·web 멀티 컨테이너 인프라 구성',
    ],
    problems: [
      {
        problem: 'Refresh Token 탈취 이후 재사용 공격에 노출될 수 있는 구조',
        solution:
          'Redis Lua 기반 Rotate 및 Reuse Detection 원자 연산을 구현하여, 재사용 토큰 감지 시 세션을 즉시 폐기하도록 설계해 피해 확산을 최소화',
      },
      {
        problem: '공유/알림 대량 처리 과정에서 JPA 반복 호출로 DB round-trip이 증가',
        solution:
          'MyBatis batch insert/delete를 도입해 다건 작업을 batch 처리 구조로 개선하여 처리 성능 향상',
      },
      {
        problem: '자격증명 공유 만료 데이터가 지속적으로 누적',
        solution: '스케줄러 기반 배치 삭제 로직을 구현해 만료 데이터를 자동으로 정리',
      },
      {
        problem: '친구/알림/자격증명 목록 조회에서 Full Table Scan 발생',
        solution: '조회 패턴 기반 복합 인덱스를 도입해 목록 조회 성능 및 응답 안정성 개선',
      },
      {
        problem: 'GitHub Release 기반 앱 배포 시 버전 변경마다 다운로드 링크를 수동으로 수정해야 하는 운영 부담',
        solution:
          'latest.json 메타데이터 파일을 도입하고 랜딩 페이지에서 이를 fetch하여 최신 설치 파일 URL을 동적으로 반영',
      },
    ],
    thumbnail: null,
  },
  {
    title: 'Fruit Fruit',
    period: '2022.12 – 2023.02',
    team: '6인',
    role: '백엔드 · 웹',
    summary: '농산물 직거래 쇼핑몰 웹 서비스',
    links: { demo: null, github: null },
    stack: [
      { group: 'Backend', items: ['Java 17', 'Spring Boot 3.2', 'MyBatis 3'] },
      { group: 'Frontend', items: ['JavaScript', 'JSP', 'Thymeleaf'] },
      { group: 'Database', items: ['Oracle'] },
    ],
    highlights: [
      '회원가입 · 로그인 · 계정 관리 기능 구현',
      '주문 요청 및 주문 수락 등 주문 거래 프로세스 기능 개발',
      '공지사항 · 이벤트 · 신고 · 문의 등 고객센터 및 관리자 기능 구현',
      '거래 상태 변경 이벤트 기반 사용자 알림 기능 개발',
    ],
    problems: [],
    thumbnail: null,
  },
];
