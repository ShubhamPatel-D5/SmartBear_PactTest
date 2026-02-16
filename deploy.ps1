# GitHub Deployment Script for SmartBear_Demo
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  SmartBear Demo - GitHub Deployment           " -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

$repoUrl = "https://github.com/ShubhamPatel-D5/SmartBear_PactTest.git"
$defaultBranch = "main"

# Check if git is installed
Write-Host "Checking prerequisites..." -ForegroundColor Yellow
try {
    $gitVersion = git --version
    Write-Host "Git is installed: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "Error: Git is not installed." -ForegroundColor Red
    Write-Host "Download from: https://git-scm.com/download/win" -ForegroundColor Yellow
    exit 1
}

# Check if we're in the right directory
if (-not (Test-Path "package.json")) {
    Write-Host "Error: package.json not found!" -ForegroundColor Red
    Write-Host "Please run this script from the SmartBear_Demo directory" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "Step 1: Initialize Git Repository" -ForegroundColor Cyan
Write-Host "===================================" -ForegroundColor Cyan

# Check if git is already initialized
if (Test-Path ".git") {
    Write-Host "Git repository already initialized" -ForegroundColor Yellow
} else {
    Write-Host "Initializing new Git repository..." -ForegroundColor Yellow
    git init
    Write-Host "Git repository initialized" -ForegroundColor Green
}

Write-Host ""
Write-Host "Step 2: Stage Files" -ForegroundColor Cyan
Write-Host "====================" -ForegroundColor Cyan

Write-Host "Staging files..." -ForegroundColor Yellow
git add .

Write-Host ""
Write-Host "Files to be committed:" -ForegroundColor Cyan
git status --short

Write-Host ""
Write-Host "Step 3: Create Commit" -ForegroundColor Cyan
Write-Host "=====================" -ForegroundColor Cyan

$commitMessage = "Initial commit: SmartBear Pact contract testing demo with CI/CD"
Write-Host "Creating commit..." -ForegroundColor Yellow
git commit -m $commitMessage
Write-Host "Commit created" -ForegroundColor Green

Write-Host ""
Write-Host "Step 4: Configure Remote" -ForegroundColor Cyan
Write-Host "=========================" -ForegroundColor Cyan

# Check if remote already exists
$existingRemote = git remote get-url origin 2>$null
if ($existingRemote) {
    Write-Host "Remote 'origin' already exists: $existingRemote" -ForegroundColor Yellow
    Write-Host "Updating remote..." -ForegroundColor Yellow
    git remote set-url origin $repoUrl
    Write-Host "Remote updated" -ForegroundColor Green
} else {
    Write-Host "Adding remote repository..." -ForegroundColor Yellow
    git remote add origin $repoUrl
    Write-Host "Remote added" -ForegroundColor Green
}

Write-Host ""
Write-Host "Current remotes:" -ForegroundColor Cyan
git remote -v

Write-Host ""
Write-Host "Step 5: Push to GitHub" -ForegroundColor Cyan
Write-Host "======================" -ForegroundColor Cyan
Write-Host ""
Write-Host "IMPORTANT: Ensure you have:" -ForegroundColor Yellow
Write-Host "  1. Created the GitHub repository" -ForegroundColor White
Write-Host "  2. GitHub credentials configured" -ForegroundColor White
Write-Host "  3. Will add PACT_BROKER_TOKEN secret after push" -ForegroundColor White
Write-Host ""

$push = Read-Host "Ready to push to GitHub? (Y/n)"
if ($push -eq "n" -or $push -eq "N") {
    Write-Host "Push skipped. Run later with: git push -u origin main" -ForegroundColor Yellow
    exit 0
}

Write-Host ""
Write-Host "Pushing to GitHub..." -ForegroundColor Yellow

# Rename branch to main if needed
$currentBranch = git branch --show-current
if ($currentBranch -ne $defaultBranch) {
    Write-Host "Renaming branch to $defaultBranch..." -ForegroundColor Yellow
    git branch -M $defaultBranch
}

# Push to GitHub
try {
    git push -u origin $defaultBranch
    Write-Host ""
    Write-Host "================================================" -ForegroundColor Green
    Write-Host "  Successfully Deployed to GitHub!             " -ForegroundColor Green
    Write-Host "================================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next Steps:" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "1. View repository: $repoUrl" -ForegroundColor White
    Write-Host ""
    Write-Host "2. Add GitHub Secret:" -ForegroundColor White
    Write-Host "   Go to: Settings -> Secrets and variables -> Actions" -ForegroundColor Yellow
    Write-Host "   Name: PACT_BROKER_TOKEN" -ForegroundColor Yellow
    Write-Host "   Value: eHN939M3qzrgss9LkJNmhQ" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "3. View GitHub Actions:" -ForegroundColor White
    Write-Host "   $repoUrl/actions" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "4. View PactFlow:" -ForegroundColor White
    Write-Host "   https://varian-c836f1db.pactflow.io" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "================================================" -ForegroundColor Green
    
} catch {
    Write-Host ""
    Write-Host "================================================" -ForegroundColor Red
    Write-Host "  Push Failed                                   " -ForegroundColor Red
    Write-Host "================================================" -ForegroundColor Red
    Write-Host ""
    Write-Host "Error: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "Common issues:" -ForegroundColor Yellow
    Write-Host "  1. GitHub repository doesn't exist" -ForegroundColor White
    Write-Host "  2. Authentication failed" -ForegroundColor White
    Write-Host "  3. Permission denied" -ForegroundColor White
    Write-Host ""
    Write-Host "Try manual push: git push -u origin main" -ForegroundColor Yellow
    exit 1
}
