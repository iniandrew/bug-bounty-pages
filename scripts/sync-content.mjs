import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'fs';
import { join, dirname, basename } from 'path';

const CONTENT_DIR = 'content';
const OUTPUT_DIR = 'src/content/articles';

// Skip these directories entirely
const SKIP_DIRS = [
  'resources/vulnerable apps/slack/vendor',
  'resources/vulnerable apps/slack/.git',
  '.github',
  '.git',
];

// Only include these top-level sections
const SECTIONS = ['methodologies', 'resources', 'tools', 'write-ups', 'course', 'profiles'];

// Section metadata with icons and descriptions
const SECTION_META = {
  'methodologies': { icon: '📚', title: 'Methodologies', description: 'Step-by-step penetration testing guides covering every major vulnerability class' },
  'resources': { icon: '📦', title: 'Resources', description: 'Cheatsheets, templates, wordlists, and quick-reference guides' },
  'tools': { icon: '🛠️', title: 'Tools', description: 'Automation scripts, exploitation utilities, and reconnaissance tools' },
  'write-ups': { icon: '✍️', title: 'Write-ups', description: 'Real-world bug bounty reports and vulnerability disclosures' },
  'course': { icon: '🎓', title: 'Course', description: 'Structured learning path from beginner to advanced' },
  'profiles': { icon: '👤', title: 'Profiles', description: 'Bug bounty platform profiles and guidelines' },
};

// Map subsection slugs to friendly names
const SUBSECTION_NAMES = {
  'web penetration': 'Web Penetration Testing',
  'web technologies': 'Web Technologies & Infrastructure',
  'cheatsheets': 'Cheatsheets',
  'templates': 'Templates',
  'wordlists': 'Wordlists',
  'vulnerabilties': 'Vulnerabilities',
  'vulnerable apps': 'Vulnerable Apps',
  'automation': 'Automation',
  'exploitation': 'Exploitation',
  'reconnaissance': 'Reconnaissance',
  'utilities': 'Utilities',
  'personal-script': 'Personal Scripts',
  'bugcrowd': 'Bugcrowd',
  'hackerone': 'HackerOne',
  'module-1': 'Module 1',
  '2026': '2026',
  'sql': 'SQL',
  'questions': 'Questions',
  'sql payloads': 'SQL Payloads',
  'programming': 'Programming',
  'python': 'Python',
  'hostinger': 'Hostinger',
  'slack': 'Slack',
};

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function shouldSkip(filePath) {
  return SKIP_DIRS.some(skip => filePath.includes(skip));
}

function getAllMdFiles(dir, base = '') {
  const results = [];
  const entries = readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    const relativePath = base ? `${base}/${entry.name}` : entry.name;

    if (shouldSkip(relativePath)) continue;

    if (entry.isDirectory()) {
      results.push(...getAllMdFiles(fullPath, relativePath));
    } else if (entry.name.endsWith('.md')) {
      results.push({ fullPath, relativePath });
    }
  }
  return results;
}

function extractTitle(content, filename) {
  // Try to get title from first H1
  const h1Match = content.match(/^#\s+(.+)$/m);
  if (h1Match) {
    return h1Match[1].replace(/[*_`\[\]()]/g, '').trim();
  }
  // Fallback to filename
  return filename
    .replace(/\.md$/, '')
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
}

function extractDescription(content) {
  // Get first paragraph after title
  const lines = content.split('\n');
  let foundTitle = false;
  for (const line of lines) {
    if (line.startsWith('#')) {
      foundTitle = true;
      continue;
    }
    const trimmed = line.trim();
    if (foundTitle && trimmed.length > 20 && !trimmed.startsWith('!') && !trimmed.startsWith('[') && !trimmed.startsWith('>')) {
      return trimmed.slice(0, 200) + (trimmed.length > 200 ? '...' : '');
    }
  }
  return '';
}

function estimateReadingTime(content) {
  const words = content.split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

// Main
console.log('🔄 Syncing content from', CONTENT_DIR, '→', OUTPUT_DIR);

const files = getAllMdFiles(CONTENT_DIR);
console.log(`📄 Found ${files.length} markdown files`);

// Clean output
if (existsSync(OUTPUT_DIR)) {
  const { rmSync } = await import('fs');
  rmSync(OUTPUT_DIR, { recursive: true });
}

// Track all articles for the index
const articles = [];

for (const file of files) {
  const content = readFileSync(file.fullPath, 'utf-8');

  // Skip near-empty files (< 50 chars of actual content)
  const strippedContent = content.replace(/^---[\s\S]*?---/, '').trim();
  if (strippedContent.length < 50 && !file.relativePath.includes('README')) {
    continue;
  }

  // Parse path into section/subsection
  const parts = file.relativePath.split('/');
  const section = parts[0];
  if (!SECTIONS.includes(section)) continue;

  const subsection = parts.length > 2 ? parts[1] : '';
  const filename = parts[parts.length - 1];

  const title = extractTitle(content, filename);
  const description = extractDescription(content);
  const readingTime = estimateReadingTime(content);

  // Build output path with slugified directory names
  const slugParts = parts.slice(0, -1).map(slugify);
  const slug = slugify(filename.replace(/\.md$/, ''));
  const outputPath = join(OUTPUT_DIR, ...slugParts, `${slug}.md`);

  // GitHub source URL
  const githubPath = file.relativePath.replace(/ /g, '%20');
  const githubUrl = `https://github.com/aw-junaid/bug-bounty/blob/main/${githubPath}`;

  // Build frontmatter
  const frontmatter = [
    '---',
    `title: "${title.replace(/"/g, '\\"')}"`,
    `section: "${section}"`,
    subsection ? `subsection: "${subsection}"` : '',
    `slug: "${slug}"`,
    `readingTime: ${readingTime}`,
    `githubUrl: "${githubUrl}"`,
    description ? `description: "${description.replace(/"/g, '\\"')}"` : '',
    '---',
    '',
  ].filter(Boolean).join('\n');

  // Write file with injected frontmatter
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, frontmatter + content);

  // Track for index
  articles.push({
    title,
    description,
    section,
    subsection,
    slug,
    readingTime,
    url: `/${[section, ...parts.slice(1, -1)].map(slugify).join('/')}/${slug}`,
  });
}

// Write content index for search
writeFileSync('content-index.json', JSON.stringify(articles, null, 2));
console.log(`✅ Synced ${articles.length} articles to ${OUTPUT_DIR}`);
console.log(`📊 By section:`);
const bySection = {};
articles.forEach(a => {
  bySection[a.section] = (bySection[a.section] || 0) + 1;
});
Object.entries(bySection).forEach(([s, c]) => console.log(`   ${s}: ${c}`));
