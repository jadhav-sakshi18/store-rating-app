import React, { useState, useEffect } from 'react';
import { useFormik } from 'formik';
import Navbar from '../components/Navbar';
import Table from '../components/Table';
import Modal from '../components/Modal';
import FormInput from '../components/FormInput';
import { adminAPI } from '../services/api';
import { userFormSchema, storeFormSchema } from '../utils/validationSchemas';
import { USER_ROLES } from '../utils/constants';
import '../styles/Dashboard.css';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dashboard, setDashboard] = useState(null);
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('addUser');
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });
  const [filterName, setFilterName] = useState('');
  const [filterEmail, setFilterEmail] = useState('');
  const [filterRole, setFilterRole] = useState('');

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getDashboard();
      setDashboard(response.data);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      setLoading(true);
      const filters = {
        name: filterName,
        email: filterEmail,
        role: filterRole,
      };
      const sort = {
        sortBy: sortConfig.key,
        sortOrder: sortConfig.direction,
      };
      const response = await adminAPI.getUsers(filters, sort);
      setUsers(response.data);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStores = async () => {
    try {
      setLoading(true);
      const sort = {
        sortBy: sortConfig.key,
        sortOrder: sortConfig.direction,
      };
      const response = await adminAPI.getStores({}, sort);
      setStores(response.data);
    } catch (error) {
      console.error('Error loading stores:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'users') {
      loadUsers();
    } else if (activeTab === 'stores') {
      loadStores();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, filterName, filterEmail, filterRole, sortConfig]);

  const userFormik = useFormik({
    initialValues: {
      name: '',
      email: '',
      address: '',
      password: '',
      role: USER_ROLES.NORMAL_USER,
    },
    validationSchema: userFormSchema,
    onSubmit: async (values) => {
      try {
        await adminAPI.addUser(values);
        setShowModal(false);
        userFormik.resetForm();
        loadUsers();
      } catch (error) {
        console.error('Error adding user:', error);
      }
    },
  });

  const storeFormik = useFormik({
    initialValues: {
      name: '',
      email: '',
      address: '',
    },
    validationSchema: storeFormSchema,
    onSubmit: async (values) => {
      try {
        await adminAPI.addStore(values);
        setShowModal(false);
        storeFormik.resetForm();
        loadStores();
      } catch (error) {
        console.error('Error adding store:', error);
      }
    },
  });

  const handleSort = (key, direction) => {
    setSortConfig({ key, direction });
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await adminAPI.deleteUser(userId);
        loadUsers();
      } catch (error) {
        console.error('Error deleting user:', error);
      }
    }
  };

  const handleDeleteStore = async (storeId) => {
    if (window.confirm('Are you sure you want to delete this store?')) {
      try {
        await adminAPI.deleteStore(storeId);
        loadStores();
      } catch (error) {
        console.error('Error deleting store:', error);
      }
    }
  };

  const userColumns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address' },
    { key: 'role', label: 'Role', sortable: true },
  ];

  const storeColumns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address' },
    { key: 'rating', label: 'Average Rating' },
  ];

  return (
    <div>
      <Navbar />
      <div className="dashboard-container">
        <div className="dashboard-tabs">
          <button
            className={`tab-button ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard
          </button>
          <button
            className={`tab-button ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            Users
          </button>
          <button
            className={`tab-button ${activeTab === 'stores' ? 'active' : ''}`}
            onClick={() => setActiveTab('stores')}
          >
            Stores
          </button>
        </div>

        {activeTab === 'dashboard' && (
          <div className="dashboard-content">
            <h2>Dashboard Overview</h2>
            {dashboard && (
              <div className="stats-container">
                <div className="stat-card">
                  <h3>Total Users</h3>
                  <p className="stat-number">{dashboard.totalUsers}</p>
                </div>
                <div className="stat-card">
                  <h3>Total Stores</h3>
                  <p className="stat-number">{dashboard.totalStores}</p>
                </div>
                <div className="stat-card">
                  <h3>Total Ratings</h3>
                  <p className="stat-number">{dashboard.totalRatings}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'users' && (
          <div className="dashboard-content">
            <div className="section-header">
              <h2>Users Management</h2>
              <button
                className="btn-primary"
                onClick={() => {
                  setModalType('addUser');
                  setShowModal(true);
                }}
              >
                Add New User
              </button>
            </div>

            <div className="filters-container">
              <input
                type="text"
                placeholder="Filter by name..."
                value={filterName}
                onChange={(e) => setFilterName(e.target.value)}
                className="filter-input"
              />
              <input
                type="email"
                placeholder="Filter by email..."
                value={filterEmail}
                onChange={(e) => setFilterEmail(e.target.value)}
                className="filter-input"
              />
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="filter-input"
              >
                <option value="">All Roles</option>
                <option value={USER_ROLES.ADMIN}>Admin</option>
                <option value={USER_ROLES.NORMAL_USER}>Normal User</option>
                <option value={USER_ROLES.STORE_OWNER}>Store Owner</option>
              </select>
            </div>

            <Table
              columns={userColumns}
              data={users}
              loading={loading}
              onSort={handleSort}
              sortConfig={sortConfig}
              onDelete={handleDeleteUser}
            />
          </div>
        )}

        {activeTab === 'stores' && (
          <div className="dashboard-content">
            <div className="section-header">
              <h2>Stores Management</h2>
              <button
                className="btn-primary"
                onClick={() => {
                  setModalType('addStore');
                  setShowModal(true);
                }}
              >
                Add New Store
              </button>
            </div>

            <Table
              columns={storeColumns}
              data={stores}
              loading={loading}
              onSort={handleSort}
              sortConfig={sortConfig}
              onDelete={handleDeleteStore}
            />
          </div>
        )}

        <Modal
          isOpen={showModal}
          title={modalType === 'addUser' ? 'Add New User' : 'Add New Store'}
          onClose={() => setShowModal(false)}
          onSubmit={() => {
            if (modalType === 'addUser') {
              userFormik.handleSubmit();
            } else {
              storeFormik.handleSubmit();
            }
          }}
          submitText="Add"
        >
          {modalType === 'addUser' ? (
            <form>
              <FormInput
                name="name"
                label="Name"
                type="text"
                placeholder="Enter name"
                value={userFormik.values.name}
                onChange={userFormik.handleChange}
                onBlur={userFormik.handleBlur}
                error={userFormik.errors.name}
                touched={userFormik.touched.name}
              />
              <FormInput
                name="email"
                label="Email"
                type="email"
                placeholder="Enter email"
                value={userFormik.values.email}
                onChange={userFormik.handleChange}
                onBlur={userFormik.handleBlur}
                error={userFormik.errors.email}
                touched={userFormik.touched.email}
              />
              <FormInput
                name="address"
                label="Address"
                type="text"
                placeholder="Enter address"
                value={userFormik.values.address}
                onChange={userFormik.handleChange}
                onBlur={userFormik.handleBlur}
                error={userFormik.errors.address}
                touched={userFormik.touched.address}
              />
              <FormInput
                name="password"
                label="Password"
                type="password"
                placeholder="Enter password"
                value={userFormik.values.password}
                onChange={userFormik.handleChange}
                onBlur={userFormik.handleBlur}
                error={userFormik.errors.password}
                touched={userFormik.touched.password}
              />
              <div className="form-group">
                <label htmlFor="role">Role</label>
                <select
                  name="role"
                  value={userFormik.values.role}
                  onChange={userFormik.handleChange}
                  className="form-input"
                >
                  <option value={USER_ROLES.NORMAL_USER}>Normal User</option>
                  <option value={USER_ROLES.ADMIN}>Admin</option>
                  <option value={USER_ROLES.STORE_OWNER}>Store Owner</option>
                </select>
                {userFormik.touched.role && userFormik.errors.role && (
                  <span className="error-message">{userFormik.errors.role}</span>
                )}
              </div>
            </form>
          ) : (
            <form>
              <FormInput
                name="name"
                label="Store Name"
                type="text"
                placeholder="Enter store name"
                value={storeFormik.values.name}
                onChange={storeFormik.handleChange}
                onBlur={storeFormik.handleBlur}
                error={storeFormik.errors.name}
                touched={storeFormik.touched.name}
              />
              <FormInput
                name="email"
                label="Email"
                type="email"
                placeholder="Enter email"
                value={storeFormik.values.email}
                onChange={storeFormik.handleChange}
                onBlur={storeFormik.handleBlur}
                error={storeFormik.errors.email}
                touched={storeFormik.touched.email}
              />
              <FormInput
                name="address"
                label="Address"
                type="text"
                placeholder="Enter address"
                value={storeFormik.values.address}
                onChange={storeFormik.handleChange}
                onBlur={storeFormik.handleBlur}
                error={storeFormik.errors.address}
                touched={storeFormik.touched.address}
              />
            </form>
          )}
        </Modal>
      </div>
    </div>
  );
};

export default AdminDashboard;