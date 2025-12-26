# 🔧 Git Setup Guide

## 📦 What to Commit

### ✅ **DO Commit These:**

```
inochi-avatar/
├── src/
│   └── lib.rs                    ✅ Source code
├── inochi-avatar.js              ✅ Main library
├── inochi-avatar.d.ts            ✅ TypeScript definitions
├── package.json                  ✅ NPM config
├── Cargo.toml                    ✅ Rust config
├── build.sh                      ✅ Build script
├── README.md                     ✅ Documentation
├── LIBRARY_README.md             ✅ API docs
├── PUBLISHING.md                 ✅ Publishing guide
├── GIT_SETUP.md                  ✅ This file
├── .gitignore                    ✅ Git ignore rules
├── example-simple.html           ✅ Examples
├── example-advanced.html         ✅ Examples
└── LICENSE                       ✅ License file
```

### ❌ **DON'T Commit These (auto-ignored):**

```
❌ dist/                  # Build output
❌ target/                # Rust build cache
❌ node_modules/          # NPM dependencies
❌ *.wasm                 # Compiled WASM
❌ .DS_Store              # macOS system files
❌ *.log                  # Log files
```

### 🤔 **Optional (Your Choice):**

```
model/fox_girl.inp        # Large model file (17MB)
model/fox_girl.inx        # Project file

# Option 1: Include small test models
# Option 2: Ignore and let users provide their own
# Option 3: Use Git LFS for large files
```

---

## 🚀 Initial Git Setup

### 1. Initialize Repository

```bash
# Initialize git
git init

# Add all files
git add .

# Initial commit
git commit -m "Initial commit: Inochi2D avatar library"
```

### 2. Create GitHub Repository

```bash
# Create repo on GitHub first, then:
git remote add origin https://github.com/yourusername/inochi-avatar.git
git branch -M main
git push -u origin main
```

### 3. Verify What's Tracked

```bash
# See what's committed
git ls-files

# See what's ignored
git status --ignored
```

---

## 📝 Recommended Commit Structure

### Good Commit Messages

```bash
# Feature
git commit -m "feat: add mouse tracking to idle mode"

# Fix
git commit -m "fix: prevent panic on invalid deltaTime"

# Docs
git commit -m "docs: add TypeScript examples to README"

# Build
git commit -m "build: update to latest inox2d version"

# Refactor
git commit -m "refactor: simplify parameter validation logic"
```

---

## 🏷️ Git Workflow

### Development

```bash
# Create feature branch
git checkout -b feature/custom-animations

# Make changes
git add .
git commit -m "feat: add custom animation callback"

# Push to GitHub
git push origin feature/custom-animations

# Create Pull Request on GitHub
```

### Releasing

```bash
# Update version in package.json
npm version patch  # 1.0.0 -> 1.0.1

# This creates a git tag automatically
git push --follow-tags

# Publish to NPM
npm publish
```

---

## 📦 Large Model Files

### Option 1: Don't Commit Models

```bash
# Add to .gitignore
echo "*.inp" >> .gitignore
echo "*.inx" >> .gitignore

# Users download their own models
```

### Option 2: Use Git LFS

```bash
# Install Git LFS
git lfs install

# Track large files
git lfs track "*.inp"
git lfs track "*.inx"

# Commit .gitattributes
git add .gitattributes
git commit -m "chore: add Git LFS for model files"

# Now add models
git add model/
git commit -m "chore: add example model"
```

### Option 3: Host Models Separately

```bash
# Upload models to:
# - GitHub Releases
# - CDN (Cloudflare R2, AWS S3)
# - Separate repository

# Update examples to fetch from URL
const modelUrl = 'https://cdn.example.com/models/fox_girl.inp';
```

---

## 🔍 Check Before Committing

```bash
# See what will be committed
git status

# See actual changes
git diff

# See changes staged for commit
git diff --staged

# Check file sizes
du -sh *
```

---

## ⚠️ Common Mistakes to Avoid

### ❌ Don't commit:
- Build artifacts (`dist/`, `target/`)
- Dependencies (`node_modules/`)
- Large binary files without LFS
- API keys or secrets (`.env`)
- Personal IDE settings

### ✅ Do commit:
- Source code
- Documentation
- Configuration files
- Small example assets
- Tests

---

## 🎯 Quick Commands

```bash
# Check repository size
du -sh .git

# Clean up if too large
git gc --aggressive --prune=now

# Remove file from history (if committed by mistake)
git filter-branch --tree-filter 'rm -f largefile.inp' HEAD

# Undo last commit (keep changes)
git reset --soft HEAD~1

# Undo last commit (discard changes)
git reset --hard HEAD~1
```

---

## 📚 Resources

- [Git Basics](https://git-scm.com/book/en/v2/Getting-Started-Git-Basics)
- [Git LFS](https://git-lfs.github.com/)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [GitHub Flow](https://guides.github.com/introduction/flow/)

---

**Ready to commit?** 🚀

```bash
git init
git add .
git commit -m "Initial commit: Inochi2D avatar NPM package"
```
