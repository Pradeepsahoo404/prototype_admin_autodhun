"use strict";

const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const prod = path.join(root, ".next", "routes-manifest.json");
const devDir = path.join(root, ".next", "dev");
const dev = path.join(devDir, "routes-manifest.json");

if (fs.existsSync(dev)) {
  process.exit(0);
}

if (!fs.existsSync(prod)) {
  process.exit(0);
}

fs.mkdirSync(devDir, { recursive: true });
fs.copyFileSync(prod, dev);
console.log("[admin dev] Seeded .next/dev/routes-manifest.json");
