const express = require('express');
const { auth, optionalAuth } = require('../middleware/auth');
const {
  submitIdea,
  getIdeas,
  getMyIdeas,
  getIdea,
  updateIdea,
  deleteIdea,
  getAISuggestions
} = require('../controllers/ideaController');

const router = express.Router();

// Public routes (with optional auth for personalization)
router.get('/', optionalAuth, getIdeas);
router.get('/suggestions', auth, getAISuggestions);
router.get('/:id', optionalAuth, getIdea);

// Protected routes
router.post('/', auth, submitIdea);
router.get('/user/my-ideas', auth, getMyIdeas);
router.put('/:id', auth, updateIdea);
router.delete('/:id', auth, deleteIdea);

module.exports = router;
