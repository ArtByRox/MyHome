# CasaMea plan reader

A small Cloudflare Worker that reads a floor-plan image with a free Workers AI vision model and sends back
the walls, doors, windows, rooms and the scale. The app's **🤖 Read plan with AI** button calls it.

There is no API key to hide: the model is attached to the Worker through the `AI` binding.
The free Workers AI allowance is 10,000 neurons a day; `DAILY_LIMIT` keeps you well inside it.

## Set it up in the Cloudflare dashboard (no installs)

1. Create a free account at https://dash.cloudflare.com (no card needed).
2. **Workers & Pages → Create → Worker**, name it `casamea-plan-reader`, then **Deploy**.
3. **Edit code**: replace everything with the contents of `plan-reader.js`, then **Deploy**.
4. **Settings → Bindings → Add → Workers AI**, variable name `AI`.
5. **Settings → Variables and secrets**, add:
   - `ALLOWED_ORIGINS` = `https://artbyrox.github.io`
   - `DAILY_LIMIT` = `25`
   - `MODEL` = `@cf/meta/llama-4-scout-17b-16e-instruct`
6. Copy the Worker's address (`https://casamea-plan-reader.<your-name>.workers.dev`).
   In the app press **🤖 Read plan with AI** and paste it, or put it in `AI_ENDPOINT` at the top of the
   AI section in `app.js` so every visitor uses it.

Optional: for an exact daily limit, create a KV namespace (**Storage & Databases → KV**) and bind it as `USAGE`.

## Or from a terminal

```
cd worker
npx wrangler login
npx wrangler deploy
```

## Trying another model

Change `MODEL` to any Workers AI model with vision, for example `@cf/qwen/qwen3.8-27b`
(more accurate on drawings, but each plan uses more of the free allowance).
