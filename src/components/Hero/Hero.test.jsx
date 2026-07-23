import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Hero } from './Hero.jsx';
import { getContent } from '../../content.js';
import i18n from '../../i18n.js';

const profile = getContent('ko').profile;

describe('Hero', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('ko');
  });

  // 전면 섹션 정책은 ui/Section이 소유한다. Hero도 예외가 아니다.
  it('#top 앵커를 가진 Section으로 렌더한다', () => {
    const { container } = render(<Hero />);
    const section = container.querySelector('section#top');
    expect(section).not.toBeNull();
    expect(section.className).toMatch(/visible/); // reveal={false} — 첫 화면은 즉시 보인다
  });

  it('이름과 타이틀을 렌더한다', () => {
    render(<Hero />);
    expect(screen.getByRole('heading', { level: 1, name: profile.name })).toBeInTheDocument();
    expect(screen.getByText(profile.title)).toBeInTheDocument();
  });

  it('요약 한 문장을 렌더한다', () => {
    render(<Hero />);
    expect(screen.getByText(profile.heroSummary)).toBeInTheDocument();
  });

  it('핵심 이력 세 문장을 모두 렌더한다', () => {
    render(<Hero />);
    profile.heroHighlights.forEach((line) => {
      expect(screen.getByText(line)).toBeInTheDocument();
    });
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  it('연락하기 CTA가 About 섹션을 가리킨다', () => {
    render(<Hero />);
    expect(screen.getByRole('link', { name: '연락하기' })).toHaveAttribute('href', '#about');
  });

  it('resumePdf가 있으면 이력서 PDF 링크를 렌더한다', () => {
    render(<Hero />);
    const link = screen.getByRole('link', { name: '이력서 PDF' });
    expect(link).toHaveAttribute('href', profile.resumePdf);
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('영어 모드에서 resumePdf가 null이면 링크를 렌더하지 않는다', async () => {
    await i18n.changeLanguage('en');
    render(<Hero />);
    expect(screen.queryByRole('link', { name: 'Resume PDF' })).toBeNull();
  });
});
