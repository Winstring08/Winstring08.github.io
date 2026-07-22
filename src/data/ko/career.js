export const career = [
  {
    period: '2023.06 – 2024.12',
    durationLabel: '1년 7개월',
    role: '백엔드 · 관리자 웹',
    org: '이노티움 (Innotium)',
    stack: [
      {
        group: 'Backend',
        items: ['Java 8', 'Spring Boot 1.5.7', 'MyBatis 3.4.5', 'MariaDB', 'Swagger 1.5.22'],
      },
      {
        group: 'Frontend',
        items: ['JavaScript ES6', 'jQuery 3.4.1', 'Handlebars 4.7.6', 'i18n', 'Webpack 4'],
      },
      {
        group: 'Infra',
        items: ['Ubuntu', 'CentOS', 'VMware', 'Git', 'Yona', 'Sourcetree'],
      },
    ],
    duties: [
      {
        title: '관리자 웹 시스템 및 서버 API 개발',
        items: [
          '정책 CSV Import/Export 기능을 개발하고 데이터 검증·중복 검사 로직을 구현해 대량 정책 등록을 자동화',
          '정책 수정 화면의 데이터 바인딩을 HBS 템플릿 기반 렌더링 구조로 전환',
        ],
      },
      {
        title: '에이전트 서버 API 개발',
        items: [
          '에이전트가 수집한 프로세스 데이터의 전체 CRUD REST API를 설계·개발',
          'VirusTotal 외부 API 기반 검사 상태 관리 로직과 스케줄러 기반 자동 검사 기능을 개발',
        ],
      },
      {
        title: '서버 구축 및 운영 지원',
        items: [
          'HTTP/SOAP 통신으로 부서·직원 정보를 조회해 XML로 저장하는 공공 행정 HR 연계 스케줄을 구현',
        ],
      },
    ],
    problems: [
      {
        problem: '정책 설정 시 항목 변경이 즉시 DB에 반영되어 불필요한 round-trip이 반복',
        solution: '수정 버튼 기반 일괄 저장 방식으로 개선해 정책 변경 단위를 명확히 하고 DB 처리 횟수를 줄임',
      },
      {
        problem: '정책 수정 화면을 JavaScript DOM 직접 조작으로 채워 코드 복잡도가 높음',
        solution: 'HBS 템플릿 기반 렌더링 구조로 전환해 복잡도를 낮추고 유지보수성을 높임',
      },
      {
        problem: '인터넷이 차단된 고객사 환경에서 패키지 설치가 불가능',
        solution: '필요한 의존 패키지를 사전 수집해 deb 기반 오프라인 설치 환경을 구성하고 서버 구축을 수행',
      },
    ],
  },
];
