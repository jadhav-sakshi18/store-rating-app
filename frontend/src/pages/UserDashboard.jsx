import React, { useState, useEffect } from 'react';
import { useFormik } from 'formik';
import Navbar from '../components/Navbar';
import Table from '../components/Table';
import Modal from '../components/Modal';
import FormInput from '../components/FormInput';
import { userAPI } from '../services/api';
import { updatePasswordSchema } from '../utils/validationSchemas';
import { RATING_MAX } from '../utils/constants';
import '../styles/Dashboard.css';

const UserDashboard = () => {
  const [activeTab, setActiveTab] = useState('stores');
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [rating, setRating] = useState(3);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });

  const loadStores = async () => {
    try {
      setLoading(true);
      const sort = {
        sortBy: sortConfig.key,
        sortOrder: sortConfig.direction,
      };
      const response = await userAPI.getStores(searchTerm, {}, sort);
      setStores(response.data);
    } catch (error) {
      console.error('Error loading stores:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStores();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, sortConfig]);

  const passwordFormik = useFormik({
    initialValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
    validationSchema: updatePasswordSchema,
    onSubmit: async (values) => {
      try {
        await userAPI.updatePassword(values.currentPassword, values.newPassword);
        setShowPasswordModal(false);
        passwordFormik.resetForm();
        alert('Password updated successfully');
      } catch (error) {
        alert('Error updating password: ' + error);
      }
    },
  });

  const handleRatingSubmit = async () => {
    try {
      if (selectedStore.userRating) {
        await userAPI.updateRating(selectedStore.id, rating);
      } else {
        await userAPI.submitRating(selectedStore.id, rating);
      }
      setShowRatingModal(false);
      loadStores();
      alert('Rating submitted successfully');
    } catch (error) {
      alert('Error submitting rating: ' + error);
    }
  };

  const handleRatingClick = (store) => {
    setSelectedStore(store);
    setRating(store.userRating || 3);
    setShowRatingModal(true);
  };

  const storeColumns = [
    { key: 'name', label: 'Store Name', sortable: true },
    { key: 'address', label: 'Address' },
    { key: 'averageRating', label: 'Overall Rating' },
    {
      key: 'userRating',
      label: 'Your Rating',
      render: (store) => store.userRating ? `${store.userRating} ⭐` : 'Not rated',
    },
  ];

  return (
    <div>
      <Navbar />
      <div className="dashboard-container">
        <div className="dashboard-tabs">
          <button
            className={`tab-button ${activeTab === 'stores' ? 'active' : ''}`}
            onClick={() => setActiveTab('stores')}
          >
            Stores
          </button>
          <button
            className={`tab-button ${activeTab === 'account' ? 'active' : ''}`}
            onClick={() => setActiveTab('account')}
          >
            Account Settings
          </button>
        </div>

        {activeTab === 'stores' && (
          <div className="dashboard-content">
            <h2>Available Stores</h2>
            <div className="search-container">
              <input
                type="text"
                placeholder="Search by store name or address..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
            <Table
              columns={storeColumns}
              data={stores}
              loading={loading}
              onSort={(key, direction) => setSortConfig({ key, direction })}
              sortConfig={sortConfig}
              onAction={handleRatingClick}
            />
          </div>
        )}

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

        <Modal
          isOpen={showPasswordModal}
          title="Change Password"
          onClose={() => setShowPasswordModal(false)}
          onSubmit={passwordFormik.handleSubmit}
          submitText="Update Password"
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

        <Modal
          isOpen={showRatingModal}
          title={`Rate: ${selectedStore?.name}`}
          onClose={() => setShowRatingModal(false)}
          onSubmit={handleRatingSubmit}
          submitText={selectedStore?.userRating ? 'Update Rating' : 'Submit Rating'}
        >
          <div className="rating-container">
            <p>Select rating (1-5):</p>
            <div className="rating-selector">
              {[...Array(RATING_MAX)].map((_, i) => (
                <button
                  key={i + 1}
                  className={`rating-btn ${rating === i + 1 ? 'selected' : ''}`}
                  onClick={() => setRating(i + 1)}
                >
                  {i + 1} ⭐
                </button>
              ))}
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
};

export default UserDashboard;