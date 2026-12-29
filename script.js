/**
 * Simplicial Research Collective — Evergreen Monograph Vanilla JS
 * - Loads data/themes.json, data/projects.json, and data/people.json (with file:// fallbacks)
 * - Renders collapsible Active Themes boxes + Expand/Collapse all control
 * - Keeps Research & People compact side-by-side at launch, auto-expanding when projects arrive
 * - Renders KaTeX math in loaded themes and research notes
 * - Persists optional light/dark theme preference cleanly across tabs
 */

(function () {
  'use strict';

  const FALLBACK_DATA = {
    themes: [
      {
        title: 'Innovations in Transformer Architectures',
        description: 'Looped transformers, latent recurrence, discrete diffusion language models, and reasoning dynamics that move beyond standard left-to-right decoding.'
      },
      {
        title: 'Private Self-Knowledge & Model Interpretability',
        description: 'Studying what neural networks internally represent, probing weights and adapters as data, and surfacing hidden model behaviors.'
      },
      {
        title: 'Agent Safety',
        description: 'Defending tool-using and retrieval agents against indirect prompt injection, multi-hop poisoning, and multi-turn reliability collapse.'
      },
      {
        title: 'Multimodal Applications',
        description: 'Cross-modal intelligence spanning speech synthesis and mixed-lingual audio, vision-language systems, and embodied robot learning.'
      },
      {
        title: 'AI for Humanity',
        description: 'Open-source tools, scientific applications, and accessible research methods built to broaden who benefits from and contributes to AI.'
      },
      {
        title: 'Memory, Context & KV-Cache Dynamics',
        description: 'Measuring the true information capacity of attention caches, curing long-horizon context rot, and building structured agent memory beyond flat retrieval.'
      },
      {
        title: 'Post-Training, Test-Time Scaling & Game-Theoretic RL',
        description: 'Reinforcement learning with verifiable rewards, mechanism-design incentives against reasoning shortcuts, and budget-aware inference scaling.'
      },
      {
        title: 'Evaluation Science & Reproducible Tooling',
        description: 'Principled, axiom-grounded evaluation frameworks and lightweight open benchmarks that measure real capability without hyperscaler budgets.'
      }
    ],
    projects: [],
    people: [
      {
        id: 'vineeth',
        name: 'Vineeth Kalluru',
        role: 'Founder',
        links: [
          { label: 'Website', href: 'https://vineethkalluru.com' },
          { label: 'GitHub', href: 'https://github.com/dreamhunter02' },
          { label: 'Scholar', href: 'https://scholar.google.com/citations?user=3Gq4h-0AAAAJ' },
          { label: 'X', href: 'https://x.com/vineethkalluru' }
        ]
      }
    ]
  };

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(url) {
    try {
      const parsed = new URL(url, window.location.href);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:') {
        return url;
      }
    } catch (_) {}
    return '#';
  }

  async function loadJson(path, fallback) {
    try {
      const res = await fetch(path, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (_) {
      return fallback;
    }
  }

  /* 1. Render Active Themes as 2-Column Collapsible Boxes */
  function renderThemes(themes) {
    const grid = document.getElementById('themes-grid');
    const toggleBtn = document.getElementById('themes-toggle-all');
    if (!grid) return;

    if (!Array.isArray(themes) || themes.length === 0) {
      grid.innerHTML = '<p class="coming-soon">Coming soon.</p>';
      if (toggleBtn) toggleBtn.hidden = true;
      return;
    }

    grid.innerHTML = themes.map((t, i) => `
      <details class="theme-box" ${i < 2 ? 'open' : ''}>
        <summary class="theme-summary">
          <span class="theme-title">${escapeHtml(t.title)}</span>
          <svg class="theme-chev" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </summary>
        ${t.description ? `<p class="theme-desc">${escapeHtml(t.description)}</p>` : ''}
      </details>
    `).join('');

    if (toggleBtn) {
      toggleBtn.hidden = false;
      const syncLabel = () => {
        const boxes = Array.from(grid.querySelectorAll('details'));
        const allOpen = boxes.length > 0 && boxes.every((b) => b.open);
        toggleBtn.textContent = allOpen ? 'Collapse all' : 'Expand all';
        toggleBtn.setAttribute('aria-expanded', String(allOpen));
      };

      grid.querySelectorAll('details').forEach((d) => d.addEventListener('toggle', syncLabel));
      toggleBtn.addEventListener('click', () => {
        const boxes = Array.from(grid.querySelectorAll('details'));
        const shouldOpen = !boxes.every((b) => b.open);
        boxes.forEach((b) => { b.open = shouldOpen; });
        syncLabel();
      });
      syncLabel();
    }
  }

  /* 2. Render Research (compact Coming soon card when empty; full list + filters when populated) */
  function renderProjects(projects, activeFilter = 'all') {
    const duo = document.getElementById('research-people');
    const list = document.getElementById('projects-list');
    const filterBar = document.getElementById('project-filters');
    if (!list || !filterBar) return;

    if (!Array.isArray(projects) || projects.length === 0) {
      if (duo) duo.classList.remove('is-expanded');
      filterBar.hidden = true;
      list.className = 'plain-list';
      list.innerHTML = '<li class="coming-soon">Coming soon.</li>';
      return;
    }

    if (duo) duo.classList.add('is-expanded');
    list.className = 'plain-list projects-populated';

    const categories = Array.from(new Set(projects.map((p) => p.type).filter(Boolean)));
    if (categories.length > 1) {
      filterBar.hidden = false;
      filterBar.innerHTML = ['all', ...categories].map((cat) => `
        <button type="button" class="filter-btn" data-filter="${escapeHtml(cat)}" aria-pressed="${activeFilter === cat}">
          ${escapeHtml(cat === 'all' ? 'All' : cat)}
        </button>
      `).join('');

      filterBar.querySelectorAll('.filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          renderProjects(projects, btn.dataset.filter);
          renderMath();
        });
      });
    } else {
      filterBar.hidden = true;
    }

    const filtered = activeFilter === 'all'
      ? projects
      : projects.filter((p) => p.type === activeFilter);

    list.innerHTML = filtered.map((p) => {
      const tags = Array.isArray(p.tags) ? p.tags.map((t) => `#${escapeHtml(t)}`).join('  ') : '';
      const links = Array.isArray(p.links) ? p.links : [];
      const eq = p.equation ? `<div class="project-equation">$$${escapeHtml(p.equation)}$$</div>` : '';

      return `
        <li class="project-entry">
          <div class="project-meta">
            <span>${escapeHtml(p.date || '')}${p.type ? ` · ${escapeHtml(p.type)}` : ''}</span>
            ${tags ? `<span class="project-tags">${tags}</span>` : ''}
          </div>
          <h3>${escapeHtml(p.title)}</h3>
          ${p.summary ? `<p class="project-summary">${escapeHtml(p.summary)}</p>` : ''}
          ${eq}
          ${links.length ? `
            <div class="project-links">
              ${links.map((l) => `
                <a href="${escapeHtml(safeUrl(l.href))}" target="_blank" rel="noopener noreferrer" class="accent-link">[${escapeHtml(l.label)}]</a>
              `).join('')}
            </div>
          ` : ''}
        </li>
      `;
    }).join('');
  }

  /* 3. Render People (single clean row at launch; 2-column grid as members join) */
  function renderPeople(people) {
    const list = document.getElementById('people-list');
    if (!list || !Array.isArray(people) || people.length === 0) return;

    list.className = people.length > 1 ? 'plain-list people-multi' : 'plain-list';
    list.innerHTML = people.map((person) => {
      const links = Array.isArray(person.links) ? person.links : [];
      return `
        <li class="person-row">
          <div class="person-id">
            <span class="person-name">${escapeHtml(person.name)}</span>
            ${person.role ? `<span class="person-role">${escapeHtml(person.role)}</span>` : ''}
          </div>
          ${links.length ? `
            <div class="person-links">
              ${links.map((l) => `
                <a href="${escapeHtml(safeUrl(l.href))}" target="_blank" rel="noopener noreferrer" class="accent-link">${escapeHtml(l.label)} ↗</a>
              `).join('')}
            </div>
          ` : ''}
        </li>
      `;
    }).join('');
  }

  /* 4. KaTeX Auto-Render */
  function renderMath() {
    if (typeof window.renderMathInElement !== 'function') return;
    window.renderMathInElement(document.body, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false },
        { left: '\\(', right: '\\)', display: false },
        { left: '\\[', right: '\\]', display: true }
      ],
      throwOnError: false
    });
  }

  /* 5. Theme Toggle (Evergreen Light default + optional Dark override) */
  function initThemeToggle() {
    const btn = document.getElementById('theme-toggle');
    const iconMoon = document.getElementById('icon-moon');
    const iconSun = document.getElementById('icon-sun');
    const metaScheme = document.querySelector('meta[name="color-scheme"]');
    if (!btn) return;

    function applyTheme(theme) {
      const isDark = theme === 'dark';
      if (isDark) {
        document.documentElement.setAttribute('data-theme', 'dark');
        if (metaScheme) metaScheme.content = 'dark';
      } else {
        document.documentElement.removeAttribute('data-theme');
        if (metaScheme) metaScheme.content = 'light';
      }
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
      if (iconMoon) iconMoon.hidden = isDark;
      if (iconSun) iconSun.hidden = !isDark;
    }

    const initial = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    applyTheme(initial);

    btn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        if (next === 'dark') {
          localStorage.setItem('simplicial-theme', 'dark');
        } else {
          localStorage.removeItem('simplicial-theme');
        }
      } catch (_) {}
    });

    window.addEventListener('storage', (e) => {
      if (e.key === 'simplicial-theme') {
        applyTheme(e.newValue === 'dark' ? 'dark' : 'light');
      }
    });
  }

  async function init() {
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    initThemeToggle();

    const [themes, projects, people] = await Promise.all([
      loadJson('data/themes.json', FALLBACK_DATA.themes),
      loadJson('data/projects.json', FALLBACK_DATA.projects),
      loadJson('data/people.json', FALLBACK_DATA.people)
    ]);

    renderThemes(themes);
    renderProjects(projects, 'all');
    renderPeople(people);
    renderMath();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
