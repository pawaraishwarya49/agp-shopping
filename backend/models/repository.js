const fs = require('fs').promises;
const path = require('path');
const { getIsConnected } = require('../config/db');
const { List, Item, Settings } = require('./mongooseSchemas');

const DATA_DIR = path.join(__dirname, '../data');

// Ensure directory exists for JSON fallback
async function ensureDataDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch (err) {
    if (err.code !== 'EEXIST') {
      console.error('Failed to create local data directory:', err);
    }
  }
}

// Utility to read JSON file
async function readJSONFile(filename, defaultValue = []) {
  await ensureDataDir();
  const filePath = path.join(DATA_DIR, filename);
  try {
    const data = await fs.readFile(filePath, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    if (err.code === 'ENOENT') {
      await writeJSONFile(filename, defaultValue);
      return defaultValue;
    }
    console.error(`Error reading ${filename}:`, err);
    return defaultValue;
  }
}

// Utility to write JSON file
async function writeJSONFile(filename, data) {
  await ensureDataDir();
  const filePath = path.join(DATA_DIR, filename);
  try {
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error(`Error writing ${filename}:`, err);
    return false;
  }
}

// Helper to generate a unique string ID
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

// Normalize DB docs to have both 'id' and '_id' uniformly
function normalize(obj) {
  if (!obj) return obj;
  
  // Check if it's an array
  if (Array.isArray(obj)) {
    return obj.map(normalize);
  }
  
  const doc = obj.toJSON ? obj.toJSON() : obj;
  const id = doc._id ? doc._id.toString() : doc.id;
  return {
    ...doc,
    id,
    _id: id
  };
}

// Mock seed data
const MOCK_LISTS = [
  { id: 'list-1', name: 'Weekly Groceries', createdAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString() },
  { id: 'list-2', name: 'Weekend Party Vibes', createdAt: new Date(Date.now() - 3600000 * 24 * 1).toISOString() }
];

const MOCK_ITEMS = [
  { id: 'item-1', listId: 'list-1', name: 'Avocado', quantity: 4, price: 1.5, category: 'Groceries', checked: true, createdAt: new Date(Date.now() - 3600000 * 2).toISOString() },
  { id: 'item-2', listId: 'list-1', name: 'Organic Milk 1L', quantity: 2, price: 2.8, category: 'Groceries', checked: false, createdAt: new Date(Date.now() - 3600000 * 1).toISOString() },
  { id: 'item-3', listId: 'list-1', name: 'Whole Wheat Bread', quantity: 1, price: 3.2, category: 'Groceries', checked: false, createdAt: new Date().toISOString() },
  
  { id: 'item-4', listId: 'list-2', name: 'Soundcore Bluetooth Speaker', quantity: 1, price: 39.99, category: 'Electronics', checked: false, createdAt: new Date(Date.now() - 3600000 * 5).toISOString() },
  { id: 'item-5', listId: 'list-2', name: 'Tortilla Chips Party Size', quantity: 3, price: 4.5, category: 'Groceries', checked: true, createdAt: new Date(Date.now() - 3600000 * 4).toISOString() },
  { id: 'item-6', listId: 'list-2', name: 'Guacamole Salsa Dip', quantity: 2, price: 3.5, category: 'Groceries', checked: true, createdAt: new Date(Date.now() - 3600000 * 3).toISOString() },
  { id: 'item-7', listId: 'list-2', name: 'Paper Cups Pack of 50', quantity: 1, price: 5.0, category: 'Home', checked: false, createdAt: new Date(Date.now() - 3600000 * 2).toISOString() }
];

const MOCK_SETTINGS = {
  theme: 'violet',
  soundEnabled: true,
  particlesEnabled: true
};

const repository = {
  // Lists
  async getLists() {
    if (getIsConnected()) {
      const lists = await List.find().sort({ createdAt: 1 });
      return normalize(lists);
    } else {
      const lists = await readJSONFile('lists.json', MOCK_LISTS);
      // Sort chronologically
      return lists.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    }
  },

  async createList(name) {
    if (getIsConnected()) {
      const newList = new List({ name });
      const saved = await newList.save();
      return normalize(saved);
    } else {
      const lists = await readJSONFile('lists.json', MOCK_LISTS);
      const newList = {
        id: generateId(),
        name,
        createdAt: new Date().toISOString()
      };
      lists.push(newList);
      await writeJSONFile('lists.json', lists);
      return normalize(newList);
    }
  },

  async deleteList(listId) {
    if (getIsConnected()) {
      await List.findByIdAndDelete(listId);
      await Item.deleteMany({ listId });
      return true;
    } else {
      let lists = await readJSONFile('lists.json', MOCK_LISTS);
      lists = lists.filter(l => l.id !== listId);
      await writeJSONFile('lists.json', lists);

      let items = await readJSONFile('items.json', MOCK_ITEMS);
      items = items.filter(i => i.listId !== listId);
      await writeJSONFile('items.json', items);
      return true;
    }
  },

  // Items
  async getItems(listId) {
    if (getIsConnected()) {
      const query = listId ? { listId } : {};
      const items = await Item.find(query).sort({ createdAt: 1 });
      return normalize(items);
    } else {
      const items = await readJSONFile('items.json', MOCK_ITEMS);
      const filtered = listId ? items.filter(i => i.listId === listId) : items;
      return filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    }
  },

  async createItem(itemData) {
    if (getIsConnected()) {
      const newItem = new Item({
        ...itemData,
        checked: itemData.checked || false
      });
      const saved = await newItem.save();
      return normalize(saved);
    } else {
      const items = await readJSONFile('items.json', MOCK_ITEMS);
      const newItem = {
        id: generateId(),
        listId: itemData.listId,
        name: itemData.name,
        quantity: Number(itemData.quantity) || 1,
        price: Number(itemData.price) || 0,
        category: itemData.category || 'Other',
        checked: itemData.checked || false,
        createdAt: new Date().toISOString()
      };
      items.push(newItem);
      await writeJSONFile('items.json', items);
      return normalize(newItem);
    }
  },

  async updateItem(itemId, itemData) {
    if (getIsConnected()) {
      const updated = await Item.findByIdAndUpdate(
        itemId,
        { $set: itemData },
        { new: true }
      );
      return normalize(updated);
    } else {
      const items = await readJSONFile('items.json', MOCK_ITEMS);
      const idx = items.findIndex(i => i.id === itemId);
      if (idx !== -1) {
        items[idx] = {
          ...items[idx],
          ...itemData,
          quantity: itemData.quantity !== undefined ? Number(itemData.quantity) : items[idx].quantity,
          price: itemData.price !== undefined ? Number(itemData.price) : items[idx].price
        };
        await writeJSONFile('items.json', items);
        return normalize(items[idx]);
      }
      return null;
    }
  },

  async deleteItem(itemId) {
    if (getIsConnected()) {
      await Item.findByIdAndDelete(itemId);
      return true;
    } else {
      let items = await readJSONFile('items.json', MOCK_ITEMS);
      items = items.filter(i => i.id !== itemId);
      await writeJSONFile('items.json', items);
      return true;
    }
  },

  // Settings
  async getSettings() {
    if (getIsConnected()) {
      let settings = await Settings.findOne();
      if (!settings) {
        settings = new Settings(MOCK_SETTINGS);
        await settings.save();
      }
      return normalize(settings);
    } else {
      const settings = await readJSONFile('settings.json', MOCK_SETTINGS);
      return normalize(settings);
    }
  },

  async updateSettings(settingsData) {
    if (getIsConnected()) {
      const settings = await Settings.findOneAndUpdate(
        {},
        { $set: settingsData },
        { new: true, upsert: true }
      );
      return normalize(settings);
    } else {
      let settings = await readJSONFile('settings.json', MOCK_SETTINGS);
      settings = {
        ...settings,
        ...settingsData
      };
      await writeJSONFile('settings.json', settings);
      return normalize(settings);
    }
  },

  // Reset database back to default seed data
  async resetDatabase() {
    if (getIsConnected()) {
      await List.deleteMany({});
      await Item.deleteMany({});
      await Settings.deleteMany({});
      
      const lists = await List.insertMany(MOCK_LISTS.map(({ id, ...rest }) => rest));
      
      // Map mock items to their new database listIds
      const listMap = {
        'list-1': lists[0]._id.toString(),
        'list-2': lists[1]._id.toString()
      };

      const adjustedItems = MOCK_ITEMS.map(({ id, ...item }) => ({
        ...item,
        listId: listMap[item.listId] || item.listId
      }));

      await Item.insertMany(adjustedItems);
      const settings = new Settings(MOCK_SETTINGS);
      await settings.save();
      return true;
    } else {
      await writeJSONFile('lists.json', MOCK_LISTS);
      await writeJSONFile('items.json', MOCK_ITEMS);
      await writeJSONFile('settings.json', MOCK_SETTINGS);
      return true;
    }
  }
};

module.exports = repository;
