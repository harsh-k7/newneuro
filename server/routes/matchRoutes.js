const express = require('express');
const { auth } = require('../middleware/auth');
const {
  createMatch,
  getMyMatches,
  getIdeaMatches,
  updateMatchStatus,
  getMatch,
  deleteMatch,
  getMatchStats
} = require('../controllers/matchController');

const router = express.Router();

// All match routes require authentication
router.use(auth);

// Match CRUD operations
router.post('/', createMatch);
router.get('/my-matches', getMyMatches);
router.get('/stats', getMatchStats);
router.get('/idea/:ideaId', getIdeaMatches);
router.get('/:id', getMatch);
router.put('/:id', updateMatchStatus);
router.delete('/:id', deleteMatch);

module.exports = router;
