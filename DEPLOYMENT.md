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
     - **Proxy status**: DNS only (gray cloud) - **Important**: Disable proxy for GitHub Pages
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
   - **Proxy status**: DNS only (gray cloud)
   
   **For IPv6 Support (optional but recommended):**
   - Add **AAAA** records pointing to GitHub's IPv6 IPs:
     - `2606:50c0:8000::153`
     - `2606:50c0:8001::153`
     - `2606:50c0:8002::153`
     - `2606:50c0:8003::153`
   - **Proxy status**: DNS only (gray cloud)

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
- **Always use "DNS only" (gray cloud)** for GitHub Pages - proxying through Cloudflare can cause issues
- Cloudflare's CNAME flattening allows apex domains to use CNAME records
- If you want to use Cloudflare's CDN/proxy features, consider using a subdomain instead

### Cloudflare Access and VIP pages

- Cloudflare Access (Zero Trust) only gates requests that go **through Cloudflare's proxy** (orange cloud). With the recommended "DNS only" setup above, requests go straight to GitHub Pages (`server: GitHub.com`), so **no Access policy applies to any path**.
- The "VIP + Beta" page (`/v2me`) is therefore labeled in the UI but publicly reachable, and Home and About say so. Its template is also in this public repo (`data/v2me.json`). Private source backups from `npm run projects:sources` stay in the git-ignored `archive/` folder and are never deployed.
- To truly restrict them you'd need to proxy the domain (or a subdomain) through Cloudflare with an Access application for those paths, and keep their data out of the public repo. That's a separate decision from the static site code.
- If you have Access applications for `/hub`, `/links`, or `/certifications`, you can delete them: those pages are intentionally open.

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

GitHub Pages sites are public. Nothing secret goes in this repo or its build; the "VIP + Beta" pages are a label, not access control (above). Reporting and the outside services the site uses: [SECURITY.md](./SECURITY.md).

For more information, see [GitHub's HTTPS documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https).
