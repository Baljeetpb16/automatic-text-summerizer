# Automatic Text Summarizer

A lightweight web app that condenses long articles, documents, and passages into concise summaries — entirely in the browser, with no external dependencies.

🌐 **Live demo:** https://baljeetpb16.github.io/automatic-text-summerizer/

---

## Features

- **Extractive summarization** — selects the most important sentences using word-frequency scoring
- **Configurable** — choose how many sentences you want in the summary
- **Sample texts** — try Science, History, or Technology examples instantly
- **Copy to clipboard** — one-click copy of the result
- **Responsive** — works on desktop, tablet, and mobile
- **Backend-ready** — swap the in-browser algorithm for a real API with one function change (see `docs/app.js`)

---

## Project Structure

```
automatic-text-summerizer/
└── docs/           ← Static website (GitHub Pages root)
    ├── index.html
    ├── style.css
    └── app.js
```

---

## Run Locally

No build step or dependencies required.

**Option 1 — Open directly in a browser:**

```bash
open docs/index.html          # macOS
xdg-open docs/index.html      # Linux
start docs/index.html         # Windows
```

**Option 2 — Serve with Python (recommended, avoids any file:// quirks):**

```bash
cd docs
python3 -m http.server 8080
# then open http://localhost:8080 in your browser
```

**Option 3 — Serve with Node.js `npx serve`:**

```bash
npx serve docs
# then open the URL shown in the terminal
```

---

## Deploy to GitHub Pages

1. Push this repository to GitHub (if you haven't already).
2. Go to **Settings → Pages** in your repository.
3. Under **Source**, choose:
   - Branch: `main` (or your default branch)
   - Folder: `/docs`
4. Click **Save**.
5. GitHub will publish the site at:
   `https://<your-username>.github.io/automatic-text-summerizer/`

> **Tip:** It can take a minute or two for GitHub Pages to build and deploy after you save.

---

## Connect a Real Backend

The summarization logic lives in a single async function inside `docs/app.js`.  
To replace the in-browser algorithm with a real NLP API, open `docs/app.js` and swap the body of `summarizeText()` for a `fetch()` call — full instructions are in the comments at the top of that file.

---

## Contributing

Pull requests are welcome. For major changes please open an issue first to discuss what you'd like to change.

---

## License

[MIT](LICENSE)
