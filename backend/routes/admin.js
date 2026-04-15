const express = require('express');
const { verifyToken, verifyRole } = require('../middleware/auth');
const {
  getDashboard,
  getUsers,
  getStores,
  addUser,
  addStore,
  getUserDetails,
  deleteUser,
  deleteStore
} = require('../controllers/adminController');

const router = express.Router();

router.use(verifyToken);
router.use(verifyRole(['ADMIN']));

router.get('/dashboard', getDashboard);
router.get('/users', getUsers);
router.get('/stores', getStores);
router.post('/users', addUser);
router.post('/stores', addStore);
router.get('/users/:userId', getUserDetails);
router.delete('/users/:userId', deleteUser);
router.delete('/stores/:storeId', deleteStore);

module.exports = router;