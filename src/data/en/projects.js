export const projects = [
  {
    title: 'Compass',
    period: '2025.07 – present',
    team: '2 people',
    role: 'Server · Web · Infra',
    summary: 'A password manager built around credential sharing',
    links: [{ label: 'Service', url: 'https://compasslock.com/v1' }],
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
      'Implemented JWT authentication and authorization on Spring Security, with API access control through a JwtFilter',
      'Kept schema history consistent across deployment environments with Flyway-based versioning',
      'Ran a multi-container stack (mysql · redis · api · nginx · web) with Docker Compose on GCP Linux',
    ],
    problems: [
      {
        problem: 'A stolen refresh token could be replayed against the service',
        solution:
          'Implemented atomic rotate and reuse-detection operations in Redis Lua so that a detected replay immediately revokes the session, containing the blast radius',
      },
      {
        problem: 'Bulk sharing and notification writes multiplied JPA calls and DB round-trips',
        solution: 'Moved multi-row work to MyBatis batch insert/delete, cutting round-trips and raising throughput',
      },
      {
        problem: 'Expired credential-sharing rows accumulated without bound',
        solution: 'Added a scheduled batch deletion job that clears expired rows automatically',
      },
      {
        problem: 'Friend, notification, and credential list queries fell back to full table scans',
        solution: 'Introduced composite indexes derived from the actual query patterns, improving list latency and response stability',
      },
      {
        problem: 'Every GitHub Release required editing the download link by hand',
        solution:
          'Introduced a latest.json metadata file that the landing page fetches, so the installer URL always resolves to the newest release',
      },
    ],
    thumbnail: null,
  },
  {
    title: 'Fruit Fruit',
    period: '2022.12 – 2023.02',
    team: '6 people',
    role: 'Backend · Web',
    summary: 'A direct-trade marketplace for agricultural products',
    links: [],
    stack: [
      { group: 'Backend', items: ['Java 17', 'Spring Boot 3.2', 'MyBatis 3'] },
      { group: 'Frontend', items: ['JavaScript', 'JSP', 'Thymeleaf'] },
      { group: 'Database', items: ['Oracle'] },
    ],
    highlights: [
      'Built sign-up, login, and account management',
      'Developed the order lifecycle including order requests and seller acceptance',
      'Implemented customer support and admin features: notices, events, reports, and inquiries',
      'Added event-driven user notifications on transaction state changes',
    ],
    problems: [],
    thumbnail: null,
  },
];
