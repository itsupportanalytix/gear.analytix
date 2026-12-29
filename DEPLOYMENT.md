# GitHub Pages deployment

This project uses a manual `gh-pages` branch deployment. GitHub Actions is not required.

## One-time GitHub setup

1. Open the repository on GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Select the **gh-pages** branch and the **/(root)** folder.
5. Save.

## Supabase production environment

Create `.env` in the project root before building:

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-key>
```

Vite embeds these values into the build. Rebuild and redeploy after changing them.

## Deploy from any source branch

```powershell
npm run build
npm run deploy
```

The deploy command publishes the existing `dist` folder to the `gh-pages` branch. It does not depend on the branch currently checked out.

The public URL is:

```text
https://itsupportanalytix.github.io/gear.analytix/
```

If the repository is renamed or a custom domain is used, update `base` in `vite.config.ts` and the redirect path in `public/404.html`.
