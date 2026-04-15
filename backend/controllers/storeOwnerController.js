const bcrypt = require('bcryptjs');
const pool = require('../config/database');
const { validatePassword } = require('../middleware/validation');

const getDashboard = async (req, res) => {
  try {
    const userId = req.user.id;
    console.log('🔍 Store Owner Dashboard - User ID:', userId);

    const connection = await pool.getConnection();

    // Get all stores owned by this user
    const [stores] = await connection.query(
      'SELECT id FROM stores WHERE owner_id = ?',
      [userId]
    );

    console.log('📦 Stores owned:', stores.length);

    if (stores.length === 0) {
      console.log('⚠️ No stores found for this owner');
      connection.release();
      return res.json({ 
        averageRating: 0, 
        totalRatings: 0,
        storesOwned: 0 
      });
    }

    // Get store IDs
    const storeIds = stores.map(s => s.id);

    // Get ratings for all stores owned by this user
    const [ratingsData] = await connection.query(
      `SELECT 
        COALESCE(AVG(rating), 0) as averageRating, 
        COUNT(*) as totalRatings 
      FROM ratings 
      WHERE store_id IN (${storeIds.map(() => '?').join(',')})`,
      storeIds
    );

    console.log('⭐ Ratings Data:', ratingsData[0]);

    connection.release();

    res.json({
      averageRating: parseFloat(ratingsData[0].averageRating.toFixed(2)),
      totalRatings: parseInt(ratingsData[0].totalRatings),
      storesOwned: stores.length
    });
  } catch (error) {
    console.error('❌ Dashboard error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getRatings = async (req, res) => {
  try {
    const userId = req.user.id;
    const { sortBy = 'date', sortOrder = 'desc' } = req.query;

    console.log('🔍 Getting ratings for Store Owner - User ID:', userId);

    const connection = await pool.getConnection();

    // Get all stores owned by this user
    const [stores] = await connection.query(
      'SELECT id FROM stores WHERE owner_id = ?',
      [userId]
    );

    console.log('📦 Stores owned:', stores.length);

    if (stores.length === 0) {
      console.log('⚠️ No stores found for this owner');
      connection.release();
      return res.json([]);
    }

    const storeIds = stores.map(s => s.id);

    // Get ratings for all stores owned by this user
    let query = `
      SELECT 
        r.id,
        r.store_id,
        s.name as storeName,
        u.name as userName,
        u.email as userEmail,
        r.rating,
        DATE_FORMAT(r.created_at, '%Y-%m-%d %H:%i') as date
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      JOIN stores s ON r.store_id = s.id
      WHERE r.store_id IN (${storeIds.map(() => '?').join(',')})
    `;

    const params = storeIds;

    // Safe sorting
    const validSortFields = ['userName', 'userEmail', 'rating', 'date', 'storeName'];
    const sortByField = validSortFields.includes(sortBy) ? sortBy : 'date';
    const order = sortOrder === 'desc' ? 'DESC' : 'ASC';

    query += ` ORDER BY ${sortByField} ${order}`;

    console.log('📊 Query:', query);

    const [ratings] = await connection.query(query, params);
    
    console.log('✅ Ratings found:', ratings.length);

    connection.release();

    res.json(ratings);
  } catch (error) {
    console.error('❌ Get ratings error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updatePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const userId = req.user.id;

    // Validation
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ message: 'Old and new passwords are required' });
    }

    if (!validatePassword(newPassword)) {
      return res.status(400).json({ 
        message: 'Password must be 8-16 characters with at least one uppercase letter and one special character' 
      });
    }

    const connection = await pool.getConnection();

    // Get user
    const [users] = await connection.query('SELECT password FROM users WHERE id = ?', [userId]);
    if (users.length === 0) {
      connection.release();
      return res.status(404).json({ message: 'User not found' });
    }

    // Verify old password
    const isPasswordValid = await bcrypt.compare(oldPassword, users[0].password);
    if (!isPasswordValid) {
      connection.release();
      return res.status(400).json({ message: 'Incorrect current password' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await connection.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, userId]);

    connection.release();

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    console.error('❌ Update password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getDashboard,
  getRatings,
  updatePassword
};