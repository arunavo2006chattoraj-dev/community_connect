import fs from 'fs';
import path from 'path';
import { dbConfig } from '../config/db.js';

class LocalJSONCollection {
  constructor(name) {
    this.name = name;
    this.filePath = path.join(dbConfig.localDbDir, `${name.toLowerCase()}s.json`);
  }

  _read() {
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([], null, 2));
      return [];
    }
    try {
      const content = fs.readFileSync(this.filePath, 'utf-8');
      return JSON.parse(content || '[]');
    } catch (e) {
      console.error(`Error reading local db file ${this.name}:`, e);
      return [];
    }
  }

  _write(data) {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
    } catch (e) {
      console.error(`Error writing local db file ${this.name}:`, e);
    }
  }

  async find(filter = {}) {
    const data = this._read();
    return data.filter(item => {
      for (let key in filter) {
        if (filter[key] === undefined) continue;

        // Custom handling for queries like { status: { $ne: 'Resolved' } }
        if (filter[key] && typeof filter[key] === 'object' && '$ne' in filter[key]) {
          if (item[key] === filter[key].$ne) return false;
          continue;
        }

        // Custom handling for array check like $in
        if (filter[key] && typeof filter[key] === 'object' && '$in' in filter[key]) {
          const list = filter[key].$in;
          if (!Array.isArray(list) || !list.includes(item[key])) return false;
          continue;
        }

        if (item[key] !== filter[key]) {
          return false;
        }
      }
      return true;
    });
  }

  async findOne(filter = {}) {
    const records = await this.find(filter);
    return records.length ? records[0] : null;
  }

  async findById(id) {
    return this.findOne({ _id: id });
  }

  async create(doc) {
    const data = this._read();
    const newDoc = {
      _id: Math.random().toString(36).substring(2, 9),
      ...doc,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    data.push(newDoc);
    this._write(data);
    return newDoc;
  }

  async findByIdAndUpdate(id, update, options = { new: true }) {
    const data = this._read();
    const idx = data.findIndex(item => item._id === id);
    if (idx === -1) return null;

    const item = data[idx];
    let updatedItem = { ...item };

    // Support nested operators like $inc, $push and $pull
    if (update.$inc) {
      for (let key in update.$inc) {
        const val = parseFloat(update.$inc[key]) || 0;
        updatedItem[key] = (parseFloat(updatedItem[key]) || 0) + val;
      }
    }

    if (update.$push) {
      for (let key in update.$push) {
        if (!updatedItem[key]) updatedItem[key] = [];
        const pushVal = update.$push[key];
        if (pushVal && typeof pushVal === 'object' && '$each' in pushVal) {
          if (Array.isArray(pushVal.$each)) {
            updatedItem[key].push(...pushVal.$each);
          }
        } else {
          updatedItem[key].push(pushVal);
        }
      }
    }

    if (update.$pull) {
      for (let key in update.$pull) {
        if (Array.isArray(updatedItem[key])) {
          updatedItem[key] = updatedItem[key].filter(val => val !== update.$pull[key]);
        }
      }
    }

    // Direct fields update, excluding operators
    const directUpdates = { ...update };
    delete directUpdates.$push;
    delete directUpdates.$pull;
    delete directUpdates.$inc;

    updatedItem = {
      ...updatedItem,
      ...directUpdates,
      updatedAt: new Date().toISOString()
    };

    data[idx] = updatedItem;
    this._write(data);
    return updatedItem;
  }

  async findByIdAndDelete(id) {
    const data = this._read();
    const idx = data.findIndex(item => item._id === id);
    if (idx === -1) return null;
    const removed = data.splice(idx, 1);
    this._write(data);
    return removed[0];
  }

  async countDocuments(filter = {}) {
    const records = await this.find(filter);
    return records.length;
  }
}

export const createDualModel = (modelName, mongooseModel) => {
  const localCol = new LocalJSONCollection(modelName);

  return {
    find: async (query) => {
      if (dbConfig.isMongo) return mongooseModel.find(query).lean();
      return localCol.find(query);
    },
    findOne: async (query) => {
      if (dbConfig.isMongo) return mongooseModel.findOne(query).lean();
      return localCol.findOne(query);
    },
    findById: async (id) => {
      if (dbConfig.isMongo) return mongooseModel.findById(id).lean();
      return localCol.findById(id);
    },
    create: async (doc) => {
      if (dbConfig.isMongo) {
        const created = await mongooseModel.create(doc);
        return created.toObject();
      }
      return localCol.create(doc);
    },
    findByIdAndUpdate: async (id, update, options) => {
      if (dbConfig.isMongo) {
        const updated = await mongooseModel.findByIdAndUpdate(id, update, { ...options, new: true }).lean();
        return updated;
      }
      return localCol.findByIdAndUpdate(id, update, options);
    },
    findByIdAndDelete: async (id) => {
      if (dbConfig.isMongo) return mongooseModel.findByIdAndDelete(id).lean();
      return localCol.findByIdAndDelete(id);
    },
    countDocuments: async (query) => {
      if (dbConfig.isMongo) return mongooseModel.countDocuments(query);
      return localCol.countDocuments(query);
    },
    isMongo: () => dbConfig.isMongo,
    rawModel: mongooseModel
  };
};
