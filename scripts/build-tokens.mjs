import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

function resolveRef(value, tokens) {
  if (typeof value !== 'string') return value;
  const m = value.match(/^\{([^}]+)\}$/);
  if (!m) return value;
  const path = m[1].split('.');
  let cur = tokens;
  for (const key of path) cur = cur?.[key];
  return cur ?? value;
}

export function tokensToCss(tokens) {
  const lines = [
    '/* AUTO-GENERATED from DESIGN.md — do not edit directly. */',
    '/* Run: npm run build:tokens */',
    ':root {',
  ];

  for (const [name, value] of Object.entries(tokens.colors ?? {})) {
    lines.push(`  --color-${name}: ${resolveRef(value, tokens)};`);
  }
  for (const [name, value] of Object.entries(tokens.spacing ?? {})) {
    lines.push(`  --space-${name}: ${value};`);
  }
  for (const [name, value] of Object.entries(tokens.rounded ?? {})) {
    lines.push(`  --radius-${name}: ${value};`);
  }
  const typo = tokens.typography ?? {};
  if (typo['body-md']?.fontFamily) {
    lines.push(`  --font-sans: ${typo['body-md'].fontFamily}, -apple-system, BlinkMacSystemFont, system-ui, sans-serif;`);
  }
  if (typo['label-mono']?.fontFamily) {
    lines.push(`  --font-mono: ${typo['label-mono'].fontFamily}, ui-monospace, SFMono-Regular, Menlo, monospace;`);
  }
  lines.push('}');

  const dark = tokens.colorsDark ?? null;
  if (dark && Object.keys(dark).length > 0) {
    lines.push('', '[data-theme="dark"] {');
    for (const [name, value] of Object.entries(dark)) {
      lines.push(`  --color-${name}: ${resolveRef(value, tokens)};`);
    }
    lines.push('}');
  }

  const cssProp = {
    fontFamily: 'font-family', fontSize: 'font-size', fontWeight: 'font-weight',
    lineHeight: 'line-height', letterSpacing: 'letter-spacing',
    fontFeature: 'font-feature-settings', fontVariation: 'font-variation-settings',
  };
  for (const [level, props] of Object.entries(typo)) {
    lines.push('', `.type-${level} {`);
    for (const [k, v] of Object.entries(props)) {
      if (cssProp[k]) lines.push(`  ${cssProp[k]}: ${v};`);
    }
    lines.push('}');
  }
  return lines.join('\n') + '\n';
}

export function parseDesignTokens(md) {
  // Windows에서 git이 체크아웃하며 CRLF로 바꿔 쓰므로 \r을 허용해야 한다.
  // LF만 받으면 새로 clone한 Windows 환경에서 빌드가 즉시 깨진다.
  const m = md.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) throw new Error('DESIGN.md: YAML frontmatter를 찾을 수 없습니다.');
  return yaml.load(m[1]);
}

// 직접 실행 시 파일 생성
if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('build-tokens.mjs')) {
  const md = readFileSync(resolve(ROOT, 'DESIGN.md'), 'utf8');
  const tokens = parseDesignTokens(md);
  const out = resolve(ROOT, 'src/styles/tokens.css');
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, tokensToCss(tokens));
  console.log('✓ src/styles/tokens.css 생성 완료');
}
