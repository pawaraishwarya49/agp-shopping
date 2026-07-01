const express = require('express');
const router = express.Router();
const repository = require('../models/repository');

// Get all lists
router.get('/', async (req, res) => {
  try {
    const lists = await repository.getLists();
    res.json(lists);
  } catch (error) {
    console.error('Error fetching lists:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Create a list
router.post('/', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }
    const newList = await repository.createList(name);
    res.status(201).json(newList);
  } catch (error) {
    console.error('Error creating list:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Delete a list
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await repository.deleteList(id);
    res.json({ success: true, message: 'List deleted successfully' });
  } catch (error) {
    console.error('Error deleting list:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
