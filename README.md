# Simplicial Research Collective

> Expanding artificial intelligence, one *simplex* at a time.

A zero-build, fast-loading static website for **Simplicial Research Collective** built in the **Evergreen Monograph** theme (warm oat linen, deep pine, and warm ochre) with plain HTML, CSS, vanilla JavaScript, and deferred KaTeX math rendering.

## Highlights

- **Zero build step:** Works directly from the repository root, `/docs`, or by double-clicking `index.html` locally (inline fallbacks avoid `file://` CORS issues).
- **Evergreen Monograph aesthetic:** Warm oat linen (`#f3f1ea`), sage-tinted geometric simplex & dictionary card, collapsible 2-column Active Themes accordion boxes, deep forest-green Join banner, and an optional light/dark theme switch.
- **Data-driven via Pull Requests:** Update active themes (`data/themes.json`), publish research (`data/projects.json`), or add contributors and mentors (`data/people.json`) without touching HTML or JS.
- **Math ready:** KaTeX loads deferred via CDN so LaTeX equations (`$...$` and `$$...$$`) render cleanly in themes and research abstracts.

## Before You Launch (Wire Live Links)

Search `index.html` for `TODO` when ready to activate placeholder links:

1. `https://forms.gle/YOUR_GOOGLE_FORM_ID` — replace with your unified **Join us** Google Form URL.
2. `Discord`, `GitHub`, and `Hugging Face` — currently intentional deadlinks (`aria-disabled="true"` without `href`); add `href="..."` once those accounts are live.

## Deploying to GitHub Pages

### Option 1: GitHub Actions (Recommended — Workflow Included)

1. Push this folder to the `main` branch of your GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial Simplicial Research Collective site"
   git branch -M main
   git remote add origin https://github.com/<your-org>/<your-repo>.git
   git push -u origin main
   ```
2. On GitHub, go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. `.github/workflows/pages.yml` deploys automatically on every push to `main`.

### Option 2: Deploy Directly from Branch

1. Push the repository to `main`.
2. Open **Settings → Pages → Build and deployment → Source**, pick **Deploy from a branch**, choose `main` and `/ (root)`, and click **Save**.

## Updating Content via JSON

### Rotate Active Themes (`data/themes.json`)

```json
{
  "title": "Innovations in Transformer Architectures",
  "description": "Looped transformers, latent recurrence, discrete diffusion language models, and reasoning dynamics."
}
```

### Publish Research (`data/projects.json`)

Leaving `data/projects.json` as `[]` keeps the compact *Coming soon.* card next to People. Adding entries automatically promotes Research into a full-width publication section with category filters and KaTeX equation support:

```json
{
  "title": "Your Technical Note or Open Tool",
  "date": "Mar 2027",
  "type": "Open Tooling",
  "tags": ["open-tools", "reproducibility"],
  "summary": "Two sentences describing what you built or observed.",
  "equation": "\\mathbb{E}[r(x,y) - \\beta D_{\\mathrm{KL}}(\\pi_\\theta \\| \\pi_{\\mathrm{ref}})]",
  "links": [
    { "label": "Paper", "href": "https://arxiv.org/..." },
    { "label": "Code", "href": "https://github.com/..." },
    { "label": "Weights", "href": "https://huggingface.co/..." }
  ]
}
```

### Add People (`data/people.json`)

```json
{
  "id": "member-slug",
  "name": "Member Name",
  "role": "Collaborator",
  "links": [
    { "label": "GitHub", "href": "https://github.com/..." },
    { "label": "Scholar", "href": "https://scholar.google.com/..." }
  ]
}
```

## Local Preview

Open `index.html` directly, or run:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## License

Prose is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Code is licensed under MIT.
