**Likely cause:** GitHub Actions is not allowed to create pull requests
in this repository.

**Fix:** go to **Settings > Actions > General > Workflow permissions**,
enable **"Allow GitHub Actions to create and approve pull requests"**,
save, then re-run this workflow (Actions tab > this workflow > Re-run
jobs), or just push again to `sandbox`.

Alternatively, add a repo secret named `PROMOTION_PR_TOKEN` containing a
personal access token with "Pull requests: Read and write" permission -
this workflow will automatically use it instead of the default token.

