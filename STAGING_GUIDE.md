# Staging URL on Netlify: setup and daily workflow

**Goal:** check every small change on a free staging URL, and publish the main site only when a batch of changes is ready.

| | Production (main site) | Staging (branch deploy) |
|---|---|---|
| URL | https://www.spectrumsafetyglass.com (also https://spectrum-website-1nhz.netlify.app) | https://staging--spectrum-website-1nhz.netlify.app |
| Git branch | `main` | `staging` |
| Cost per deploy | **15 credits** for each successful deploy | **0 credits** |

Failed deploys and rollbacks to an earlier production deploy cost nothing. Visitor traffic and bandwidth still count toward usage on every URL, staging included. For a small static site like this one that amount is tiny.

> Pricing checked 14 Dec 2026 ([how credits work](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/how-credits-work/), [pricing](https://www.netlify.com/pricing/)). For example, the Free plan's 300 credits a month cover at most 20 production deploys.

---

## One-time setup (about 5 minutes)

### 1. Create the `staging` branch and push it

```bash
git checkout main
git pull
git checkout -b staging
git push -u origin staging
```

### 2. Turn on branch deploys for `staging` in Netlify

1. In the Netlify dashboard, open **Manage → Versions and previews → Previews**. Older dashboards call it **Branches and deploy contexts**.
2. Leave **Production branch** as `main`.
3. In the **Branch previews** dropdown, which defaults to "No other branches", choose the option for specific branches. Type `staging`, then select **Save**.
   - Don't choose "All branches": then every experimental branch would get a deploy.
4. Leave **Pull request previews** on. They are free too.
5. **Netlify Drawer → Branch deploys** is optional. It only adds a comment toolbar to the staging page.
6. **Who can see versions and previews** defaults to "previews are private". Visitors to the staging address may need to log in to Netlify first. Change this setting if the client needs to open it.
7. To lock auto publishing (see the rules below), look in the **Publishing** tab on the same page.

Only a team Owner or Developer can change this setting. Netlify doesn't create branch deploys until someone turns them on.

### 3. Trigger the first staging deploy

```bash
git commit --allow-empty -m "chore: first staging deploy"
git push
```

Watch it under **Deploys** in Netlify. When it finishes, open https://staging--spectrum-website-1nhz.netlify.app.

`netlify.toml` needs no changes, because branch deploys use the same build command (`npm run build`) and publish folder (`dist`).

---

## Daily workflow

```
feature work ──► staging ──(check on staging URL)──► main ──► live site
   free             free                              15 credits, once per batch
```

### Make and check changes (free, as often as you like)

```bash
git checkout staging
# ...edit...
git add -A
git commit -m "fix: ..."
git push            # rebuilds the staging URL in ~1–2 min, 0 credits
```

For very small tweaks, check locally first. It costs nothing and takes seconds:
```bash
npm run build && npm run preview   # http://localhost:4173, use trailing slashes, e.g. /glass/
```

### Release to the live site (one paid deploy per batch)

When staging looks right:

```bash
git checkout main
git pull
git merge staging
git push            # ONE production deploy = 15 credits
git checkout staging
```

You can also open a pull request on GitHub from `staging` into `main`, check its free Deploy Preview, and then merge it.

### Keep staging up to date with main

Some changes land on `main` without going through staging, such as content edits from the CMS (see below). Bring them back into staging before you continue working:

```bash
git checkout staging
git pull
git merge main
git push
```

---

## Rules to avoid spending credits by accident

1. **Never commit straight to `main`** for day-to-day work. Every push to `main` is a paid deploy.
2. **To push to `main` without deploying** (for example a README fix), put `[skip netlify]` (or `[skip ci]`) in the **latest** commit message of the push:
   ```bash
   git commit -m "docs: update notes [skip netlify]"
   ```
   The next push to `main` without that tag deploys everything, including the skipped commits. For pull requests, the tag goes in the **PR title**, not the commit message. ([deploy skipping](https://docs.netlify.com/site-deploys/manage-deploys/))
3. **Batch your releases.** Merge to `main` once you have several fixes, not after each one.
4. **Optional safety net:** on GitHub, go to **Settings → Branches → Add branch protection rule** for `main` and require a pull request. Then nobody can push to `main` by mistake.
5. **Recommended safety net: lock auto publishing.** In Netlify, go to **Deploys** and select **Lock to stop auto publishing**.
   - **What happens:** pushes to `main` still build, but each build waits unpublished. You make it live by opening that deploy and selecting **Publish deploy**. That click is what costs the 15 credits.
   - **Evidence:** our other Netlify project works this way. Netlify's docs confirm the locking behaviour, but I found the "only published deploys cost credits" rule only in secondary sources. After your first locked push, check **Usage & billing** to confirm it charged nothing.
   - **Trade-off:** CMS edits from `/admin` then also wait for someone to select **Publish deploy**.
6. **Watch the balance.** Netlify pauses production publishing when credits run low. Our other project hit this at about 30 credits left. Check **Usage & billing** before a release near the end of the month.

---

## Alternative: CLI alias deploy (no git branch)

Our other project uses `netlify deploy --alias staging` from the Netlify CLI instead of a branch. It is also free, and it uploads your local files, so it can include changes you haven't committed. It is a quick extra for checking uncommitted work, but **not a replacement** for the `staging` branch here.

```bash
npm i -g netlify-cli
netlify login
netlify link              # once per PC; pick "spectrum-website-1nhz"
npm run build
netlify deploy --dir dist --alias preview    # → https://preview--spectrum-website-1nhz.netlify.app
```

- **Use `--alias preview`, not `staging`.** Netlify's CLI docs warn against giving an alias the same name as a deployed branch. The `staging` branch already owns `staging--`.
- **Run `npm run build` first.** `--dir dist` uploads whatever is in `dist/` at that moment.
- **Never add `--prod`.** It publishes to the live site and costs credits.

## Things to know

- **CMS edits (Decap at `/admin`) go to `main`.** `public/admin/config.yml` sets `branch: main`, so every **Publish** in the CMS is a production deploy and costs 15 credits.
  - **Options:**
    - Ask staff to batch their edits.
    - Point the CMS at `staging` instead, then merge into `main` when you release. That costs fewer credits, but content edits wait for a release.
- **Search engines:** Netlify adds a `noindex` header to old branch deploys, but **not to the newest deploy of each branch**, so the staging URL itself could be indexed. Our pages carry a canonical link to the production domain (`siteUrl` in `content/settings.json`), so search engines should credit the main site rather than staging. Don't share the staging link publicly.
- **Forms:** the Netlify forms also work on the staging URL, and test entries may appear next to real ones in the Netlify Forms list. Test on staging with an obviously fake name, then delete those entries.
- **Custom domain:** `www.spectrumsafetyglass.com` has been connected since 17 Dec 2026. Staging keeps its `netlify.app` address. A friendlier one, `staging.spectrumsafetyglass.com` (**Domain management → Branch subdomains → New subdomain**), needs the domain to use Netlify DNS, and ours uses Namecheap's. Switching would mean recreating every DNS record in Netlify, email included. ([branch subdomains](https://docs.netlify.com/manage/domains/manage-domains/manage-domains-for-branch-deploys/))

## Quick reference

| I want to... | Do this | Credits |
|---|---|---|
| Check a change | push to `staging` | 0 |
| Check locally | `npm run build && npm run preview` | 0 |
| Review before release | open a pull request from `staging` into `main` | 0 |
| Publish to the live site | merge `staging` into `main` and push | 15 |
| Push to main without publishing | add `[skip netlify]` to the latest commit message | 0 |
| Check uncommitted work | `npm run build`, then `netlify deploy --dir dist --alias preview` | 0 |
| Release when auto publishing is locked | push to `main`, then Netlify → Deploys → **Publish deploy** | 15 |
| Undo a bad release | Netlify → Deploys → pick the earlier deploy → **Publish deploy** | 0 |

Sources: [Netlify branch deploys](https://docs.netlify.com/deploy/deploy-types/branch-deploys/), [How credits work](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/how-credits-work/), [Credit-based plans](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/), [Manage deploys / skipping](https://docs.netlify.com/site-deploys/manage-deploys/), [Branch subdomains](https://docs.netlify.com/manage/domains/manage-domains/manage-domains-for-branch-deploys/)
