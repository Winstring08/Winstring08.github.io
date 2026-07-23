import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { About } from './About.jsx';
import { getContent } from '../../content.js';
import i18n from '../../i18n.js';

const { profile, education } = getContent('ko');

describe('About', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('ko');
  });

  it('프로필 사진을 alt와 함께 렌더한다', () => {
    render(<About />);
    const img = screen.getByAltText('권승현 프로필 사진');
    expect(img).toHaveAttribute('src', profile.photo);
  });

  it('소개 두 문단을 모두 렌더한다', () => {
    render(<About />);
    profile.aboutParagraphs.forEach((p) => {
      expect(screen.getByText(p)).toBeInTheDocument();
    });
  });

  it('이메일·전화·주소를 렌더한다', () => {
    render(<About />);
    expect(screen.getByRole('link', { name: profile.email })).toHaveAttribute(
      'href',
      `mailto:${profile.email}`,
    );
    expect(screen.getByText(profile.phone)).toBeInTheDocument();
    expect(screen.getByText(profile.location)).toBeInTheDocument();
  });

  it('GitHub 링크를 렌더한다', () => {
    render(<About />);
    expect(screen.getByRole('link', { name: 'GitHub ↗' })).toHaveAttribute('href', profile.github);
  });

  it('관심 분야 칩을 렌더한다', () => {
    render(<About />);
    expect(screen.getByText(profile.interests[0])).toBeInTheDocument();
  });

  // Career가 아니라 About이 학력을 렌더한다.
  it('학력을 렌더한다', () => {
    render(<About />);
    expect(screen.getByText('학력')).toBeInTheDocument();
    education.forEach((e) => {
      expect(screen.getByRole('heading', { name: e.name })).toBeInTheDocument();
      expect(screen.getByText(e.period)).toBeInTheDocument();
    });
  });

  it('resumePdf가 있으면 이력서 PDF 링크를 렌더한다', () => {
    render(<About />);
    expect(screen.getByRole('link', { name: '이력서 PDF ↓' })).toHaveAttribute(
      'href',
      profile.resumePdf,
    );
  });
});
