import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Skills } from './Skills.jsx';
import { getContent } from '../../content.js';
import i18n from '../../i18n.js';

const skills = getContent('ko').skills;

describe('Skills', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('ko');
  });

  it('그룹 제목을 heading으로 렌더한다', () => {
    render(<Skills />);
    skills.forEach((g) => {
      expect(screen.getByRole('heading', { name: g.group })).toBeInTheDocument();
    });
  });

  it('모든 기술 항목을 렌더한다', () => {
    render(<Skills />);
    skills[0].items.forEach((it) => {
      expect(screen.getByText(it)).toBeInTheDocument();
    });
  });
});
