const mongoose = require('mongoose');

const ListSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const ItemSchema = new mongoose.Schema({
  listId: {
    type: String, // String to easily match JSON file IDs or Mongoose ObjectIds
    required: true
  },
  name: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    default: 1
  },
  price: {
    type: Number,
    default: 0
  },
  category: {
    type: String,
    default: 'Other'
  },
  checked: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const SettingsSchema = new mongoose.Schema({
  theme: {
    type: String,
    default: 'violet'
  },
  soundEnabled: {
    type: Boolean,
    default: true
  },
  particlesEnabled: {
    type: Boolean,
    default: true
  }
});

const List = mongoose.model('List', ListSchema);
const Item = mongoose.model('Item', ItemSchema);
const Settings = mongoose.model('Settings', SettingsSchema);

module.exports = {
  List,
  Item,
  Settings
};
