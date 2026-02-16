# GitHub Deployment Guide

This guide explains how to deploy the SmartBear_Demo project to GitHub and set up CI/CD with GitHub Actions.

## 📋 Prerequisites

- ✅ GitHub account
- ✅ Git installed locally
- ✅ PactFlow account with API token
- ✅ Project tests passing locally

## 🚀 Deployment Steps

### Step 1: Initialize Git Repository (if not already done)

```powershell
cd C:\Users\wd979475\source\repos\SmartBear_Demo

# Initialize git repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: SmartBear Pact contract testing demo"
```

### Step 2: Add GitHub Remote

```powershell
# Add your GitHub repository as remote
git remote add origin https://github.com/ShubhamPatel-D5/SmartBear_PactTest.git

# Verify remote
git remote -v
```

### Step 3: Set Up GitHub Secrets

Before pushing, configure your PactFlow credentials as GitHub secrets:

1. **Go to your GitHub repository:**
   - Navigate to: https://github.com/ShubhamPatel-D5/SmartBear_PactTest

2. **Access Settings:**
   - Click on **Settings** tab
   - Click on **Secrets and variables** → **Actions**

3. **Add Repository Secret:**
   - Click **New repository secret**
   - Name: `PACT_BROKER_TOKEN`
   - Value: `eHN939M3qzrgss9LkJNmhQ`
   - Click **Add secret**

### Step 4: Create Main Branch and Push

```powershell
# Rename master to main (if needed)
git branch -M main

# Push to GitHub
git push -u origin main
```

### Step 5: Verify GitHub Actions Workflow

After pushing, the workflow will automatically trigger:

1. **Check Workflow Status:**
   - Go to: https://github.com/ShubhamPatel-D5/SmartBear_PactTest/actions
   - You should see "Pact Contract Tests - Node.js" workflow running

2. **Workflow Jobs:**
   - ✅ **Consumer Contract Tests** - Runs Pact consumer tests
   - ✅ **Provider Verification Tests** - Verifies provider against contracts
   - ✅ **Can I Deploy Check** - Confirms deployment readiness (main branch only)
   - ✅ **Deployment Summary** - Shows overall status

## 📊 CI/CD Workflow Overview

### Workflow Triggers

The workflow runs on:
- **Push** to `main` or `develop` branches
- **Pull Requests** to `main` branch

### Job Flow

```
┌─────────────────────────┐
│  Consumer Tests         │
│  - npm ci               │
│  - npm run test:pact    │
│  - Publish to PactFlow  │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│  Provider Verification  │
│  - npm ci               │
│  - Start server         │
│  - npm run verify       │
│  - Publish results      │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│  Deployment Check       │
│  - Can I Deploy?        │
│  (main branch only)     │
└─────────────────────────┘
```

## 🔧 Environment Variables in CI

The workflow uses these environment variables:

| Variable | Source | Purpose |
|----------|--------|---------|
| `PACT_BROKER_BASE_URL` | Hardcoded in workflow | PactFlow broker URL |
| `PACT_BROKER_TOKEN` | GitHub Secret | PactFlow API authentication |
| `BUILD_NUMBER` | `${{ github.sha }}` | Git commit SHA as version |
| `BRANCH_NAME` | `${{ github.ref_name }}` | Current branch name |
| `PROVIDER_VERSION` | `${{ github.sha }}` | Provider version identifier |
| `NODE_TLS_REJECT_UNAUTHORIZED` | Set to "0" | Bypass SSL certificate issues |

## 🔍 Monitoring and Debugging

### View Workflow Logs

1. Go to: https://github.com/ShubhamPatel-D5/SmartBear_PactTest/actions
2. Click on the workflow run
3. Click on individual jobs to see detailed logs

### View Contracts in PactFlow

1. Go to: https://varian-c836f1db.pactflow.io
2. View consumer-provider relationships
3. Check verification status
4. View matrix dashboard

### Common Issues

#### Issue 1: Workflow Fails - Missing Secret

**Error:** "PACT_BROKER_TOKEN not set"

**Solution:** 
- Verify secret is added in GitHub Settings → Secrets and variables → Actions
- Secret name must be exactly: `PACT_BROKER_TOKEN`

#### Issue 2: Provider Verification Timeout

**Error:** "Server failed to start"

**Solution:**
- Check the server startup script in workflow
- Increase timeout in `.github/workflows/pact-ci.yml`
- Check for port conflicts

#### Issue 3: SSL Certificate Errors

**Error:** "unable to get local issuer certificate"

**Solution:**
- Already configured with `NODE_TLS_REJECT_UNAUTHORIZED: "0"` in workflow
- For production, configure proper certificates

## 📝 Making Changes

### Update Workflow

Edit `.github/workflows/pact-ci.yml`:

```powershell
# Edit the workflow file
code .github\workflows\pact-ci.yml

# Commit and push
git add .github\workflows\pact-ci.yml
git commit -m "Update CI/CD workflow"
git push
```

### Add New Tests

1. Update `server.pact.spec.js` with new tests
2. Run locally: `npm run test:pact`
3. Commit and push:
   ```powershell
   git add server.pact.spec.js
   git commit -m "Add new contract tests"
   git push
   ```
4. GitHub Actions will automatically run the new tests

### Update API Endpoints

1. Update `server.js` with new endpoints
2. Regenerate Pact tests using SmartBear AI
3. Test locally
4. Commit and push
5. CI/CD will verify provider compatibility

## 🎯 Best Practices

### Versioning Strategy

- **Development:** Use git SHA for automatic versioning
- **Production:** Tag releases with semantic versions
  ```powershell
  git tag -a v1.0.0 -m "Release version 1.0.0"
  git push origin v1.0.0
  ```

### Branch Strategy

- **main:** Production-ready code, triggers all checks
- **develop:** Development branch, runs tests
- **feature/*:** Feature branches, create PRs to develop

### Security

- ✅ Never commit PactFlow tokens to repository
- ✅ Use GitHub Secrets for sensitive data
- ✅ `.gitignore` already excludes `.vscode/mcp.json`
- ✅ Review workflow logs for exposed credentials

## 🔗 Quick Links

- **GitHub Repository:** https://github.com/ShubhamPatel-D5/SmartBear_PactTest
- **GitHub Actions:** https://github.com/ShubhamPatel-D5/SmartBear_PactTest/actions
- **PactFlow Dashboard:** https://varian-c836f1db.pactflow.io
- **Pact Documentation:** https://docs.pact.io
- **GitHub Actions Docs:** https://docs.github.com/en/actions

## ✅ Deployment Checklist

Before deploying, ensure:

- [ ] All tests pass locally
- [ ] `.gitignore` includes sensitive files
- [ ] GitHub secret `PACT_BROKER_TOKEN` is configured
- [ ] Workflow file is committed: `.github/workflows/pact-ci.yml`
- [ ] Repository URL is correct
- [ ] Initial commit is created
- [ ] Remote origin is added
- [ ] Main branch exists

## 🎉 Success Indicators

After successful deployment:

- ✅ GitHub Actions workflow runs automatically
- ✅ Consumer tests pass
- ✅ Provider verification succeeds
- ✅ Contracts published to PactFlow
- ✅ Green checkmark on GitHub commits
- ✅ PactFlow shows verified contracts

---

**Need Help?**

- Check workflow logs in GitHub Actions
- Review PactFlow dashboard for contract status
- Use SmartBear MCP tools via Copilot for deployment checks
- Refer to the main [README.md](../README.md) for project documentation
