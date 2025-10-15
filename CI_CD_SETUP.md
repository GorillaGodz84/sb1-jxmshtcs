# CI/CD Pipeline Setup Guide

## Overview

This project uses GitHub Actions for Continuous Integration and Continuous Deployment (CI/CD). The pipeline automatically tests, builds, and deploys the application.

---

## Pipeline Architecture

### 3 Workflows

1. **CI Pipeline** (`ci.yml`) - Runs on all pushes and PRs
2. **CD Pipeline** (`cd.yml`) - Deploys to staging and production
3. **PR Checks** (`pr-checks.yml`) - Additional PR validation

---

## CI Pipeline (ci.yml)

### Triggers
- Push to `main` or `develop` branches
- Pull requests to `main` or `develop` branches

### Jobs

#### 1. Lint Code
- Runs ESLint on all source files
- Fails the build if linting errors found
- Uses: `npm run lint`

#### 2. Type Check
- Runs TypeScript compiler in check mode
- Validates all type definitions
- Uses: `npm run typecheck`

#### 3. Build Application
- Builds production bundle
- Checks bundle sizes
- Uploads build artifacts
- Uses: `npm run build`

#### 4. Security Scan
- Runs `npm audit` for vulnerabilities
- Checks for outdated dependencies
- Continues on moderate issues

#### 5. Validate Configuration
- Validates `package.json` syntax
- Checks for required files
- Ensures project structure integrity

#### 6. Build Summary
- Aggregates all job results
- Reports overall pipeline status

---

## CD Pipeline (cd.yml)

### Triggers
- Push to `main` branch
- Manual workflow dispatch

### Jobs

#### 1. Deploy to Staging
**When:** Every push to main
**Steps:**
- Checkout code
- Install dependencies
- Build with environment variables
- Deploy to Netlify staging
- Generate deployment summary

**Environment Variables Required:**
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_PAYPAL_CLIENT_ID`
- `VITE_GEMINI_API_KEY`
- `NETLIFY_AUTH_TOKEN`
- `NETLIFY_SITE_ID`

#### 2. Deploy to Production
**When:** After successful staging deployment
**Requires:** Manual approval (environment protection)
**Steps:**
- Checkout code
- Install dependencies
- Build production bundle
- Run production checks
- Deploy to Netlify production
- Create deployment record
- Notify on failure

---

## PR Checks Pipeline (pr-checks.yml)

### Triggers
- Pull request opened, synchronized, or reopened

### Jobs

#### 1. PR Validation
- Runs lint, typecheck, and build
- Checks for console.log statements
- Analyzes bundle size impact
- Comments PR with build summary

#### 2. Code Quality Check
- Searches for TODO/FIXME comments
- Identifies large files
- Validates imports

#### 3. Dependency Check
- Scans for vulnerable dependencies
- Checks for duplicate dependencies

---

## Setup Instructions

### 1. GitHub Secrets

Add these secrets to your GitHub repository:

**Settings → Secrets and variables → Actions → New repository secret**

```bash
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_PAYPAL_CLIENT_ID=your_paypal_client_id
VITE_GEMINI_API_KEY=your_gemini_api_key
NETLIFY_AUTH_TOKEN=your_netlify_token
NETLIFY_SITE_ID=your_netlify_site_id
```

### 2. Netlify Setup

#### Get Netlify Auth Token:
1. Log in to Netlify
2. Go to User Settings → Applications
3. Create a new personal access token
4. Copy and add to GitHub secrets

#### Get Netlify Site ID:
1. Go to your site in Netlify
2. Settings → General → Site details
3. Copy the API ID (Site ID)
4. Add to GitHub secrets

### 3. GitHub Environment Protection

Enable manual approval for production:

1. Go to repository Settings
2. Navigate to Environments
3. Create "production" environment
4. Enable "Required reviewers"
5. Add reviewers who can approve production deployments

### 4. Branch Protection Rules

Set up branch protection for `main`:

1. Settings → Branches → Add rule
2. Branch name pattern: `main`
3. Enable:
   - ✅ Require a pull request before merging
   - ✅ Require status checks to pass
   - ✅ Require branches to be up to date
   - ✅ Required status checks:
     - Lint Code
     - Type Check
     - Build Application

---

## Workflow Execution

### Pull Request Flow

```
Developer creates PR
    ↓
CI Pipeline runs
    ├── Lint Code
    ├── Type Check
    ├── Build Application
    ├── Security Scan
    └── Validate Configuration
    ↓
PR Checks run
    ├── PR Validation
    ├── Code Quality Check
    └── Dependency Check
    ↓
All checks pass → PR can be merged
```

### Deployment Flow

```
Merge to main
    ↓
CI Pipeline runs (validation)
    ↓
CD Pipeline triggers
    ↓
Deploy to Staging (automatic)
    ↓
Manual approval required
    ↓
Deploy to Production
    ↓
Create deployment record
```

---

## Pipeline Commands

### Run Locally

Test pipeline steps locally before pushing:

```bash
# Lint
npm run lint

# Type check
npm run typecheck

# Build
npm run build

# Full CI simulation
npm run lint && npm run typecheck && npm run build
```

---

## Monitoring & Debugging

### Check Pipeline Status

1. Go to repository → Actions tab
2. View workflow runs
3. Click on specific run for details
4. Expand jobs to see logs

### Common Issues

#### Build Failures

**Linting Errors:**
```bash
# Run locally to see errors
npm run lint

# Auto-fix (use with caution)
npm run lint -- --fix
```

**Type Errors:**
```bash
# Run type check
npm run typecheck

# View detailed errors
npx tsc --noEmit
```

**Build Errors:**
```bash
# Clean and rebuild
rm -rf dist node_modules
npm install
npm run build
```

#### Deployment Failures

**Missing Environment Variables:**
- Check GitHub Secrets are set correctly
- Verify variable names match exactly
- Ensure no trailing spaces in values

**Netlify Issues:**
- Verify auth token is valid
- Check site ID is correct
- Ensure Netlify account has permissions

---

## Advanced Configuration

### Custom Deployment Targets

To add additional deployment targets:

1. Duplicate `deploy-production` job in `cd.yml`
2. Rename job and environment
3. Update deployment URL
4. Configure new secrets if needed

### Additional Checks

Add custom checks by creating new jobs:

```yaml
custom-check:
  name: Custom Check
  runs-on: ubuntu-latest
  steps:
    - uses: actions/checkout@v4
    - name: Run custom script
      run: ./scripts/custom-check.sh
```

### Notification Integration

Add Slack/Discord notifications:

```yaml
- name: Notify Slack
  uses: 8398a7/action-slack@v3
  with:
    status: ${{ job.status }}
    webhook_url: ${{ secrets.SLACK_WEBHOOK }}
  if: always()
```

---

## Performance Optimization

### Cache Dependencies

The pipeline uses npm cache:

```yaml
- name: Setup Node.js
  uses: actions/setup-node@v4
  with:
    node-version: '20'
    cache: 'npm'  # Caches node_modules
```

### Parallel Jobs

Jobs run in parallel when possible:
- Lint, Type Check, and Security Scan run simultaneously
- Reduces overall pipeline time

### Artifact Retention

Build artifacts are kept for 7 days:

```yaml
- uses: actions/upload-artifact@v4
  with:
    retention-days: 7
```

---

## Security Best Practices

1. **Never commit secrets** - Use GitHub Secrets
2. **Use specific action versions** - `@v4` not `@latest`
3. **Enable branch protection** - Prevent direct pushes to main
4. **Require manual approval** - For production deployments
5. **Audit dependencies** - Regular security scans
6. **Limit permissions** - Use least privilege principle

---

## Rollback Strategy

### Manual Rollback

1. Go to Netlify dashboard
2. Navigate to Deploys
3. Find previous successful deploy
4. Click "Publish deploy"

### Git Rollback

```bash
# Revert last commit
git revert HEAD
git push origin main

# Pipeline will redeploy previous version
```

---

## Maintenance

### Regular Tasks

**Weekly:**
- Review failed workflow runs
- Update outdated dependencies
- Check bundle size trends

**Monthly:**
- Audit GitHub Actions usage
- Review and update secrets
- Optimize workflow performance

**Quarterly:**
- Update action versions
- Review branch protection rules
- Assess deployment strategy

---

## Metrics & Reporting

### Key Metrics

Monitor these metrics in GitHub Actions:

1. **Build Time** - Should be < 5 minutes
2. **Success Rate** - Target > 95%
3. **Deployment Frequency** - Track deployments/week
4. **Time to Production** - Merge to deploy time

### Access Workflow Insights

1. Repository → Insights → Actions
2. View workflow runs over time
3. Analyze success/failure rates
4. Monitor duration trends

---

## Troubleshooting Guide

### Pipeline Not Triggering

**Check:**
- Workflow file syntax
- Branch name matches trigger
- GitHub Actions enabled for repo

### Build Passes Locally But Fails in CI

**Common causes:**
- Environment variables missing
- Node version mismatch
- Cache issues

**Solutions:**
```bash
# Match CI Node version
nvm use 20

# Clear cache
rm -rf node_modules package-lock.json
npm install

# Rebuild
npm run build
```

### Deployment Succeeds But Site Broken

**Check:**
- Environment variables in Netlify
- Build output directory correct
- Redirects/rewrites configured

---

## Support

### Documentation
- [GitHub Actions Docs](https://docs.github.com/en/actions)
- [Netlify Deploy Docs](https://docs.netlify.com/)
- [Node.js CI Best Practices](https://nodejs.org/en/docs/guides/)

### Internal Resources
- `DEPLOYMENT_GUIDE.md` - Deployment procedures
- `SECURITY_FIXES_REPORT.md` - Security configurations
- `.github/workflows/` - Workflow definitions

---

## Conclusion

This CI/CD pipeline provides:

✅ Automated testing on every commit
✅ Code quality enforcement
✅ Secure secrets management
✅ Automated deployments
✅ Manual production approval
✅ Rollback capabilities
✅ Performance monitoring

**Status:** Production Ready
**Last Updated:** 2025-10-12
