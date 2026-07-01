const express = require('express');
const router = express.Router();
const repository = require('../models/repository');

// Get settings
router.get('/', async (req, res) => {
  try {
    const settings = await repository.getSettings();
    res.json(settings);
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Update settings
router.put('/', async (req, res) => {
  try {
    const updatedSettings = await repository.updateSettings(req.body);
    res.json(updatedSettings);
  } catch (error) {
    console.error('Error updating settings:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Reset database
router.post('/reset', async (req, res) => {
  try {
    await repository.resetDatabase();
    res.json({ success: true, message: 'Database reset to mock seed data successfully' });
  } catch (error) {
    console.error('Error resetting database:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
