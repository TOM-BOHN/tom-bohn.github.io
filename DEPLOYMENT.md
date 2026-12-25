# Deployment Guide

This site is configured to deploy automatically to GitHub Pages using GitHub Actions.

## Automatic Deployment

PRs merge into **`sandbox`**; a human-reviewed **sandbox → main** promotion PR carries them to **`main`** (the flow and its failure handling: `.cursor/rules/sandbox-to-main-promotion.mdc`). Do not push application changes directly to `main`.

A push to `main` runs `.github/workflows/deploy.yml`: the shared setup action (`.github/actions/setup`: Node from `.nvmrc`, `npm ci`), `npm run build`, then the GitHub Pages deploy. The site is available at [thomaslbohn.com](https://thomaslbohn.com) (and the `tom-bohn.github.io` GitHub Pages URL).

| Workflow | Runs on | Does |
|----------|---------|------|
| `.github/workflows/ci.yml` | Every PR to `sandbox` | Build, lint, tests, `docs:check`; in a second job, `site:check` in a browser (the required checks: [CONTRIBUTING.md](./CONTRIBUTING.md#required-checks)) |
| `.github/workflows/project-pages.yml` | PRs touching project pages | `npm run projects:check` |
| `.github/workflows/promote-sandbox-to-main.yml` | Pushes to `sandbox` | Builds, tests and lints `sandbox` again, then opens or updates the **sandbox → main** PR; opens a tracking issue when that fails (templates in `scripts/ci/`) |
| `.github/workflows/link-check.yml` | Mondays, or by hand | `npm run links:check`; keeps one tracking issue for links that fail twice or are due to be opened by hand |
| `.github/workflows/live-check.yml` | Daily, or by hand | `npm run live:check`: the site is up, its certificates are good, V2ME is locked; keeps one tracking issue ([below](#daily-live-check)) |
| `.github/workflows/deploy.yml` | Pushes to `main` | Build and deploy to GitHub Pages |

## Manual Deployment

If you need to deploy manually:

```bash
# Build the site (Node 24+)
npm run build

# The static files will be in the out/ directory.
# Pages is set to deploy from GitHub Actions, so the normal path is still
# sandbox → main promotion; use out/ for local preview (e.g. python3 -m http.server --directory out).
```

## Custom Domain Setup

### For Cloudflare Users (thomaslbohn.com)

1. `public/CNAME` holds the domain (`thomaslbohn.com`) and is copied into every build. To serve from `www` instead, put `www.thomaslbohn.com` there.

2. Configure DNS records in Cloudflare:
   
   **For Apex Domain (thomaslbohn.com):**
   - Go to Cloudflare Dashboard > DNS > Records
   - Add a **CNAME** record (Cloudflare supports CNAME flattening for apex domains):
     - **Name**: `@` or `thomaslbohn.com`
     - **Target**: `tom-bohn.github.io`
     - **Proxy status**: Proxied (orange cloud): the VIP sign-in depends on it (below)
     - **TTL**: Auto
   
   **For www Subdomain (www.thomaslbohn.com):**
   - Add a **CNAME** record:
     - **Name**: `www`
     - **Target**: `tom-bohn.github.io`
     - **Proxy status**: DNS only (gray cloud)
     - **TTL**: Auto
   
   **Alternative for Apex Domain (if CNAME doesn't work):**
   - Add **A** records pointing to GitHub's IPv4 IPs:
     - `185.199.108.153`
     - `185.199.109.153`
     - `185.199.110.153`
     - `185.199.111.153`
   - **Proxy status**: Proxied (orange cloud). These four are what the live site uses.
   
   **For IPv6 Support (optional but recommended):**
   - Add **AAAA** records pointing to GitHub's IPv6 IPs:
     - `2606:50c0:8000::153`
     - `2606:50c0:8001::153`
     - `2606:50c0:8002::153`
     - `2606:50c0:8003::153`
   - **Proxy status**: Proxied (orange cloud)

3. Enable custom domain in GitHub repository settings:
   - Go to Settings > Pages (under "Code and automation" section)
   - Under "Custom domain", enter `thomaslbohn.com` (or `www.thomaslbohn.com`)
   - Click "Save"
   - GitHub will automatically create/update the CNAME file
   - GitHub will begin automatic DNS check to verify configuration
   - A check mark will appear beside your domain when certificate provisioning is complete

4. Wait for DNS propagation and certificate provisioning:
   - Cloudflare typically propagates quickly (5-15 minutes)
   - GitHub's TLS certificate provisioning may take several minutes to hours
   - Check status in GitHub Settings > Pages (look for check mark next to domain)
   - Once certificate is ready, you can enable "Enforce HTTPS"
   - If certificate doesn't provision, see troubleshooting in HTTPS Configuration section

### Important Cloudflare Notes:
- The apex records are **Proxied** (orange cloud), so the whole site goes through Cloudflare. That is what makes the VIP sign-in work: on "DNS only", visitors go straight to GitHub Pages and every page is public.
- **SSL/TLS mode is Full, not Full (strict).** GitHub may be unable to renew its certificate for a proxied domain. Full keeps working with an expired one; strict would take the site down. If GitHub needs to issue a new certificate, set the records to "DNS only" until it has, then back: VIP pages are public in between.
- **Email Address Obfuscation is off**: it rewrites the site's `mailto:` links.
- Browsers keep images, scripts and styles for up to 4 hours (Browser Cache TTL), so an image replaced under the same name can look old for that long.
- Cloudflare's bot protection shows scripts a "Just a moment..." page (HTTP 403), so a plain `curl` or Node request can fail while the site is fine.
- Cloudflare's CNAME flattening allows apex domains to use CNAME records.

### Cloudflare Access and VIP pages

The VIP + Beta pages (the `vip` section of `lib/nav.ts`, today only `/v2me`) are **locked**. Cloudflare Access asks for a sign-in (Google, GitHub or an emailed one-time code) and lets in only the emails on its list. On since December 25, 2026.

- **The list** is the "Allow Admin" policy of the "VIP" application, in Cloudflare Zero Trust → Access → Applications. Someone who asks to join gets in once their email is added there.
- **A new VIP page** needs its path added to that application as well as to `lib/nav.ts`; the padlock alone locks nothing. A page that leaves the program has to be removed from both.
- **Check the lock** after any DNS or Access change. It should print `302` (to the sign-in); `200` means the page is public (`npm run live:check` looks at this and more):

  ```bash
  curl -s -o /dev/null -A live-check/1.0 -w '%{http_code}\n' https://thomaslbohn.com/v2me/
  ```

- **What it doesn't protect:** the page's code and blank template (`data/v2me.json`) are in this public repo, and its scripts under `/_next/` are public. Never rely on the lock for a secret. Visitors' plans stay in their own browser.
- Private source backups from `npm run projects:sources` stay in the git-ignored `archive/` folder and are never deployed.

### Daily live check

`npm run live:check` runs every morning on GitHub (`.github/workflows/live-check.yml`). A problem that shows twice, five minutes apart, opens the issue "Live check: the site needs a look", which GitHub emails to the owner. It closes itself once all is well.

| It says | Do this |
|---------|---------|
| A page gives no answer or an HTTP error | Look at [GitHub's status](https://www.githubstatus.com/) and [Cloudflare's](https://www.cloudflarestatus.com/), then the last deploy. If only Cloudflare is failing, set the apex records to "DNS only"; V2ME is public until they're back. |
| V2ME is open to anyone | The apex records must be **Proxied** and the "VIP" application must cover `/v2me` (above). |
| Cloudflare's bot protection stopped this check | The site is probably fine: open it yourself. If it keeps happening, look at Security > Bots in Cloudflare. |
| GitHub's certificate expires soon or has expired | The site still works, because Cloudflare's mode is Full. Set the apex records to "DNS only", wait for the new certificate in Settings > Pages, then set them back to **Proxied**. |
| Cloudflare's certificate expires soon | Cloudflare renews it: look under SSL/TLS > Edge Certificates. |

It is a daily look, not live monitoring: an outage between checks can go unseen. GitHub also pauses scheduled workflows after 60 days without activity in the repo, and emails first.

## HTTPS Configuration

### Automatic HTTPS

- All GitHub Pages sites, including sites with custom domains, support HTTPS
- Sites created after June 15, 2016 using `github.io` domains are served over HTTPS automatically
- HTTPS adds encryption to prevent snooping and tampering with traffic to your site

### Enforcing HTTPS

To enforce HTTPS (redirect all HTTP requests to HTTPS):

1. Go to your repository Settings
2. Navigate to **Pages** (under "Code and automation" section)
3. Under "GitHub Pages," check **Enforce HTTPS**

**Note:** This option may not be available immediately after setting up a custom domain. Wait for the SSL certificate to be provisioned (see troubleshooting below).

### Troubleshooting Certificate Provisioning

If you see a "Certificate not yet created" error:

1. **Wait for DNS propagation**: After setting/changing your custom domain, GitHub automatically checks DNS configuration
2. **Verify DNS settings**: Ensure your DNS records match GitHub's requirements (see Custom Domain Setup above)
3. **Restart provisioning**: If the process hasn't completed after several minutes:
   - Click **Remove** next to your custom domain
   - Retype the domain name and click **Save** again
   - This will cancel and restart the certificate provisioning process

### Mixed Content

Every asset is served from the site itself over HTTPS, and the Content Security Policy only allows HTTPS outside hosts ([SECURITY.md](./SECURITY.md)), so there is no mixed content to fix. Keep new references on `https://`.

### DNS Configuration for HTTPS

To ensure HTTPS certificates generate correctly:

- **Apex domain** (`example.com`): Use A records pointing to GitHub IPs OR ALIAS/ANAME to `username.github.io`
- **Subdomain** (`www.example.com`): Use CNAME pointing to `username.github.io`
- **Avoid**: Extra A, AAAA, ALIAS, ANAME, or CNAME records that may conflict with GitHub Pages requirements

**Domain Length Limitation**: The entire domain name must be less than 64 characters for certificate creation (per RFC3280).

## GitHub Pages Settings

1. Go to your repository Settings
2. Navigate to **Pages** (under "Code and automation" section)
3. Source should be set to "GitHub Actions" (automatic deployment)
4. Custom domain can be configured here
5. **Enforce HTTPS** can be enabled here (after certificate is provisioned)

## Security Notes

This repo and its GitHub Pages build are public. Nothing secret goes in this repo or its build; the sign-in on "VIP + Beta" pages limits who opens the page, not who can read its code (above). Reporting and the outside services the site uses: [SECURITY.md](./SECURITY.md).

For more information, see [GitHub's HTTPS documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https).
