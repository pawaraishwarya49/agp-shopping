const express = require('express');
const router = express.Router();
const repository = require('../models/repository');

// Get items for a list
router.get('/', async (req, res) => {
  try {
    const { listId } = req.query;
    const targetListId = (listId === 'all' || !listId) ? null : listId;
    const items = await repository.getItems(targetListId);
    res.json(items);
  } catch (error) {
    console.error('Error fetching items:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Create an item
router.post('/', async (req, res) => {
  try {
    const { listId, name, quantity, price, category } = req.body;
    if (!listId || !name) {
      return res.status(400).json({ error: 'listId and name are required' });
    }
    const newItem = await repository.createItem({
      listId,
      name,
      quantity,
      price,
      category
    });
    res.status(201).json(newItem);
  } catch (error) {
    console.error('Error creating item:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Update an item
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updatedItem = await repository.updateItem(id, req.body);
    if (!updatedItem) {
      return res.status(404).json({ error: 'Item not found' });
    }
    res.json(updatedItem);
  } catch (error) {
    console.error('Error updating item:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Delete an item
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await repository.deleteItem(id);
    res.json({ success: true, message: 'Item deleted successfully' });
  } catch (error) {
    console.error('Error deleting item:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
