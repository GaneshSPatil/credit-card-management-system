// storage.js
// ---------------------------------------------------------------------------
// Tiny helpers for reading and writing JSON files.
// This is the only file that talks to the file system, so the rest of the code
// can just say "read this card" or "save this transaction".
//
// We use the SYNCHRONOUS fs functions (readFileSync, writeFileSync, ...).
// That keeps the code simple and easy to follow: each line runs top to bottom,
// no callbacks, no async/await.

const fs = require('fs');
const path = require('path');

// Where all our data files live. By default it's the "data" folder next to the
// project. Tests set the DATA_DIR environment variable to use a separate folder.
function dataDir() {
  return process.env.DATA_DIR || path.join(__dirname, '..', 'data');
}

// Build the full path to a file inside a sub-folder, e.g. data/cards/CC1001.json
function filePath(folder, fileName) {
  return path.join(dataDir(), folder, fileName);
}

// Make sure a folder exists before we write into it.
function ensureFolder(folder) {
  fs.mkdirSync(path.join(dataDir(), folder), { recursive: true });
}

// Read a JSON file and turn it into an object.
// Returns null if the file does not exist yet.
function readJson(folder, fileName) {
  const file = filePath(folder, fileName);
  if (!fs.existsSync(file)) {
    return null;
  }
  const text = fs.readFileSync(file, 'utf8');
  return JSON.parse(text);
}

// Save an object into a JSON file (creating the folder if needed).
function writeJson(folder, fileName, data) {
  ensureFolder(folder);
  const text = JSON.stringify(data, null, 2);
  fs.writeFileSync(filePath(folder, fileName), text);
}

// List the names of all .json files inside a folder.
// Returns an empty list if the folder does not exist yet.
function listJsonFiles(folder) {
  const dir = path.join(dataDir(), folder);
  if (!fs.existsSync(dir)) {
    return [];
  }
  return fs.readdirSync(dir)
    .filter(function (name) { return name.endsWith('.json'); })
    .sort();
}

module.exports = {
  readJson: readJson,
  writeJson: writeJson,
  listJsonFiles: listJsonFiles,
};
