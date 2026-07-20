import { profile as rawProfile } from './data/profile.js';
import { skills as rawSkills } from './data/skills.js';
import { career as rawCareer } from './data/career.js';
import { projects as rawProjects } from './data/projects.js';
import { education as rawEducation } from './data/education.js';

// 콘텐츠 seam(single interface): src/data/*.js 원본을 검증·정규화한 뒤 re-export한다.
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
    tagline: str(raw.tagline, 'profile.tagline'),
    about: str(raw.about, 'profile.about'),
    interests: strArray(raw.interests ?? [], 'profile.interests'),
    email,
    github: str(raw.github, 'profile.github'),
    phone: optStr(raw.phone),
    location: optStr(raw.location),
    resumeUrl: optStr(raw.resumeUrl),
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
    role: str(c?.role, `career[${i}].role`),
    org: str(c?.org, `career[${i}].org`),
    desc: str(c?.desc, `career[${i}].desc`),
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

export const profile = validateProfile(rawProfile);
export const skills = validateSkills(rawSkills);
export const career = validateCareer(rawCareer);
export const projects = validateProjects(rawProjects);
export const education = validateEducation(rawEducation);
