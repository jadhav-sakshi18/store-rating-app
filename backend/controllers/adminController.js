const bcrypt = require('bcryptjs');
const pool = require('../config/database');
const { validateEmail, validatePassword, validateName, validateAddress } = require('../middleware/validation');

const getDashboard = async (req, res) => {
  try {
    const connection = await pool.getConnection();

    const [userCount] = await connection.query('SELECT COUNT(*) as count FROM users');
    const [storeCount] = await connection.query('SELECT COUNT(*) as count FROM stores');
    const [ratingCount] = await connection.query('SELECT COUNT(*) as count FROM ratings');

    connection.release();

    res.json({
      totalUsers: userCount[0].count,
      totalStores: storeCount[0].count,
      totalRatings: ratingCount[0].count
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getUsers = async (req, res) => {
  try {
    const { name, email, role, sortBy = 'name', sortOrder = 'asc' } = req.query;

    let query = 'SELECT id, name, email, address, role FROM users WHERE 1=1';
    const params = [];

    if (name) {
      query += ' AND name LIKE ?';
      params.push(`%${name}%`);
    }

    if (email) {
      query += ' AND email LIKE ?';
      params.push(`%${email}%`);
    }

    if (role) {
      query += ' AND role = ?';
      params.push(role);
    }

    // Safe sorting
    const validSortFields = ['name', 'email', 'address', 'role', 'created_at'];
    const sortByField = validSortFields.includes(sortBy) ? sortBy : 'name';
    const order = sortOrder === 'desc' ? 'DESC' : 'ASC';

    query += ` ORDER BY ${sortByField} ${order}`;

    const connection = await pool.getConnection();
    const [users] = await connection.query(query, params);
    connection.release();

    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getStores = async (req, res) => {
  try {
    const { sortBy = 'name', sortOrder = 'asc' } = req.query;

    let query = `
      SELECT 
        s.id,
        s.name,
        s.email,
        s.address,
        COALESCE(AVG(r.rating), 0) as rating
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      GROUP BY s.id
    `;

    // Safe sorting
    const validSortFields = ['name', 'email', 'address', 'rating'];
    const sortByField = validSortFields.includes(sortBy) ? sortBy : 'name';
    const order = sortOrder === 'desc' ? 'DESC' : 'ASC';

    query += ` ORDER BY ${sortByField} ${order}`;

    const connection = await pool.getConnection();
    const [stores] = await connection.query(query);
    connection.release();

    res.json(stores);
  } catch (error) {
    console.error('Get stores error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const addUser = async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;

    // Validation
    if (!name || !email || !password || !address || !role) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (!validateName(name)) {
      return res.status(400).json({ message: 'Name must be between 20 and 60 characters' });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    if (!validateAddress(address)) {
      return res.status(400).json({ message: 'Address must not exceed 400 characters' });
    }

    if (!validatePassword(password)) {
      return res.status(400).json({ 
        message: 'Password must be 8-16 characters with at least one uppercase letter and one special character' 
      });
    }

    if (!['ADMIN', 'NORMAL_USER', 'STORE_OWNER'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    // Check if user exists
    const connection = await pool.getConnection();
    const [existingUsers] = await connection.query('SELECT * FROM users WHERE email = ?', [email]);

    if (existingUsers.length > 0) {
      connection.release();
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const [result] = await connection.query(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, address, role]
    );

    connection.release();

    res.status(201).json({
      success: true,
      user: {
        id: result.insertId,
        name,
        email,
        address,
        role
      },
      message: 'User created successfully'
    });
  } catch (error) {
    console.error('Add user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const addStore = async (req, res) => {
  try {
    const { name, email, address } = req.body;

    // Validation
    if (!name || !email || !address) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (!validateName(name)) {
      return res.status(400).json({ message: 'Name must be between 20 and 60 characters' });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    if (!validateAddress(address)) {
      return res.status(400).json({ message: 'Address must not exceed 400 characters' });
    }

    // Check if store exists
    const connection = await pool.getConnection();
    const [existingStores] = await connection.query('SELECT * FROM stores WHERE email = ?', [email]);

    if (existingStores.length > 0) {
      connection.release();
      return res.status(400).json({ message: 'Store email already registered' });
    }

    // Insert store
    const [result] = await connection.query(
      'INSERT INTO stores (name, email, address) VALUES (?, ?, ?)',
      [name, email, address]
    );

    connection.release();

    res.status(201).json({
      success: true,
      store: {
        id: result.insertId,
        name,
        email,
        address,
        rating: 0
      },
      message: 'Store created successfully'
    });
  } catch (error) {
    console.error('Add store error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getUserDetails = async (req, res) => {
  try {
    const { userId } = req.params;

    const connection = await pool.getConnection();
    const [users] = await connection.query(
      'SELECT id, name, email, address, role FROM users WHERE id = ?',
      [userId]
    );

    if (users.length === 0) {
      connection.release();
      return res.status(404).json({ message: 'User not found' });
    }

    const user = users[0];

    // If store owner, get store rating
    if (user.role === 'STORE_OWNER') {
      const [stores] = await connection.query(
        'SELECT COALESCE(AVG(r.rating), 0) as rating FROM stores s LEFT JOIN ratings r ON s.id = r.store_id WHERE s.owner_id = ?',
        [userId]
      );
      user.rating = stores[0].rating;
    }

    connection.release();
    res.json(user);
  } catch (error) {
    console.error('Get user details error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const connection = await pool.getConnection();
    const [result] = await connection.query('DELETE FROM users WHERE id = ?', [userId]);

    if (result.affectedRows === 0) {
      connection.release();
      return res.status(404).json({ message: 'User not found' });
    }

    connection.release();
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteStore = async (req, res) => {
  try {
    const { storeId } = req.params;

    const connection = await pool.getConnection();
    const [result] = await connection.query('DELETE FROM stores WHERE id = ?', [storeId]);

    if (result.affectedRows === 0) {
      connection.release();
      return res.status(404).json({ message: 'Store not found' });
    }

    connection.release();
    res.json({ success: true, message: 'Store deleted successfully' });
  } catch (error) {
    console.error('Delete store error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getDashboard,
  getUsers,
  getStores,
  addUser,
  addStore,
  getUserDetails,
  deleteUser,
  deleteStore
};