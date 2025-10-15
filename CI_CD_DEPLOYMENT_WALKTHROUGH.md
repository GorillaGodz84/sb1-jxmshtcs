# CI/CD Pipeline Deployment Walkthrough

## Complete Step-by-Step Guide

This guide walks you through setting up and deploying your CI/CD pipeline from start to finish.

---

## Step 1: Configure GitHub Secrets

GitHub Secrets store sensitive information like API keys securely.

### 1.1 Navigate to Repository Settings

1. Go to your GitHub repository
2. Click **Settings** (top navigation bar)
3. In the left sidebar, scroll down to **Security** section
4. Click **Secrets and variables**
5. Click **Actions**

### 1.2 Add Each Secret

Click **New repository secret** button and add these one by one:

#### Secret 1: VITE_SUPABASE_URL
```
Name: VITE_SUPABASE_URL
Value: https://your-project-id.supabase.co
```
**Where to find:**
- Go to your Supabase dashboard
- Select your project
- Click Settings → API
- Copy the "Project URL"

#### Secret 2: VITE_SUPABASE_ANON_KEY
```
Name: VITE_SUPABASE_ANON_KEY
Value: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```
**Where to find:**
- Same location: Supabase → Settings → API
- Copy the "anon public" key
- This is safe to expose on the client

#### Secret 3: VITE_PAYPAL_CLIENT_ID
```
Name: VITE_PAYPAL_CLIENT_ID
Value: AZ-abcd1234...
```
**Where to find:**
- Log in to PayPal Developer Dashboard
- Go to Apps & Credentials
- Select your app (or create one)
- Copy the "Client ID" under "Live" or "Sandbox"

#### Secret 4: VITE_GEMINI_API_KEY
```
Name: VITE_GEMINI_API_KEY
Value: AIzaSy...
```
**Where to find:**
- Go to Google AI Studio (ai.google.dev)
- Click "Get API Key"
- Create or select a project
- Copy your API key

#### Secret 5: NETLIFY_AUTH_TOKEN
```
Name: NETLIFY_AUTH_TOKEN
Value: nfp_abc123...
```
**How to create:**
1. Log in to Netlify (netlify.com)
2. Click your avatar (top right)
3. Click **User settings**
4. Scroll to **Applications**
5. Click **New access token**
6. Give it a name (e.g., "GitHub Actions Deploy")
7. Click **Generate token**
8. **COPY IMMEDIATELY** (shown only once)
9. Paste into GitHub secret

#### Secret 6: NETLIFY_SITE_ID
```
Name: NETLIFY_SITE_ID
Value: abc123-def456-789...
```
**Where to find:**
1. Go to Netlify dashboard
2. Select your site (or create new site)
3. Go to **Site settings**
4. Under **Site details** section
5. Copy the **API ID** (this is your Site ID)

**If you don't have a Netlify site yet:**
1. In Netlify dashboard, click **Add new site**
2. Click **Import an existing project**
3. Connect to GitHub
4. Select your repository
5. Configure build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
6. Click **Deploy site**
7. After creation, get the Site ID from settings

### 1.3 Verify All Secrets

After adding all 6 secrets, you should see:
```
VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY
VITE_PAYPAL_CLIENT_ID
VITE_GEMINI_API_KEY
NETLIFY_AUTH_TOKEN
NETLIFY_SITE_ID
```

**Important Notes:**
- Never commit these values to your repository
- Secrets are encrypted by GitHub
- Only workflow runs can access them
- You can update them anytime

---

## Step 2: Enable Branch Protection

Prevent direct pushes to main and require PR reviews.

### 2.1 Navigate to Branch Protection Rules

1. Go to your repository
2. Click **Settings**
3. In left sidebar, click **Branches** (under "Code and automation")
4. Click **Add branch protection rule**

### 2.2 Configure Protection Rule

#### Branch Name Pattern
```
main
```
(Type exactly: main)

#### Enable These Settings:

##### ✅ Require a pull request before merging
- Click checkbox to enable
- Set "Required approvals" to **1** (or more if you have a team)
- ✅ Check "Dismiss stale pull request approvals when new commits are pushed"
- ✅ Check "Require review from Code Owners" (optional)

##### ✅ Require status checks to pass before merging
- Click checkbox to enable
- ✅ Check "Require branches to be up to date before merging"
- In the search box, type and select:
  - `Lint Code`
  - `Type Check`
  - `Build Application`

**Note:** These status checks will appear after the first workflow run

##### ✅ Require conversation resolution before merging
- Ensures all review comments are addressed

##### ✅ Require signed commits (Optional but recommended)
- Ensures commits are verified

##### ✅ Require linear history (Optional)
- Prevents merge commits, keeps history clean

##### ✅ Include administrators
- Even admins must follow these rules

### 2.3 Save Protection Rule

Click **Create** at the bottom

### 2.4 What This Does

- ❌ No direct pushes to main
- ✅ All changes via Pull Request
- ✅ Must pass CI checks
- ✅ Requires code review
- ✅ Conversations must be resolved

---

## Step 3: Create Production Environment

Set up manual approval for production deployments.

### 3.1 Navigate to Environments

1. Go to repository **Settings**
2. In left sidebar, click **Environments** (under "Code and automation")
3. Click **New environment**

### 3.2 Create Production Environment

#### Environment Name
```
production
```
(Type exactly: production - matches CD workflow)

Click **Configure environment**

### 3.3 Configure Environment Protection

#### ✅ Required reviewers
1. Check the "Required reviewers" checkbox
2. Click in the search box
3. Select reviewers (yourself or team members)
4. Add 1-2 reviewers minimum

**What this does:**
- Production deployments pause
- Tagged reviewers get notification
- Must manually approve before deploy continues

#### ✅ Wait timer (Optional)
- Set minutes to wait before allowing deployment
- Example: 10 minutes
- Gives time to verify staging

#### Environment secrets (Optional)
- Add production-specific secrets if needed
- These override repository secrets

### 3.4 Add Environment URL (Optional but recommended)

```
URL: https://your-app.netlify.app
```
- This URL shows in the environment UI
- Update with your actual Netlify URL after first deploy

### 3.5 Save Configuration

Click **Save protection rules**

### 3.6 What This Does

```
Code merged → Staging deploys automatically
                    ↓
            Deployment pauses
                    ↓
     Reviewers notified via email/GitHub
                    ↓
          Reviewer checks staging
                    ↓
     Reviewer clicks "Approve deployment"
                    ↓
         Production deployment proceeds
```

---

## Step 4: First Deployment

Trigger the pipeline for the first time.

### 4.1 Ensure Code Is Committed

Make sure all CI/CD files are committed:

```bash
git status

# Should show these files:
# .github/workflows/ci.yml
# .github/workflows/cd.yml
# .github/workflows/pr-checks.yml
# .github/workflows/README.md
# CI_CD_SETUP.md
```

### 4.2 Create Feature Branch

```bash
# Create and switch to new branch
git checkout -b setup/cicd-pipeline

# Or if already on main
git checkout -b feature/test-deployment
```

### 4.3 Commit CI/CD Files (if not already)

```bash
# Add all CI/CD files
git add .github/workflows/
git add CI_CD_SETUP.md

# Commit
git commit -m "feat: add CI/CD pipeline with GitHub Actions

- Add CI pipeline for linting, type checking, and building
- Add CD pipeline for automated deployments
- Add PR checks for code quality
- Configure Netlify deployment
- Add comprehensive documentation"

# Push to GitHub
git push origin setup/cicd-pipeline
```

### 4.4 Create Pull Request

#### On GitHub:
1. Go to your repository
2. You'll see a banner: "Compare & pull request" - click it
3. Or click **Pull requests** → **New pull request**

#### Fill in PR Details:
```
Title: Setup CI/CD Pipeline

Description:
This PR adds automated CI/CD pipeline with:
- ✅ Automated linting and type checking
- ✅ Production build verification
- ✅ Security scanning
- ✅ Automated deployment to Netlify
- ✅ Manual production approval process

Tests:
- CI pipeline will run automatically
- All checks must pass before merge
```

4. Click **Create pull request**

### 4.5 Watch First CI Run

After creating the PR, workflows start automatically:

1. Click the **Actions** tab
2. You'll see workflows running:
   - ⚙️ CI Pipeline (running)
   - ⚙️ PR Checks (running)

3. Click on the running workflow to see details
4. Watch each job execute in real-time

#### Expected Results:
```
CI Pipeline:
├── ✅ Lint Code (passed)
├── ✅ Type Check (passed)
├── ✅ Build Application (passed)
├── ✅ Security Scan (passed)
├── ✅ Validate Configuration (passed)
└── ✅ Build Summary (passed)

PR Checks:
├── ✅ PR Validation (passed)
├── ✅ Code Quality Check (passed)
└── ✅ Dependency Check (passed)
```

### 4.6 Handle Any Failures

#### If Lint Fails:
```bash
# Run locally to see errors
npm run lint

# Auto-fix most issues
npm run lint -- --fix

# Commit fixes
git add .
git commit -m "fix: resolve linting issues"
git push
```

#### If Type Check Fails:
```bash
# See type errors
npm run typecheck

# Fix errors in code
# Then commit
git add .
git commit -m "fix: resolve type errors"
git push
```

#### If Build Fails:
```bash
# Try building locally
npm run build

# Fix issues
# Commit fixes
git add .
git commit -m "fix: resolve build errors"
git push
```

### 4.7 Get PR Approved

1. Request review from team member
2. Or if you're admin, approve your own PR
3. Address any review comments
4. Resolve all conversations

### 4.8 Merge Pull Request

Once all checks pass:

1. Click **Merge pull request** button
2. Select merge type:
   - **Create a merge commit** (recommended)
   - Squash and merge
   - Rebase and merge
3. Click **Confirm merge**
4. Delete branch (optional but recommended)

---

## Step 5: Monitor First Deployment

Watch the deployment pipeline execute.

### 5.1 Navigate to Actions

1. After merging, go to **Actions** tab
2. You'll see a new workflow run: **CD Pipeline**
3. Click on it to view details

### 5.2 Watch Staging Deployment

#### Job: Deploy to Staging

You'll see it execute these steps:
```
1. ✅ Checkout code
2. ✅ Setup Node.js
3. ✅ Install dependencies
4. ✅ Build application
5. ⚙️ Deploy to Netlify (in progress)
6. ✅ Deploy to Netlify (completed)
7. ✅ Deployment Summary
```

**This happens automatically - no action needed**

#### Check Logs:
- Click on "Deploy to Netlify" step
- See deployment URL in logs
- Look for: `Website Draft URL: https://...`

### 5.3 Verify Staging Deployment

1. Find the staging URL in the logs
2. Open it in your browser
3. Test the application:
   - ✅ Page loads correctly
   - ✅ No console errors
   - ✅ Features work as expected
   - ✅ Links are working
   - ✅ Forms submit properly

### 5.4 Approve Production Deployment

#### The Job Pauses:

You'll see:
```
Deploy to Production
├── Waiting for approval...
└── Required reviewers: @your-username
```

#### In GitHub:
1. You'll receive email notification
2. Or check the Actions tab
3. You'll see yellow status: "Waiting for approval"
4. Click **Review deployments**
5. Check the box for "production"
6. Click **Approve and deploy**

#### Or From Actions Tab:
1. Go to Actions → CD Pipeline
2. Click the running workflow
3. You'll see: "Review pending deployments"
4. Click **Review pending deployments**
5. Select "production" environment
6. Add comment (optional): "Staging verified, deploying to prod"
7. Click **Approve and deploy**

### 5.5 Watch Production Deployment

After approval:
```
Deploy to Production
├── ✅ Checkout code
├── ✅ Setup Node.js
├── ✅ Install dependencies
├── ✅ Build application
├── ✅ Run production checks
├── ⚙️ Deploy to Production Netlify
└── ✅ Create deployment record
```

### 5.6 Verify Production Deployment

1. Find production URL in logs
2. Or go to your Netlify dashboard
3. Open production URL
4. Verify everything works
5. Check for any errors

### 5.7 Confirm Success

#### In GitHub Actions:
```
✅ Deploy to Staging (completed)
✅ Deploy to Production (completed)
```

#### In Netlify:
1. Go to your site dashboard
2. Click **Deploys**
3. You should see:
   - Latest deploy: Published
   - Status: ✅ Success
   - Time: Just now

### 5.8 Update Environment URL

1. Go to Settings → Environments
2. Click "production"
3. Update environment URL with your actual Netlify URL
4. Save

---

## Verification Checklist

After completing all steps, verify:

### GitHub Configuration
- ✅ All 6 secrets configured
- ✅ Branch protection on main enabled
- ✅ Production environment created
- ✅ Required reviewers set

### Workflow Files
- ✅ `.github/workflows/ci.yml` exists
- ✅ `.github/workflows/cd.yml` exists
- ✅ `.github/workflows/pr-checks.yml` exists
- ✅ All files in repository

### Pipeline Execution
- ✅ CI pipeline ran successfully
- ✅ PR checks completed
- ✅ Staging deployment succeeded
- ✅ Production approval worked
- ✅ Production deployment succeeded

### Application Status
- ✅ Staging URL accessible
- ✅ Production URL accessible
- ✅ No console errors
- ✅ All features working

---

## Common Issues & Solutions

### Issue 1: "Secret not found"

**Problem:** Workflow fails with "Secret VITE_SUPABASE_URL not found"

**Solution:**
1. Go to Settings → Secrets and variables → Actions
2. Verify secret name matches exactly (case-sensitive)
3. Ensure no extra spaces in secret name
4. Re-add the secret if needed

### Issue 2: Status checks don't appear

**Problem:** Can't select status checks in branch protection

**Solution:**
1. Status checks only appear after first run
2. Create a PR first
3. Let CI run once
4. Then go back and add them to branch protection

### Issue 3: Netlify deployment fails

**Problem:** "Error: Could not find Netlify site"

**Solution:**
1. Verify `NETLIFY_SITE_ID` is correct
2. Check `NETLIFY_AUTH_TOKEN` is valid
3. Ensure token has permission to deploy
4. Try regenerating the token

### Issue 4: Can't approve deployment

**Problem:** "Not authorized to approve deployment"

**Solution:**
1. Ensure you're listed as required reviewer
2. Check environment protection settings
3. Add yourself as reviewer
4. Try again

### Issue 5: Build fails in CI but works locally

**Problem:** Build passes locally but fails in Actions

**Solution:**
1. Check Node version matches (CI uses Node 20)
2. Verify all dependencies in package.json
3. Clear node_modules locally and reinstall
4. Check for environment variable issues

---

## Daily Workflow

Once set up, here's your daily workflow:

### Making Changes

```bash
# 1. Create feature branch
git checkout -b feature/my-new-feature

# 2. Make changes
# ... edit files ...

# 3. Commit
git add .
git commit -m "feat: add new feature"

# 4. Push
git push origin feature/my-new-feature

# 5. Create PR on GitHub

# 6. Wait for CI checks ✅

# 7. Request review

# 8. Merge when approved

# 9. Automatic staging deployment

# 10. Approve production when ready
```

### The System Handles:
- ✅ Running tests and linting
- ✅ Type checking your code
- ✅ Building production bundle
- ✅ Deploying to staging
- ✅ Waiting for your approval
- ✅ Deploying to production
- ✅ Notifying you of issues

---

## Getting Help

### View Workflow Logs

1. Go to Actions tab
2. Click on workflow run
3. Click on failed job
4. Expand failed step
5. Read error message

### Test Locally

```bash
# Simulate CI pipeline
npm run lint
npm run typecheck
npm run build
```

### Check Documentation

- `CI_CD_SETUP.md` - Complete CI/CD guide
- `.github/workflows/README.md` - Quick reference
- GitHub Actions docs - https://docs.github.com/en/actions

---

## Success Indicators

You'll know it's working when:

1. **PRs trigger CI automatically**
2. **All checks must pass before merge**
3. **Merging to main deploys staging**
4. **Production requires approval**
5. **Deployments show in Netlify**
6. **Application is accessible**

---

## Next Steps

After successful setup:

1. **Customize Workflows**
   - Add more checks
   - Adjust timing
   - Add notifications

2. **Monitor Performance**
   - Track build times
   - Review failure rates
   - Optimize slow jobs

3. **Team Onboarding**
   - Share this guide
   - Train team members
   - Set expectations

4. **Regular Maintenance**
   - Update dependencies weekly
   - Review security alerts
   - Rotate tokens quarterly

---

## Conclusion

You now have:
- ✅ Automated testing on every commit
- ✅ Protected main branch
- ✅ Manual production approval
- ✅ Automated deployments
- ✅ Complete CI/CD pipeline

**Pipeline Status:** READY FOR PRODUCTION

**Deployment Flow:**
```
Code → PR → CI Checks → Review → Merge → Staging → Approve → Production
```

Congratulations! Your CI/CD pipeline is fully operational.
