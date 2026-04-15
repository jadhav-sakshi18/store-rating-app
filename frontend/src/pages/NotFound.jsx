import React from 'react';
import { useNavigate } from 'react-router-dom';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div style={{ textAlign: 'center', padding: '50px', minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
      <h1>404 - Page Not Found</h1>
      <p>You don't have access to this page or the page doesn't exist.</p>
      <button onClick={() => navigate('/login')} className="btn-primary">
        Go to Login
      </button>
    </div>
  );
};

export default NotFound;