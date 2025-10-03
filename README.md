# Smart Peer Installer

[![npm version](https://img.shields.io/npm/v/smart-peer-installer)](https://www.npmjs.com/package/smart-peer-installer)

**Smart Peer Installer** is a Node.js CLI tool designed to simplify package installations, especially in projects with complex or legacy dependencies. It automatically handles **peer dependency conflicts** and retries with `--legacy-peer-deps` when needed, ensuring smooth installs without breaking your project.

Smart Peer Installer is ideal for legacy projects, modern React apps, ESLint setups, Webpack, and other npm-based workflows where peer dependency conflicts are common.

---

## Key Features

- ✅ Automatic installation of npm packages  
- ⚠️ Detects **peer dependency conflicts** in your project  
- 🔧 Automatically retries with `--legacy-peer-deps` if conflicts occur  
- 💻 Supports **dry-run mode** to preview conflicts without installing  
- 📦 Installs **all dependencies from `package.json`** if no specific packages are provided  
- 🎨 Color-coded logs for clarity (chalk)  
- 💻 Compatible with **Windows PowerShell, macOS, and Linux**  

---

## Installation

### Globally via npm

```powershell
npm install -g smart-peer-installer


Usage
1. Installing Specific Packages
smart-peer-installer react lodash eslint


Installs only the specified packages.

Automatically detects conflicts and retries with --legacy-peer-deps if necessary.

2. Installing All Dependencies (No Arguments)
smart-peer-installer


Installs all dependencies and devDependencies from package.json.

Works like npm install but with automatic legacy peer dependency handling.

3. Dry-Run Mode
smart-peer-installer react eslint --dry-run


Simulates installation without modifying your project.

Displays which packages would require --legacy-peer-deps.

Example Output
🔎 Checking existing peer dependencies...
⚠️ react version mismatch
   Installed: 16.14.0, Required: ^18.0.0
   Will install using --legacy-peer-deps if needed

📦 Installing new packages...
[DRY-RUN] ⚠️ react would require --legacy-peer-deps due to peer conflicts:
   - react: installed 16.14.0, required ^18.0.0
[DRY-RUN] ✅ react-dom can be installed normally

🎉 All done!


Green ✅ = Installed or satisfies peer requirements

Yellow ⚠️ = Conflict detected or legacy mode applied

Red ❌ = Installation failed

Features Summary
Feature	Description
Automatic installation	Installs specified npm packages or all dependencies in your project
Legacy handling	Retries installations with --legacy-peer-deps when needed
Dry-run support	Preview potential conflicts without installing
Existing dependency check	Analyzes project package.json for peer dependency mismatches
Windows PowerShell ready	Fully compatible with Windows, macOS, and Linux
Colorful logs	Uses chalk for clear, readable output with status indicators
Quick Start

Install globally:

npm install -g smart-peer-installer


Install specific packages:

smart-peer-installer react lodash


Dry-run to preview conflicts:

smart-peer-installer react eslint --dry-run


Install all dependencies from package.json:

smart-peer-installer


Smart Peer Installer makes managing legacy or modern Node.js projects simple, safe, and predictable, eliminating peer dependency headaches and ensuring smooth package installation every time.


