/**
 * Lightweight, zero-dependency Markdown parser tailored for our editable policy docs.
 * Supports:
 *   - YAML-lite frontmatter (title, lastUpdated, summaryBullets)
 *   - Numbered section headings (`## 1. Heading`) with anchor slugs
 *   - Subheadings (`### Subheading`)
 *   - Unordered bullets (`- item`)
 *   - Variant callout headings (`> NOTE: ...`)
 *   - Paragraphs (highlighting `[BRACKETED PLACEHOLDERS]` in JSX)
 */

export interface PolicyBlock {
  type: 'paragraph' | 'list' | 'callout' | 'subheading';
  text?: string;
  items?: string[];
}

export interface PolicySection {
  id: string;
  heading: string;
  blocks: PolicyBlock[];
}

export interface ParsedPolicy {
  title: string;
  lastUpdated: string;
  plainWords: string[];
  sections: PolicySection[];
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/^\d+\.\s*/, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

export function parsePolicyMarkdown(raw: string): ParsedPolicy {
  const normalized = raw.replace(/\r\n/g, '\n');
  let body = normalized;
  let title = '';
  let lastUpdated = '[date]';
  const plainWords: string[] = [];

  if (normalized.startsWith('---\n')) {
    const endIdx = normalized.indexOf('\n---\n', 4);
    if (endIdx !== -1) {
      const frontmatter = normalized.slice(4, endIdx);
      body = normalized.slice(endIdx + 5);

      let inPlain = false;
      for (const line of frontmatter.split('\n')) {
        if (line.startsWith('title:')) {
          title = line.slice(6).trim().replace(/^["']|["']$/g, '');
          inPlain = false;
        } else if (line.startsWith('lastUpdated:')) {
          lastUpdated = line.slice(12).trim().replace(/^["']|["']$/g, '');
          inPlain = false;
        } else if (line.startsWith('plainWords:')) {
          inPlain = true;
        } else if (inPlain && line.trim().startsWith('- ')) {
          plainWords.push(line.trim().slice(2).replace(/^["']|["']$/g, ''));
        } else if (line.trim() !== '') {
          inPlain = false;
        }
      }
    }
  }

  const sections: PolicySection[] = [];
  let currentSection: PolicySection | null = null;
  let listBuffer: string[] = [];

  const flushList = () => {
    if (listBuffer.length > 0 && currentSection) {
      currentSection.blocks.push({ type: 'list', items: listBuffer });
      listBuffer = [];
    }
  };

  for (const rawLine of body.split('\n')) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }

    if (line.startsWith('## ')) {
      flushList();
      const heading = line.slice(3).trim();
      currentSection = {
        id: slugifyHeading(heading),
        heading,
        blocks: [],
      };
      sections.push(currentSection);
      continue;
    }

    if (!currentSection) {
      currentSection = { id: 'overview', heading: 'Overview', blocks: [] };
      sections.push(currentSection);
    }

    if (line.startsWith('### ')) {
      flushList();
      currentSection.blocks.push({ type: 'subheading', text: line.slice(4).trim() });
    } else if (line.startsWith('- ')) {
      listBuffer.push(line.slice(2).trim());
    } else if (line.startsWith('> ')) {
      flushList();
      currentSection.blocks.push({ type: 'callout', text: line.slice(2).trim() });
    } else {
      flushList();
      currentSection.blocks.push({ type: 'paragraph', text: line });
    }
  }
  flushList();

  return { title, lastUpdated, plainWords, sections };
}
