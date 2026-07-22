import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Navbar } from './Navbar.jsx';
import i18n from '../../i18n.js';

describe('Navbar', () => {
  beforeEach(async () => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    await i18n.changeLanguage('ko');
  });

  it('이름과 섹션 링크를 렌더한다', () => {
    render(<Navbar />);
    expect(screen.getByRole('link', { name: '권승현' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Projects' })).toBeInTheDocument();
  });

  it('EN 버튼을 누르면 언어가 영어로 바뀐다', async () => {
    const user = userEvent.setup();
    render(<Navbar />);

    await user.click(screen.getByRole('button', { name: 'EN' }));

    expect(i18n.language).toBe('en');
    expect(document.documentElement.lang).toBe('en');
  });

  it('현재 언어 버튼에 aria-current를 단다', () => {
    render(<Navbar />);
    expect(screen.getByRole('button', { name: 'KO' })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('button', { name: 'EN' })).not.toHaveAttribute('aria-current');
  });

  it('테마 토글을 누르면 data-theme이 바뀐다', async () => {
    const user = userEvent.setup();
    render(<Navbar />);

    await user.click(screen.getByRole('button', { name: '다크 모드로 전환' }));

    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
