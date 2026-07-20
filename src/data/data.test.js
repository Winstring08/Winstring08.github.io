import { describe, it, expect } from 'vitest';
import { profile } from './profile.js';
import { skills } from './skills.js';
import { career } from './career.js';
import { projects } from './projects.js';

describe('data', () => {
  it('profile은 필수 필드를 가진다', () => {
    expect(profile.name).toBeTruthy();
    expect(profile.email).toContain('@');
    expect(profile.github).toContain('github.com');
  });
  it('skills/career/projects는 비어있지 않은 배열이다', () => {
    expect(skills.length).toBeGreaterThan(0);
    expect(career.length).toBeGreaterThan(0);
    expect(projects.length).toBeGreaterThan(0);
  });
});
