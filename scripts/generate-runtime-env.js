const fs = require("fs");
const path = require("path");

const projectRoot = path.resolve(__dirname, "..");
const envPath = path.join(projectRoot, ".env");
const outputPath = path.join(projectRoot, "public", "js", "runtime-env.js");

function parseEnv(content) {
  const result = {};
  content.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      return;
    }
    const separatorIndex = trimmed.indexOf("=");
    if (separatorIndex === -1) {
      return;
    }
    const key = trimmed.slice(0, separatorIndex).trim();
    const value = trimmed.slice(separatorIndex + 1).trim();
    result[key] = value;
  });
  return result;
}

if (!fs.existsSync(envPath)) {
  throw new Error(".env dosyasi bulunamadi.");
}

const env = parseEnv(fs.readFileSync(envPath, "utf8"));
const firebaseEnv = {
  FIREBASE_API_KEY: env.FIREBASE_API_KEY || "",
  FIREBASE_AUTH_DOMAIN: env.FIREBASE_AUTH_DOMAIN || "",
  FIREBASE_PROJECT_ID: env.FIREBASE_PROJECT_ID || "",
  FIREBASE_STORAGE_BUCKET: env.FIREBASE_STORAGE_BUCKET || "",
  FIREBASE_MESSAGING_SENDER_ID: env.FIREBASE_MESSAGING_SENDER_ID || "",
  FIREBASE_APP_ID: env.FIREBASE_APP_ID || "",
};

const js = `window.__APP_ENV__ = ${JSON.stringify(firebaseEnv, null, 2)};
window.process = window.process || {};
window.process.env = window.process.env || {};
Object.assign(window.process.env, window.__APP_ENV__);
`;

fs.writeFileSync(outputPath, js, "utf8");
console.log("runtime-env.js guncellendi.");
