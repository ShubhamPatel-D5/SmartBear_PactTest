# GitHub Deployment Script for SmartBear_Demo
# This script helps automate the deployment process to GitHub

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  SmartBear Demo - GitHub Deployment Helper    " -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Configuration
$repoUrl = "https://github.com/ShubhamPatel-D5/SmartBear_PactTest.git"
$defaultBranch = "main"
$ErrorActionPreference = "Stop"

# Check if git is installed
Write-Host "🔍 Checking prerequisites..." -ForegroundColor Yellow
try {
    $gitVersion = git --version
    Write-Host "✅ Git is installed: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Git is not installed. Please install Git first." -ForegroundColor Red
    Write-Host "   Download from: https://git-scm.com/download/win" -ForegroundColor Yellow
    exit 1
}

# Check if we're in the right directory
if (-not (Test-Path "package.json")) {
    Write-Host "❌ Error: package.json not found!" -ForegroundColor Red
    Write-Host "   Please run this script from the SmartBear_Demo directory" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Step 1: Initialize Git Repository            " -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan

# Check if git is already initialized
if (Test-Path ".git") {
    Write-Host "⚠️  Git repository already initialized" -ForegroundColor Yellow
    $reinit = Read-Host "Do you want to reinitialize? (y/N)"
    if ($reinit -eq "y" -or $reinit -eq "Y") {
        Write-Host "🔄 Removing existing .git directory..." -ForegroundColor Yellow
        Remove-Item -Path ".git" -Recurse -Force
        git init
        Write-Host "✅ Git repository reinitialized" -ForegroundColor Green
    }
} else {
    Write-Host "🆕 Initializing new Git repository..." -ForegroundColor Yellow
    git init
    Write-Host "✅ Git repository initialized" -ForegroundColor Green
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Step 2: Verify .gitignore                    " -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan

if (Test-Path ".gitignore") {
    Write-Host "✅ .gitignore exists" -ForegroundColor Green
    
    # Check if sensitive files are properly ignored
    $gitignoreContent = Get-Content ".gitignore" -Raw
    $sensitivePatterns = @(".vscode/mcp.json", "node_modules", ".env")
    
    foreach ($pattern in $sensitivePatterns) {
        if ($gitignoreContent -match [regex]::Escape($pattern)) {
            Write-Host "  ✓ $pattern is ignored" -ForegroundColor Green
        } else {
            Write-Host "  ⚠️  $pattern is NOT ignored!" -ForegroundColor Yellow
        }
    }
} else {
    Write-Host "❌ .gitignore not found!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Step 3: Stage Files                          " -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan

Write-Host "📦 Staging files..." -ForegroundColor Yellow
git add .

# Show what will be committed
Write-Host ""
Write-Host "Files to be committed:" -ForegroundColor Cyan
git status --short

Write-Host ""
$proceed = Read-Host "Do you want to proceed with these files? (Y/n)"
if ($proceed -eq "n" -or $proceed -eq "N") {
    Write-Host "❌ Deployment cancelled by user" -ForegroundColor Red
    exit 0
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Step 4: Create Commit                        " -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan

$commitMessage = Read-Host "Enter commit message (or press Enter for default)"
if ([string]::IsNullOrWhiteSpace($commitMessage)) {
    $commitMessage = "Initial commit: SmartBear Pact contract testing demo with CI/CD"
}

Write-Host "💾 Creating commit..." -ForegroundColor Yellow
git commit -m "$commitMessage"
Write-Host "✅ Commit created" -ForegroundColor Green

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Step 5: Configure Remote                     " -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan

# Check if remote already exists
$existingRemote = git remote get-url origin 2>$null
if ($existingRemote) {
    Write-Host "⚠️  Remote 'origin' already exists: $existingRemote" -ForegroundColor Yellow
    $updateRemote = Read-Host "Do you want to update it to $repoUrl? (y/N)"
    if ($updateRemote -eq "y" -or $updateRemote -eq "Y") {
        git remote set-url origin $repoUrl
        Write-Host "✅ Remote updated" -ForegroundColor Green
    }
} else {
    Write-Host "🔗 Adding remote repository..." -ForegroundColor Yellow
    git remote add origin $repoUrl
    Write-Host "✅ Remote added: $repoUrl" -ForegroundColor Green
}

# Verify remote
Write-Host ""
Write-Host "Current remotes:" -ForegroundColor Cyan
git remote -v

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Step 6: Push to GitHub                       " -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan

Write-Host ""
Write-Host "⚠️  IMPORTANT: Before pushing, ensure you have:" -ForegroundColor Yellow
Write-Host "   1. Created the GitHub repository: $repoUrl" -ForegroundColor White
Write-Host "   2. Added the GitHub Secret 'PACT_BROKER_TOKEN' in repository settings" -ForegroundColor White
Write-Host "   3. GitHub credentials configured (SSH key or Personal Access Token)" -ForegroundColor White
Write-Host ""

$push = Read-Host "Ready to push to GitHub? (Y/n)"
if ($push -eq "n" -or $push -eq "N") {
    Write-Host "⏸️  Push skipped. You can push later with:" -ForegroundColor Yellow
    Write-Host "   git push -u origin $defaultBranch" -ForegroundColor Cyan
    exit 0
}

Write-Host ""
Write-Host "🚀 Pushing to GitHub..." -ForegroundColor Yellow

# Rename branch to main if needed
$currentBranch = git branch --show-current
if ($currentBranch -ne $defaultBranch) {
    Write-Host "🔄 Renaming branch to $defaultBranch..." -ForegroundColor Yellow
    git branch -M $defaultBranch
}

# Push to GitHub
try {
    git push -u origin $defaultBranch
    Write-Host ""
    Write-Host "================================================" -ForegroundColor Green
    Write-Host "  ✅ Successfully Deployed to GitHub!          " -ForegroundColor Green
    Write-Host "================================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "🎉 Next Steps:" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "1. View your repository:" -ForegroundColor White
    Write-Host "   $repoUrl" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "2. Check GitHub Actions workflow:" -ForegroundColor White
    Write-Host "   $repoUrl/actions" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "3. View contracts in PactFlow:" -ForegroundColor White
    Write-Host "   https://varian-c836f1db.pactflow.io" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "4. Configure GitHub Secret (if not done):" -ForegroundColor White
    Write-Host "   Settings → Secrets and variables → Actions" -ForegroundColor Yellow
    Write-Host "   Add: PACT_BROKER_TOKEN = eHN939M3qzrgss9LkJNmhQ" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "================================================" -ForegroundColor Green
    
} catch {
    Write-Host ""
    Write-Host "================================================" -ForegroundColor Red
    Write-Host "  ❌ Push Failed                                " -ForegroundColor Red
    Write-Host "================================================" -ForegroundColor Red
    Write-Host ""
    Write-Host "Error: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "Common issues:" -ForegroundColor Yellow
    Write-Host "  1. GitHub repository doesn't exist - create it first" -ForegroundColor White
    Write-Host "  2. Authentication failed - configure GitHub credentials" -ForegroundColor White
    Write-Host "  3. Permission denied - check repository access" -ForegroundColor White
    Write-Host ""
    Write-Host "Try manual push:" -ForegroundColor Yellow
    Write-Host "  git push -u origin $defaultBranch" -ForegroundColor Cyan
    exit 1
}
