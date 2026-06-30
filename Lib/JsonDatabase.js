/**
 * JsonDatabase - A synchronous drop-in replacement for wio.db's JsonDatabase.
 * Uses Node.js built-in `fs` so it works on Railway without any private registry.
 */

const fs = require("fs");
const path = require("path");

function getNestedValue(obj, keyPath) {
    const keys = keyPath.split(".");
    let current = obj;
    for (const key of keys) {
        if (current === null || current === undefined || typeof current !== "object") {
            return undefined;
        }
        current = current[key];
    }
    return current;
}

function setNestedValue(obj, keyPath, value) {
    const keys = keyPath.split(".");
    let current = obj;
    for (let i = 0; i < keys.length - 1; i++) {
        const key = keys[i];
        if (current[key] === null || current[key] === undefined || typeof current[key] !== "object") {
            current[key] = {};
        }
        current = current[key];
    }
    current[keys[keys.length - 1]] = value;
}

function deleteNestedValue(obj, keyPath) {
    const keys = keyPath.split(".");
    let current = obj;
    for (let i = 0; i < keys.length - 1; i++) {
        const key = keys[i];
        if (current[key] === null || current[key] === undefined || typeof current[key] !== "object") {
            return;
        }
        current = current[key];
    }
    delete current[keys[keys.length - 1]];
}

function hasNestedValue(obj, keyPath) {
    const keys = keyPath.split(".");
    let current = obj;
    for (const key of keys) {
        if (current === null || current === undefined || typeof current !== "object" || !Object.prototype.hasOwnProperty.call(current, key)) {
            return false;
        }
        current = current[key];
    }
    return true;
}

class JsonDatabase {
    constructor(options = {}) {
        // Support both { databasePath } and { path } for compatibility
        this.filePath = options.databasePath || options.path;
        if (!this.filePath) {
            throw new Error("JsonDatabase: databasePath option is required.");
        }

        // Ensure directory exists
        const dir = path.dirname(this.filePath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }

        // Load or initialize data
        if (fs.existsSync(this.filePath)) {
            try {
                const raw = fs.readFileSync(this.filePath, "utf8");
                this._data = JSON.parse(raw);
            } catch (e) {
                this._data = {};
            }
        } else {
            this._data = {};
            this._save();
        }
    }

    _save() {
        fs.writeFileSync(this.filePath, JSON.stringify(this._data, null, 2), "utf8");
    }

    /**
     * Get a value by dot-notation key.
     */
    get(key) {
        if (!key) return this._data;
        return getNestedValue(this._data, key);
    }

    /**
     * Set a value by dot-notation key.
     */
    set(key, value) {
        setNestedValue(this._data, key, value);
        this._save();
        return this;
    }

    /**
     * Check if a key exists.
     */
    has(key) {
        return hasNestedValue(this._data, key);
    }

    /**
     * Delete a key.
     */
    delete(key) {
        deleteNestedValue(this._data, key);
        this._save();
        return this;
    }

    /**
     * Delete all data.
     */
    deleteAll() {
        this._data = {};
        this._save();
        return this;
    }

    /**
     * Add a number to an existing value (creates it if it doesn't exist).
     */
    add(key, amount) {
        const current = getNestedValue(this._data, key);
        const currentNum = Number(current) || 0;
        const addNum = Number(amount) || 0;
        setNestedValue(this._data, key, currentNum + addNum);
        this._save();
        return this;
    }

    /**
     * Subtract a number from an existing value.
     */
    subtract(key, amount) {
        const current = getNestedValue(this._data, key);
        const currentNum = Number(current) || 0;
        const subNum = Number(amount) || 0;
        setNestedValue(this._data, key, currentNum - subNum);
        this._save();
        return this;
    }

    /**
     * Push a value into an array at the given key.
     */
    push(key, value) {
        const current = getNestedValue(this._data, key);
        const arr = Array.isArray(current) ? current : [];
        arr.push(value);
        setNestedValue(this._data, key, arr);
        this._save();
        return this;
    }

    /**
     * Pull (remove) a value from an array at the given key.
     */
    pull(key, value) {
        const current = getNestedValue(this._data, key);
        if (!Array.isArray(current)) return this;
        const filtered = current.filter(item => item !== value);
        setNestedValue(this._data, key, filtered);
        this._save();
        return this;
    }

    /**
     * Return all entries as an array of { ID, data } objects (wio.db format).
     */
    all() {
        return Object.entries(this._data).map(([id, data]) => ({ ID: id, data }));
    }

    /**
     * Return the number of top-level keys.
     */
    size() {
        return Object.keys(this._data).length;
    }

    /**
     * Reload data from disk.
     */
    reload() {
        try {
            const raw = fs.readFileSync(this.filePath, "utf8");
            this._data = JSON.parse(raw);
        } catch (e) {
            this._data = {};
        }
        return this;
    }
}

module.exports = { JsonDatabase };
