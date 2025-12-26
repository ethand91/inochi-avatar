# 📦 Publishing to NPM

Quick guide to publish `inochi-avatar` to NPM.

## 🔐 Prerequisites

1. **NPM Account**
   ```bash
   # Create account at https://www.npmjs.com/signup

   # Login
   npm login
   ```

2. **Check Package Name**
   ```bash
   # Make sure 'inochi-avatar' is available
   npm search inochi-avatar

   # If taken, change name in package.json
   ```

## 🚀 Publishing Steps

### 1. Build the Project

```bash
# Make sure everything is built
./build.sh

# Verify dist/ contains:
ls -la dist/
# Should show:
# - inochi-avatar.js
# - inochi-avatar.d.ts
# - inochi_fox_demo.js
# - inochi_fox_demo_bg.wasm
```

### 2. Update package.json

```json
{
  "name": "inochi-avatar",  // Or your chosen name
  "version": "1.0.0",       // Increment for updates
  "author": "Your Name <your@email.com>",
  "repository": {
    "type": "git",
    "url": "https://github.com/yourusername/inochi-avatar.git"
  }
}
```

### 3. Test Locally First

```bash
# Create a test project
cd /tmp
mkdir test-avatar && cd test-avatar
npm init -y

# Link your package
npm link /path/to/inochi-avatar

# Test it
cat > test.html << 'EOF'
<canvas id="test" width="800" height="600"></canvas>
<script type="module">
import { InochiAvatar } from 'inochi-avatar';
console.log('✅ Package loaded!');
</script>
EOF
```

### 4. Publish to NPM

```bash
cd /path/to/inochi-avatar

# Dry run (see what will be published)
npm publish --dry-run

# Actually publish
npm publish

# Or if scoped package:
npm publish --access public
```

### 5. Verify It Worked

```bash
# Search for your package
npm search inochi-avatar

# Install in a test project
npm install inochi-avatar
```

## 🔄 Updating the Package

```bash
# Make your changes

# Build
./build.sh

# Update version in package.json
# 1.0.0 -> 1.0.1 (patch)
# 1.0.0 -> 1.1.0 (minor)
# 1.0.0 -> 2.0.0 (major)

# Or use npm version
npm version patch  # 1.0.0 -> 1.0.1
npm version minor  # 1.0.0 -> 1.1.0
npm version major  # 1.0.0 -> 2.0.0

# Publish update
npm publish
```

## 📝 Version Guidelines

- **Patch** (1.0.0 → 1.0.1): Bug fixes
- **Minor** (1.0.0 → 1.1.0): New features (backwards compatible)
- **Major** (1.0.0 → 2.0.0): Breaking changes

## 🏷️ Using Tags

```bash
# Publish beta version
npm publish --tag beta

# Install beta
npm install inochi-avatar@beta

# Promote beta to latest
npm dist-tag add inochi-avatar@1.1.0-beta.1 latest
```

## ⚠️ Common Issues

### Package name taken
```bash
# Use scoped package
# Change name to: @yourname/inochi-avatar
npm publish --access public
```

### Files not included
```bash
# Check what will be published
npm pack --dry-run

# Update "files" array in package.json
```

### WASM file not loading
```bash
# Make sure WASM is in "files" array
# Verify it's in dist/
ls -lh dist/inochi_fox_demo_bg.wasm
```

## 🎯 Alternative: GitHub Packages

If you prefer GitHub Packages over NPM:

```bash
# Add to package.json:
{
  "publishConfig": {
    "registry": "https://npm.pkg.github.com"
  }
}

# Login to GitHub Packages
npm login --registry=https://npm.pkg.github.com

# Publish
npm publish
```

## 📊 After Publishing

1. **Add badges to README.md**:
   ```markdown
   ![npm](https://img.shields.io/npm/v/inochi-avatar)
   ![downloads](https://img.shields.io/npm/dm/inochi-avatar)
   ```

2. **Create GitHub releases**:
   - Tag versions in git
   - Create releases on GitHub
   - Add changelog

3. **Monitor downloads**:
   ```bash
   npm info inochi-avatar
   ```

## 🔗 Resources

- [NPM Publishing Guide](https://docs.npmjs.com/cli/v8/commands/npm-publish)
- [Semantic Versioning](https://semver.org/)
- [NPM Package Best Practices](https://docs.npmjs.com/packages-and-modules/contributing-packages-to-the-registry)

---

**Ready to publish?** Run `npm publish` and share your package with the world! 🚀
