'use strict';

const fs = require('fs').promises;
const path = require('path');

/**
 * A tiny persistence layer over the file system.
 *
 * The whole application treats the file system as its database, and this module
 * is the *only* place that talks to `fs` directly. Everything above it works
 * with plain JavaScript objects, which keeps the storage concern isolated and
 * swappable (you could replace this with a real DB without touching the
 * services).
 *
 * A store is rooted at a single base directory. Tests point it at a throwaway
 * temp directory; the app points it at `./data`.
 */
function createFileStore(baseDir) {
  /** Resolve a path segment list to an absolute path inside the store. */
  const resolve = (...segments) => path.join(baseDir, ...segments);

  /** Create a directory (and parents) if it does not already exist. */
  async function ensureDir(...segments) {
    const dir = resolve(...segments);
    await fs.mkdir(dir, { recursive: true });
    return dir;
  }

  /** Does a file/directory exist at the given relative path? */
  async function exists(...segments) {
    try {
      await fs.access(resolve(...segments));
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Read and parse a JSON file.
   * @returns the parsed value, or `null` if the file does not exist.
   * @throws if the file exists but contains invalid JSON.
   */
  async function readJson(...segments) {
    const file = resolve(...segments);
    let raw;
    try {
      raw = await fs.readFile(file, 'utf8');
    } catch (err) {
      if (err.code === 'ENOENT') return null;
      throw err;
    }
    try {
      return JSON.parse(raw);
    } catch (err) {
      throw new Error(`Corrupt JSON in ${file}: ${err.message}`);
    }
  }

  /**
   * Serialize a value to a JSON file, creating parent directories as needed.
   * Writes are pretty-printed so the on-disk "database" stays human-readable.
   */
  async function writeJson(segments, value) {
    const parts = Array.isArray(segments) ? segments : [segments];
    const file = resolve(...parts);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, JSON.stringify(value, null, 2) + '\n', 'utf8');
    return file;
  }

  /**
   * List the file names within a directory, optionally filtered by extension.
   * @param {object} [opts]
   * @param {string} [opts.extension] - e.g. '.json' to only return JSON files.
   * @param {boolean} [opts.stripExtension] - return names without the extension.
   * @returns {Promise<string[]>} sorted file names (empty if the dir is absent).
   */
  async function list(segments, { extension, stripExtension = false } = {}) {
    const parts = Array.isArray(segments) ? segments : [segments];
    const dir = resolve(...parts);
    let entries;
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch (err) {
      if (err.code === 'ENOENT') return [];
      throw err;
    }
    let names = entries.filter((e) => e.isFile()).map((e) => e.name);
    if (extension) names = names.filter((n) => n.endsWith(extension));
    if (stripExtension && extension) {
      names = names.map((n) => n.slice(0, -extension.length));
    }
    return names.sort();
  }

  return { baseDir, resolve, ensureDir, exists, readJson, writeJson, list };
}

module.exports = { createFileStore };
