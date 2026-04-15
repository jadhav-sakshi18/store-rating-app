const bcrypt = require('bcryptjs');
const pool = require('../config/database');
const { validatePassword } = require('../middleware/validation');

const getStores = async (req, res) => {
  try {
    const { search, sortBy = 'name', sortOrder = 'asc' } = req.query;
    const userId = req.user.id;

    let query = `
      SELECT 
        s.id,
        s.name,
        s.address,
        COALESCE(AVG(r.rating), 0) as averageRating,
        (SELECT rating FROM ratings WHERE user_id = ? AND store_id = s.id LIMIT 1) as userRating
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE 1=1
    `;
    const params = [userId];

    if (search) {
      query += ' AND (s.name LIKE ? OR s.address LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ' GROUP BY s.id';

    // Safe sorting
    const validSortFields = ['name', 'address', 'averageRating'];
    const sortByField = validSortFields.includes(sortBy) ? sortBy : 'name';
    const order = sortOrder === 'desc' ? 'DESC' : 'ASC';

    query += ` ORDER BY ${sortByField} ${order}`;

    const connection = await pool.getConnection();
    const [stores] = await connection.query(query, params);
    connection.release();

    res.json(stores);
  } catch (error) {
    console.error('Get stores error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const submitRating = async (req, res) => {
  try {
    const { storeId } = req.params;
    const { rating } = req.body;
    const userId = req.user.id;

    // Validation
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    const connection = await pool.getConnection();

    // Check if store exists
    const [stores] = await connection.query('SELECT * FROM stores WHERE id = ?', [storeId]);
    if (stores.length === 0) {
      connection.release();
      return res.status(404).json({ message: 'Store not found' });
    }

    // Check if rating already exists
    const [existingRatings] = await connection.query(
      'SELECT * FROM ratings WHERE user_id = ? AND store_id = ?',
      [userId, storeId]
    );

    if (existingRatings.length > 0) {
      connection.release();
      return res.status(400).json({ message: 'You have already rated this store. Use update endpoint instead.' });
    }

    // Insert rating
    const [result] = await connection.query(
      'INSERT INTO ratings (user_id, store_id, rating) VALUES (?, ?, ?)',
      [userId, storeId, rating]
    );

    connection.release();

    res.status(201).json({
      success: true,
      message: 'Rating submitted successfully',
      rating: {
        id: result.insertId,
        storeId,
        userId,
        rating
      }
    });
  } catch (error) {
    console.error('Submit rating error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const updateRating = async (req, res) => {
  try {
    const { storeId } = req.params;
    const { rating } = req.body;
    const userId = req.user.id;

    // Validation
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    const connection = await pool.getConnection();

    // Update rating
    const [result] = await connection.query(
      'UPDATE ratings SET rating = ? WHERE user_id = ? AND store_id = ?',
      [rating, userId, storeId]
    );

    if (result.affectedRows === 0) {
      connection.release();
      return res.status(404).json({ message: 'Rating not found' });
    }

    connection.release();

    res.json({
      success: true,
      message: 'Rating updated successfully'
    });
  } catch (error) {
    console.error('Update rating error:', error);
    res.status(500).json({ message: 'Server error' });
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
    console.error('Update password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const connection = await pool.getConnection();
    const [users] = await connection.query(
      'SELECT id, name, email, address, role FROM users WHERE id = ?',
      [userId]
    );
    connection.release();

    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(users[0]);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getStores,
  submitRating,
  updateRating,
  updatePassword,
  getProfile
};