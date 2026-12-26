# Grill on the Green

Website for Grill on the Green, the restaurant at Simi Hills Golf Course.
WordPress holds the content. Next.js displays it.

| Folder | What it is |
|---|---|
| `frontend/` | The website (Next.js, TypeScript) |
| `cms/` | Our WordPress code: content fields and the API the website reads |
| `scripts/local-wordpress/` | Scripts to run WordPress on your own computer |
| `docs/` | Project documentation. Start with [docs/README.md](docs/README.md) |
| `.agents/` | AI assistant skills |
| `content/` | Client source files. Not in Git, kept on one machine |

## Run the website

You need Node 22 or newer.

```bash
cd frontend
cp .env.example .env.local
npm ci
npm run dev
```

Fill in `.env.local` before starting; each setting is explained in the file.
Then open http://localhost:3000.

## Before you change anything

- WordPress is shared. An edit in wp-admin shows on the live site as well as on
  localhost.
- Files in `cms/` do not deploy with the website. Upload them to the server
  separately.
- Project rules are in [CLAUDE.md](CLAUDE.md). Accessibility status is in
  [docs/15-ACCESSIBILITY-REMEDIATION.md](docs/15-ACCESSIBILITY-REMEDIATION.md).
