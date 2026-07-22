export const career = [
  {
    period: '2023.06 – 2024.12',
    durationLabel: '1 year 7 months',
    role: 'Backend · Admin Web',
    org: 'Innotium',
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
        title: 'Admin web system and server API development',
        items: [
          'Built policy CSV import/export with validation and duplicate checking, automating bulk policy registration',
          'Migrated the policy edit screen from direct DOM manipulation to Handlebars template rendering',
        ],
      },
      {
        title: 'Agent server API development',
        items: [
          'Designed and built the full CRUD REST API for process data collected by agents',
          'Implemented VirusTotal-linked scan state management and a scheduler-driven automatic scan feature',
        ],
      },
      {
        title: 'Server deployment and operations support',
        items: [
          'Implemented an HR integration schedule that pulls department and employee data over HTTP/SOAP and stores it as XML for a public administration system',
        ],
      },
    ],
    problems: [
      {
        problem: 'Every policy field change wrote to the database immediately, repeating round-trips',
        solution: 'Switched to explicit save-button batching, making the unit of change clear and cutting database writes',
      },
      {
        problem: 'The policy edit screen was populated by direct DOM manipulation, driving up complexity',
        solution: 'Moved to Handlebars template rendering, lowering complexity and improving maintainability',
      },
      {
        problem: 'Packages could not be installed in customer environments without internet access',
        solution: 'Collected the required dependencies in advance and built a deb-based offline installation setup, then completed the server deployment',
      },
    ],
  },
];
