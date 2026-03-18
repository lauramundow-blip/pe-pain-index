# PE Pain Index — Netlify Deployment

## File structure

```
/
├── index.html                  ← The gauge UI
├── netlify.toml                ← Netlify config
└── functions/
    └── pe-index.js             ← Serverless function (Anthropic API call)
```

## Deploy in 3 steps

### 1. Push to GitHub
Create a new repo and push all three files (keeping the folder structure above).

### 2. Connect to Netlify
- Go to https://app.netlify.com → "Add new site" → "Import an existing project"
- Connect your GitHub repo
- Build settings are handled by `netlify.toml` — no changes needed
- Click Deploy

### 3. Add your Anthropic API key
- In Netlify: Site settings → Environment variables → Add variable
- Key:   `ANTHROPIC_API_KEY`
- Value: `sk-ant-...` (your key from https://console.anthropic.com)
- Redeploy once to pick it up

That's it. Your index will be live and updating on every page load.

## Cost & caching
The Netlify function is cached for 6 hours on Netlify's CDN (`s-maxage=21600`).
So even with heavy traffic, the Anthropic API is only called once every 6 hours per CDN node.
Typical cost: ~$0.01–0.05 per refresh (web search + Sonnet tokens).

## Embedding on an existing page
If shortprivateequity.com already has a site and you just want to embed the gauge,
drop this iframe anywhere in your existing HTML:

```html
<iframe
  src="https://YOUR-NETLIFY-SITE.netlify.app"
  width="100%"
  height="800"
  style="border:none;"
  title="PE Pain Index"
></iframe>
```

Or copy the contents of index.html into your existing page and point the fetch URL at
your Netlify function:
  `https://YOUR-NETLIFY-SITE.netlify.app/.netlify/functions/pe-index`
