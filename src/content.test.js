import { describe, it, expect } from 'vitest';
import {
  profile,
  skills,
  career,
  projects,
  education,
  validateProfile,
  validateProjects,
  ContentError,
} from './content.js';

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
      validateProjects([{ title: 'x', summary: 'y', description: 'z', tech: [] }]),
    ).toThrow(/tech/);
  });

  it('선택 필드가 없으면 null 로 정규화한다', () => {
    const p = validateProfile({
      name: 'n',
      title: 't',
      tagline: 'g',
      about: 'a',
      interests: [],
      email: 'x@y.com',
      github: 'https://github.com/x',
      // phone, location, resumeUrl 없음
    });
    expect(p.phone).toBeNull();
    expect(p.location).toBeNull();
    expect(p.resumeUrl).toBeNull();
  });

  it('ContentError 타입으로 던진다', () => {
    expect(() => validateProfile(null)).toThrow(ContentError);
  });
});
