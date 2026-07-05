const express = require('express');
const router = express.Router();
const Lead = require('../models/Lead');
const { protect } = require('../middleware/authMiddleware');

// @route   GET /api/leads
// @desc    Get all leads
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 });
    res.json(leads);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   POST /api/leads
// @desc    Create a new lead (e.g. from public website contact form)
// @access  Public (so website can submit without login)
router.post('/', async (req, res) => {
  const { name, email, source } = req.body;
  const newLead = new Lead({ name, email, source });
  try {
    const savedLead = await newLead.save();
    res.status(201).json(savedLead);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// @route   PUT /api/leads/:id
// @desc    Update lead status or add a note
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    const { status, noteText } = req.body;
    const lead = await Lead.findById(req.params.id);
    
    if (!lead) return res.status(404).json({ message: 'Lead not found' });

    if (status) lead.status = status;
    if (noteText) lead.notes.push({ text: noteText });

    const updatedLead = await lead.save();
    res.json(updatedLead);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
