import { About } from './components/About/About.jsx';
import { Skills } from './components/Skills/Skills.jsx';
import { Career } from './components/Career/Career.jsx';
import { Projects } from './components/Projects/Projects.jsx';
import { Education } from './components/Education/Education.jsx';
import { Contact } from './components/Contact/Contact.jsx';

// 페이지 앵커 섹션의 단일 출처(single source of truth).
// 각 항목: id(앵커 겸 DOM id) · labelKey(Navbar 링크 텍스트 겸 <Section> h2 제목의 i18n 키)
//         · alt(neutral 교차 배경) · Body(<Section> 래퍼 없이 본문만 렌더하는 컴포넌트).
// Navbar 링크와 App의 렌더 목록은 모두 이 배열에서 파생된다.
// 섹션 추가·재정렬은 여기 한 곳만 고친다. Hero(#top)와 Footer는 앵커 섹션이 아니므로 App에서 직접 렌더.
export const sections = [
  { id: 'about', labelKey: 'section.about', alt: false, Body: About },
  { id: 'skills', labelKey: 'section.skills', alt: true, Body: Skills },
  { id: 'career', labelKey: 'section.career', alt: false, Body: Career },
  { id: 'projects', labelKey: 'section.projects', alt: true, Body: Projects },
  { id: 'education', labelKey: 'section.education', alt: false, Body: Education },
  { id: 'contact', labelKey: 'section.contact', alt: true, Body: Contact },
];

// 앵커 id만 뽑은 뷰. 모듈 레벨에서 한 번만 만들어 렌더마다 새 배열이 생기지 않게 한다.
export const sectionIds = sections.map((s) => s.id);
