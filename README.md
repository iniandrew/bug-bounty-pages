# 🛡️ Bug Bounty Knowledge Base

A clean, responsive website rendering the [aw-junaid/bug-bounty](https://github.com/aw-junaid/bug-bounty) repository as a browseable knowledge base for security researchers and bug bounty hunters.

**Live site →** [sec.andrew.my.id](https://sec.andrew.my.id)

![Dark theme](https://img.shields.io/badge/theme-dark-0f172a?style=flat-square)
![Pages](https://img.shields.io/badge/pages-440-22d3ee?style=flat-square)
![Astro](https://img.shields.io/badge/Astro-5-orange?style=flat-square)

## Features

- 🌙 Dark cybersecurity theme with cyan accents
- 📱 Fully responsive — mobile hamburger menu, desktop sidebar
- 📋 Auto-generated table of contents per article
- 🧭 Breadcrumb navigation
- 🎨 Syntax-highlighted code blocks (Shiki / Dracula)
- 🔗 "View on GitHub" source links per article
- ⏱️ Reading time estimates

## Content

| Section | Articles |
|---------|----------|
| 📚 Methodologies | 68 |
| 📦 Resources | 119 |
| 🛠️ Tools | 4 |
| ✍️ Write-ups | 5 |
| 🎓 Course | 13 |
| 👤 Profiles | 3 |
| **Total** | **212** |

## Tech Stack

- **[Astro](https://astro.build)** — Static site generator optimized for content-heavy sites
- **[Tailwind CSS](https://tailwindcss.com)** — Utility-first CSS framework
- **[Shiki](https://shiki.style)** — Syntax highlighting
- **Bun** — Package manager & runtime

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) (or npm/node 22+)

### Install

```bash
git clone https://github.com/andrew-labs/bug-bounty-pages.git
cd bug-bounty-pages
bun install
```

### Sync Content

Content is cloned from the upstream repo into `content/`. To refresh:

```bash
rm -rf content
git clone --depth 1 https://github.com/aw-junaid/bug-bounty.git content
node scripts/sync-content.mjs
```

### Development

```bash
bun run dev      # Start dev server at http://localhost:4321
bun run build    # Build static site to dist/
bun run preview  # Preview built site
```

## Deployment

Deployed to **GitHub Pages** via GitHub Actions. Every push to `main` triggers a build and deploy.

See `.github/workflows/deploy.yml` for the pipeline configuration.

## Project Structure

```
├── .github/workflows/deploy.yml   # GitHub Pages deployment
├── astro.config.mjs               # Astro configuration
├── tailwind.config.mjs            # Tailwind theme
├── scripts/sync-content.mjs       # Content pipeline (md → Astro collections)
├── content/                       # Cloned upstream repo (gitignored)
├── src/
│   ├── content/
│   │   ├── config.ts              # Content collection schemas
│   │   └── articles/              # Synced markdown articles
│   ├── components/                # UI components
│   ├── layouts/                   # Page layouts
│   ├── pages/                     # File-based routing
│   │   ├── index.astro            # Homepage
│   │   └── [section]/             # Dynamic section/article pages
│   └── styles/global.css          # Tailwind + prose styles
└── public/favicon.svg
```

## Attribution

Content sourced from [aw-junaid/bug-bounty](https://github.com/aw-junaid/bug-bounty) by [aw-junaid](https://github.com/aw-junaid).

> ⚠️ **Disclaimer:** This repository is for authorized security testing and educational purposes only. All techniques must be used exclusively on systems you own or have explicit written permission to test.

## License

Content is licensed under the [MIT License](https://github.com/aw-junaid/bug-bounty/blob/main/LICENSE) from the original repository.
