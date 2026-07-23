import { describe, it, expect } from 'vitest';
import { getContent, validateProfile, validateProjects, ContentError } from './content.js';
import { SUPPORTED_LANGS } from './lang.js';

const { profile, skills, career, projects, education } = getContent('ko');

describe('content 검증 seam', () => {
  it('실제 콘텐츠는 검증을 통과하고 필수 필드를 갖는다', () => {
    expect(profile.name).toBeTruthy();
    expect(profile.email).toContain('@');
    expect(profile.github).toContain('github.com');
    expect(skills.length).toBeGreaterThan(0);
    expect(career.length).toBeGreaterThan(0);
    expect(projects.length).toBeGreaterThan(0);
    expect(education.length).toBeGreaterThan(0);
  });

  it('필수 필드가 없거나 비면 명확한 경로로 throw 한다 (fail-fast)', () => {
    expect(() => validateProfile({ ...profile, name: '' })).toThrow(/profile\.name/);
    expect(() =>
      validateProjects([{ title: 'x', summary: 'y', stack: [] }]),
    ).toThrow(/stack/);
  });

  it('선택 필드가 없으면 null 로 정규화한다', () => {
    const p = validateProfile({
      name: 'n',
      title: 't',
      heroSummary: 's',
      heroHighlights: ['a', 'b', 'c'],
      aboutParagraphs: ['p1', 'p2'],
      photo: '/x.jpg',
      tagline: 'g',
      about: 'a',
      interests: [],
      email: 'x@y.com',
      github: 'https://github.com/x',
      // phone, location, resumePdf 없음
    });
    expect(p.phone).toBeNull();
    expect(p.location).toBeNull();
    expect(p.resumePdf).toBeNull();
  });

  it('ContentError 타입으로 던진다', () => {
    expect(() => validateProfile(null)).toThrow(ContentError);
  });
});

import { content } from './content.js';

describe('ko/en 콘텐츠 대칭성', () => {
  it('두 언어가 같은 최상위 키를 갖는다', () => {
    expect(Object.keys(content.ko).sort()).toEqual(Object.keys(content.en).sort());
  });

  it('profile이 두 언어에서 같은 필드 집합을 갖는다', () => {
    expect(Object.keys(content.ko.profile).sort()).toEqual(Object.keys(content.en.profile).sort());
  });

  it('projects 개수와 순서가 두 언어에서 같다', () => {
    expect(content.en.projects).toHaveLength(content.ko.projects.length);
    expect(content.en.projects.map((p) => p.title)).toEqual(content.ko.projects.map((p) => p.title));
  });

  it('education 개수가 두 언어에서 같다', () => {
    expect(content.en.education).toHaveLength(content.ko.education.length);
  });

  it('getContent는 지역 코드를 2글자로 좁힌다', () => {
    expect(getContent('en-US')).toBe(content.en);
    expect(getContent('ko-KR')).toBe(content.ko);
  });

  it('getContent는 모르는 언어에서 한국어로 폴백한다', () => {
    expect(getContent('fr')).toBe(content.ko);
    expect(getContent(undefined)).toBe(content.ko);
  });

  // 언어 목록의 단일 출처는 src/lang.js다. 언어를 추가하고 데이터를 빠뜨리면
  // content.js가 모듈 로드 시점에 던지므로 이 테스트는 그때 수집 단계에서 깨진다.
  it('지원 언어 전부에 검증된 콘텐츠가 존재한다', () => {
    expect(Object.keys(content).sort()).toEqual([...SUPPORTED_LANGS].sort());
  });
});

describe('locale 리소스 대칭성', () => {
  const flatten = (obj, prefix = '') =>
    Object.entries(obj).flatMap(([k, v]) =>
      typeof v === 'object' && v !== null ? flatten(v, `${prefix}${k}.`) : [`${prefix}${k}`],
    );

  it('ko.json과 en.json이 같은 키 집합을 갖는다', async () => {
    const ko = (await import('./locales/ko.json')).default;
    const en = (await import('./locales/en.json')).default;
    expect(flatten(en).sort()).toEqual(flatten(ko).sort());
  });
});
