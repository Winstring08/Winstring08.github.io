import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Career } from './Career.jsx';
import { getContent } from '../../content.js';
import i18n from '../../i18n.js';

const { career, education } = getContent('ko');
const item = career[0];

describe('Career', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('ko');
  });

  it('회사명과 기간·역할 메타를 렌더한다', () => {
    render(<Career />);
    expect(screen.getByRole('heading', { name: item.org })).toBeInTheDocument();
    expect(screen.getByText(new RegExp(item.durationLabel))).toBeInTheDocument();
    expect(screen.getByText(item.role)).toBeInTheDocument();
  });

  it('기술 스택 그룹을 렌더한다', () => {
    render(<Career />);
    expect(screen.getByText('기술 스택')).toBeInTheDocument();
    expect(screen.getByText(item.stack[0].items[0])).toBeInTheDocument();
  });

  it('담당 업무 대분류와 항목을 렌더한다', () => {
    render(<Career />);
    expect(screen.getByText('담당 업무')).toBeInTheDocument();
    item.duties.forEach((d) => {
      expect(screen.getByText(d.title)).toBeInTheDocument();
      expect(screen.getByText(d.items[0])).toBeInTheDocument();
    });
  });

  it('이슈와 해결 쌍을 렌더한다', () => {
    render(<Career />);
    expect(screen.getByText('이슈 & 해결')).toBeInTheDocument();
    expect(screen.getByText(item.problems[0].problem)).toBeInTheDocument();
    expect(screen.getByText(item.problems[0].solution)).toBeInTheDocument();
  });

  it('학력을 같은 섹션 안에 렌더한다', () => {
    render(<Career />);
    expect(screen.getByText('학력')).toBeInTheDocument();
    education.forEach((e) => {
      expect(screen.getByRole('heading', { name: e.name })).toBeInTheDocument();
    });
  });
});
