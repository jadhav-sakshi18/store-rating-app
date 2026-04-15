import React, { useState, useEffect } from 'react';
import { useFormik } from 'formik';
import Navbar from '../components/Navbar';
import Table from '../components/Table';
import Modal from '../components/Modal';
import FormInput from '../components/FormInput';
import LoadingSpinner from '../components/LoadingSpinner';
import { storeOwnerAPI } from '../services/api';
import { updatePasswordSchema } from '../utils/validationSchemas';
import '../styles/Dashboard.css';

const StoreOwnerDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dashboard, setDashboard] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });
  const [error, setError] = useState('');

  // ✅ Load dashboard on mount and when tab changes
  useEffect(() => {
    if (activeTab === 'dashboard') {
      loadDashboard();
    } else if (activeTab === 'ratings') {
      loadRatings();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, sortConfig]);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('📊 Loading dashboard...');
      const response = await storeOwnerAPI.getDashboard();
      console.log('✅ Dashboard data:', response.data);
      setDashboard(response.data);
    } catch (err) {
      console.error('❌ Error loading dashboard:', err);
      setError('Failed to load dashboard. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadRatings = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('⭐ Loading ratings...');
      const sort = {
        sortBy: sortConfig.key,
        sortOrder: sortConfig.direction,
      };
      const response = await storeOwnerAPI.getRatings({}, sort);
      console.log('Ratings data:', response.data);
      setRatings(response.data);
    } catch (err) {
      console.error(' Error loading ratings:', err);
      setError('Failed to load ratings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const passwordFormik = useFormik({
    initialValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
    validationSchema: updatePasswordSchema,
    onSubmit: async (values) => {
      try {
        setLoading(true);
        await storeOwnerAPI.updatePassword(values.currentPassword, values.newPassword);
        setShowPasswordModal(false);
        passwordFormik.resetForm();
        alert(' Password updated successfully');
      } catch (error) {
        console.error('Error updating password:', error);
        alert(' Error updating password: ' + error);
      } finally {
        setLoading(false);
      }
    },
  });

  const ratingsColumns = [
    { key: 'storeName', label: 'Store Name', sortable: true },
    { key: 'userName', label: 'User Name', sortable: true },
    { key: 'userEmail', label: 'User Email' },
    { key: 'rating', label: 'Rating', sortable: true },
    { key: 'date', label: 'Submitted Date', sortable: true },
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
            className={`tab-button ${activeTab === 'ratings' ? 'active' : ''}`}
            onClick={() => setActiveTab('ratings')}
          >
            Ratings Submitted
          </button>
          <button
            className={`tab-button ${activeTab === 'account' ? 'active' : ''}`}
            onClick={() => setActiveTab('account')}
          >
            Account Settings
          </button>
        </div>

        {/* DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <div className="dashboard-content">
            <h2>Dashboard Overview</h2>
            {error && <div className="alert alert-error">{error}</div>}
            
            {loading ? (
              <LoadingSpinner />
            ) : dashboard ? (
              <div className="stats-container">
                <div className="stat-card">
                  <h3>Average Rating</h3>
                  <p className="stat-number">{dashboard.averageRating?.toFixed(2)} ⭐</p>
                </div>
                <div className="stat-card">
                  <h3>Total Ratings</h3>
                  <p className="stat-number">{dashboard.totalRatings}</p>
                </div>
                <div className="stat-card">
                  <h3>Stores Owned</h3>
                  <p className="stat-number">{dashboard.storesOwned}</p>
                </div>
              </div>
            ) : (
              <div className="alert alert-info">
                No dashboard data available. Make sure you own at least one store.
              </div>
            )}
          </div>
        )}

        {/* RATINGS TAB */}
        {activeTab === 'ratings' && (
          <div className="dashboard-content">
            <h2>Ratings Submitted</h2>
            {error && <div className="alert alert-error">{error}</div>}
            
            {loading ? (
              <LoadingSpinner />
            ) : ratings.length > 0 ? (
              <Table
                columns={ratingsColumns}
                data={ratings}
                loading={loading}
                onSort={(key, direction) => setSortConfig({ key, direction })}
                sortConfig={sortConfig}
              />
            ) : (
              <div className="alert alert-info">
                No ratings submitted yet for your stores.
              </div>
            )}
          </div>
        )}

        {/* ACCOUNT SETTINGS TAB */}
        {activeTab === 'account' && (
          <div className="dashboard-content">
            <h2>Account Settings</h2>
            <div className="account-settings">
              <button
                className="btn-primary"
                onClick={() => setShowPasswordModal(true)}
              >
                Change Password
              </button>
            </div>
          </div>
        )}

        {/* PASSWORD CHANGE MODAL */}
        <Modal
          isOpen={showPasswordModal}
          title="Change Password"
          onClose={() => setShowPasswordModal(false)}
          onSubmit={passwordFormik.handleSubmit}
          submitText="Update Password"
          loading={loading}
        >
          <form>
            <FormInput
              name="currentPassword"
              label="Current Password"
              type="password"
              placeholder="Enter current password"
              value={passwordFormik.values.currentPassword}
              onChange={passwordFormik.handleChange}
              onBlur={passwordFormik.handleBlur}
              error={passwordFormik.errors.currentPassword}
              touched={passwordFormik.touched.currentPassword}
            />
            <FormInput
              name="newPassword"
              label="New Password"
              type="password"
              placeholder="Enter new password"
              value={passwordFormik.values.newPassword}
              onChange={passwordFormik.handleChange}
              onBlur={passwordFormik.handleBlur}
              error={passwordFormik.errors.newPassword}
              touched={passwordFormik.touched.newPassword}
            />
            <FormInput
              name="confirmPassword"
              label="Confirm Password"
              type="password"
              placeholder="Confirm password"
              value={passwordFormik.values.confirmPassword}
              onChange={passwordFormik.handleChange}
              onBlur={passwordFormik.handleBlur}
              error={passwordFormik.errors.confirmPassword}
              touched={passwordFormik.touched.confirmPassword}
            />
          </form>
        </Modal>
      </div>
    </div>
  );
};

export default StoreOwnerDashboard;