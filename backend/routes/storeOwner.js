const express = require('express');
const { verifyToken, verifyRole } = require('../middleware/auth');
const {
  getDashboard,
  getRatings,
  updatePassword
} = require('../controllers/storeOwnerController');

const router = express.Router();

router.use(verifyToken);
router.use(verifyRole(['STORE_OWNER']));

router.get('/dashboard', getDashboard);
router.get('/ratings', getRatings);
router.put('/password', updatePassword);

module.exports = router;