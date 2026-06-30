// Storage.js
// ---------------------------------------------------------------------------
// A small class that reads and writes JSON files.
// This is the only class that talks to the file system, so every other class
// can simply ask it to read or save data.
//
// We use the synchronous fs functions to keep the code simple and easy to read.

const fs = require('fs');
const path = require('path');

class Storage {
  // dataDir is the folder where all the files are kept.
  constructor(dataDir) {
    this.dataDir = dataDir;
  }

  // Build the full path to a file, e.g. data/cards/CC1001.json
  filePath(folder, fileName) {
    return path.join(this.dataDir, folder, fileName);
  }

  // Read a JSON file and turn it into an object.
  // Returns null if the file does not exist yet.
  readJson(folder, fileName) {
    const file = this.filePath(folder, fileName);
    if (!fs.existsSync(file)) {
      return null;
    }
    const text = fs.readFileSync(file, 'utf8');
    return JSON.parse(text);
  }

  // Save an object into a JSON file, creating the folder first if needed.
  writeJson(folder, fileName, data) {
    fs.mkdirSync(path.join(this.dataDir, folder), { recursive: true });
    const text = JSON.stringify(data, null, 2);
    fs.writeFileSync(this.filePath(folder, fileName), text);
  }

  // List the names of all .json files inside a folder.
  // Returns an empty list if the folder does not exist yet.
  listJsonFiles(folder) {
    const dir = path.join(this.dataDir, folder);
    if (!fs.existsSync(dir)) {
      return [];
    }
    return fs.readdirSync(dir)
      .filter(function (name) { return name.endsWith('.json'); })
      .sort();
  }
}

module.exports = Storage;
