#!/usr/bin/env node

import { execa } from "execa";
import chalk from "chalk";
import semver from "semver";
import { readFileSync } from "fs";
import path from "path";

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");
const packages = args.filter(arg => !arg.startsWith("--"));

// Get installed version of a dependency
function getInstalledVersion(dep) {
  try {
    const depPkg = JSON.parse(
      readFileSync(path.resolve("node_modules", dep, "package.json"), "utf-8")
    );
    return depPkg.version;
  } catch {
    return null;
  }
}

// Check peer dependency conflicts for a package
async function checkPeerConflicts(pkgName) {
  let peerDeps = {};
  try {
    const { stdout } = await execa("npm", ["view", pkgName, "peerDependencies", "--json"]);
    peerDeps = stdout ? JSON.parse(stdout) : {};
  } catch {
    peerDeps = {};
  }

  const conflicts = [];
  for (const [dep, requiredVersion] of Object.entries(peerDeps)) {
    const installedVersion = getInstalledVersion(dep);
    if (!installedVersion || !semver.satisfies(installedVersion, requiredVersion)) {
      conflicts.push({ dep, installedVersion, requiredVersion });
    }
  }

  return conflicts;
}

// Install a single package
async function installPackage(pkg) {
  if (DRY_RUN) {
    const conflicts = await checkPeerConflicts(pkg);
    if (conflicts.length === 0) {
      console.log(chalk.green(`[DRY-RUN] ✅ ${pkg} can be installed normally.`));
    } else {
      console.log(chalk.yellow(`[DRY-RUN] ⚠️ ${pkg} would require --legacy-peer-deps due to peer conflicts:`));
      conflicts.forEach(c => {
        console.log(chalk.yellow(`   - ${c.dep}: installed ${c.installedVersion || "none"}, required ${c.requiredVersion}`));
      });
    }
    return;
  }

  console.log(chalk.cyan(`\n🔧 Installing package: ${pkg}`));

  try {
    await execa("npm", ["install", pkg], { stdio: "inherit" });
    console.log(chalk.green(`✅ Installed: ${pkg}`));
  } catch {
    console.log(chalk.yellow(`⚠️ Peer dependency conflict detected for ${pkg}`));
    console.log(chalk.yellow(`   Retrying installation with --legacy-peer-deps...`));
    try {
      await execa("npm", ["install", pkg, "--legacy-peer-deps"], { stdio: "inherit" });
      console.log(chalk.green(`✅ Installed with legacy peer deps: ${pkg}`));
    } catch {
      console.log(chalk.red(`❌ Failed to install ${pkg} even with legacy peer deps.`));
    }
  }
}

// Install all dependencies from package.json
async function installAllDeps() {
  const packageJsonPath = path.resolve(process.cwd(), "package.json");
  let packageJson;

  try {
    packageJson = JSON.parse(readFileSync(packageJsonPath, "utf-8"));
  } catch {
    console.log(chalk.red("❌ package.json not found!"));
    process.exit(1);
  }

  const allDeps = [
    ...Object.keys(packageJson.dependencies || {}),
    ...Object.keys(packageJson.devDependencies || {}),
  ];

  if (allDeps.length === 0) {
    console.log(chalk.yellow("⚠️ No dependencies to install."));
    return;
  }

  console.log(chalk.cyan(`🔧 Installing all dependencies (${allDeps.length})...`));

  for (const dep of allDeps) {
    await installPackage(dep);
  }
}

// Check existing peer dependencies in the project
function checkExistingPeerDeps() {
  const packageJsonPath = path.resolve(process.cwd(), "package.json");
  let packageJson;
  try {
    packageJson = JSON.parse(readFileSync(packageJsonPath, "utf-8"));
  } catch {
    console.log(chalk.yellow("⚠️ No package.json found. Skipping peer dependency check."));
    return;
  }

  const peerDeps = packageJson.peerDependencies || {};
  if (Object.keys(peerDeps).length === 0) return;

  console.log(chalk.cyan("\n🔎 Checking existing peer dependencies..."));

  for (const [dep, requiredVersion] of Object.entries(peerDeps)) {
    const installedVersion = getInstalledVersion(dep);
    if (!installedVersion) {
      console.log(chalk.red(`❌ ${dep} is missing`));
      console.log(chalk.yellow(`   Needed version: ${requiredVersion}`));
      console.log(chalk.yellow(`   Will install normally`));
    } else if (!semver.satisfies(installedVersion, requiredVersion)) {
      console.log(chalk.yellow(`⚠️ ${dep} version mismatch`));
      console.log(chalk.yellow(`   Installed: ${installedVersion}, Required: ${requiredVersion}`));
      console.log(chalk.yellow(`   Will install using --legacy-peer-deps if needed`));
    } else {
      console.log(chalk.green(`✅ ${dep} satisfies ${requiredVersion}`));
    }
  }
}

// Main
(async function main() {
  checkExistingPeerDeps();

  if (packages.length === 0) {
    console.log(chalk.cyan("\n📦 No packages specified. Installing all dependencies from package.json..."));
    await installAllDeps();
  } else {
    console.log(chalk.cyan("\n📦 Installing specified packages..."));
    for (const pkg of packages) {
      await installPackage(pkg);
    }
  }

  console.log(chalk.cyan("\n🎉 All done!"));
})();
