import { profile as koProfile } from './data/ko/profile.js';
import { skills as koSkills } from './data/ko/skills.js';
import { career as koCareer } from './data/ko/career.js';
import { projects as koProjects } from './data/ko/projects.js';
import { education as koEducation } from './data/ko/education.js';
import { profile as enProfile } from './data/en/profile.js';
import { skills as enSkills } from './data/en/skills.js';
import { career as enCareer } from './data/en/career.js';
import { projects as enProjects } from './data/en/projects.js';
import { education as enEducation } from './data/en/education.js';
import { SUPPORTED_LANGS, normalizeLang } from './lang.js';

// 콘텐츠 seam(single interface): src/data/{ko,en}/*.js 원본을 검증·정규화한 뒤 re-export한다.
// 손편집으로 shape가 깨지면 이 파일을 import하는 순간(dev/build/test) 명확한 메시지로 즉시 실패한다(fail-fast).
// 컴포넌트는 raw data가 아니라 여기서 나온 검증된 모델만 소비한다 → shape 지식이 이 한 곳으로 모인다.

export class ContentError extends Error {}

function str(value, path) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new ContentError(`content: ${path} 는 비어있지 않은 문자열이어야 합니다 (받은 값: ${JSON.stringify(value)})`);
  }
  return value;
}

function strArray(value, path, { min = 0 } = {}) {
  if (!Array.isArray(value)) {
    throw new ContentError(`content: ${path} 는 배열이어야 합니다 (받은 값: ${JSON.stringify(value)})`);
  }
  if (value.length < min) {
    throw new ContentError(`content: ${path} 는 최소 ${min}개 항목이 필요합니다`);
  }
  value.forEach((item, i) => str(item, `${path}[${i}]`));
  return value;
}

// 선택 필드: 비어있으면 null로 정규화해 컴포넌트가 shape 전체를 신뢰할 수 있게 한다.
function optStr(value) {
  return typeof value === 'string' && value.trim() !== '' ? value : null;
}

export function validateProfile(raw) {
  if (raw == null || typeof raw !== 'object') {
    throw new ContentError('content: profile 은 객체여야 합니다');
  }
  const email = str(raw.email, 'profile.email');
  if (!email.includes('@')) {
    throw new ContentError(`content: profile.email 은 이메일 형식이어야 합니다 (받은 값: ${email})`);
  }
  return {
    name: str(raw.name, 'profile.name'),
    title: str(raw.title, 'profile.title'),
    heroSummary: str(raw.heroSummary, 'profile.heroSummary'),
    heroHighlights: strArray(raw.heroHighlights, 'profile.heroHighlights', { min: 3 }),
    aboutParagraphs: strArray(raw.aboutParagraphs, 'profile.aboutParagraphs', { min: 2 }),
    photo: str(raw.photo, 'profile.photo'),
    resumePdf: optStr(raw.resumePdf),
    interests: strArray(raw.interests ?? [], 'profile.interests'),
    email,
    github: str(raw.github, 'profile.github'),
    phone: optStr(raw.phone),
    location: optStr(raw.location),
  };
}

export function validateSkills(raw) {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new ContentError('content: skills 는 비어있지 않은 배열이어야 합니다');
  }
  return raw.map((g, i) => ({
    group: str(g?.group, `skills[${i}].group`),
    items: strArray(g?.items, `skills[${i}].items`, { min: 1 }),
  }));
}

export function validateCareer(raw) {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new ContentError('content: career 는 비어있지 않은 배열이어야 합니다');
  }
  return raw.map((c, i) => ({
    period: str(c?.period, `career[${i}].period`),
    durationLabel: str(c?.durationLabel, `career[${i}].durationLabel`),
    role: str(c?.role, `career[${i}].role`),
    org: str(c?.org, `career[${i}].org`),
    stack: validateStack(c?.stack, `career[${i}].stack`),
    duties: validateDuties(c?.duties, `career[${i}].duties`),
    problems: validateProblems(c?.problems ?? [], `career[${i}].problems`),
  }));
}

function validateStack(raw, path) {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new ContentError(`content: ${path} 는 비어있지 않은 배열이어야 합니다`);
  }
  return raw.map((g, i) => ({
    group: str(g?.group, `${path}[${i}].group`),
    items: strArray(g?.items, `${path}[${i}].items`, { min: 1 }),
  }));
}

function validateProblems(raw, path) {
  if (!Array.isArray(raw)) {
    throw new ContentError(`content: ${path} 는 배열이어야 합니다`);
  }
  return raw.map((pr, i) => ({
    problem: str(pr?.problem, `${path}[${i}].problem`),
    solution: str(pr?.solution, `${path}[${i}].solution`),
  }));
}

function validateDuties(raw, path) {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new ContentError(`content: ${path} 는 비어있지 않은 배열이어야 합니다`);
  }
  return raw.map((d, i) => ({
    title: str(d?.title, `${path}[${i}].title`),
    items: strArray(d?.items, `${path}[${i}].items`, { min: 1 }),
  }));
}

function validateLinks(raw, path) {
  if (!Array.isArray(raw)) {
    throw new ContentError(`content: ${path} 는 배열이어야 합니다`);
  }
  return raw.map((l, i) => ({
    label: str(l?.label, `${path}[${i}].label`),
    url: str(l?.url, `${path}[${i}].url`),
  }));
}

export function validateProjects(raw) {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new ContentError('content: projects 는 비어있지 않은 배열이어야 합니다');
  }
  return raw.map((p, i) => ({
    title: str(p?.title, `projects[${i}].title`),
    period: optStr(p?.period),
    team: optStr(p?.team),
    role: optStr(p?.role),
    summary: str(p?.summary, `projects[${i}].summary`),
    links: validateLinks(p?.links ?? [], `projects[${i}].links`),
    stack: validateStack(p?.stack, `projects[${i}].stack`),
    highlights: strArray(p?.highlights ?? [], `projects[${i}].highlights`),
    problems: validateProblems(p?.problems ?? [], `projects[${i}].problems`),
    thumbnail: optStr(p?.thumbnail),
  }));
}

export function validateEducation(raw) {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new ContentError('content: education 는 비어있지 않은 배열이어야 합니다');
  }
  return raw.map((e, i) => ({
    period: str(e?.period, `education[${i}].period`),
    name: str(e?.name, `education[${i}].name`),
    desc: str(e?.desc, `education[${i}].desc`),
  }));
}

function validateAll(raw, lang) {
  try {
    return {
      profile: validateProfile(raw.profile),
      skills: validateSkills(raw.skills),
      career: validateCareer(raw.career),
      projects: validateProjects(raw.projects),
      education: validateEducation(raw.education),
    };
  } catch (e) {
    // 어느 언어에서 깨졌는지 모르면 5개 파일을 다 뒤져야 한다.
    throw new ContentError(`[${lang}] ${e.message}`);
  }
}

// 언어 → 원본 데이터. import가 정적이라 번들러와 에디터가 전부 추적할 수 있다.
const raw = {
  ko: { profile: koProfile, skills: koSkills, career: koCareer, projects: koProjects, education: koEducation },
  en: { profile: enProfile, skills: enSkills, career: enCareer, projects: enProjects, education: enEducation },
};

// 지원 언어 전부를 모듈 로드 시점에 검증한다(src/lang.js가 목록의 단일 출처).
// 한국어만 고치고 영어를 빠뜨리거나, 언어를 추가하고 데이터를 빠뜨리면
// dev/build/test가 즉시 실패한다 — 조용한 한국어 폴백이 구조적으로 불가능하다.
export const content = Object.fromEntries(
  SUPPORTED_LANGS.map((lang) => {
    if (!raw[lang]) {
      throw new ContentError(
        `content: '${lang}' 의 콘텐츠가 없습니다 — src/data/${lang}/ 를 추가하고 content.js의 raw 맵에 연결하세요`,
      );
    }
    return [lang, validateAll(raw[lang], lang)];
  }),
);

export function getContent(lang) {
  return content[normalizeLang(lang)];
}
