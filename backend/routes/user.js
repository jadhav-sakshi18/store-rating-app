const express = require('express');
const { verifyToken, verifyRole } = require('../middleware/auth');
const {
  getStores,
  submitRating,
  updateRating,
  updatePassword,
  getProfile
} = require('../controllers/userController');

const router = express.Router();

router.use(verifyToken);

router.get('/stores', getStores);
router.post('/ratings/:storeId', submitRating);
router.put('/ratings/:storeId', updateRating);
router.put('/password', updatePassword);
router.get('/profile', getProfile);

module.exports = router;