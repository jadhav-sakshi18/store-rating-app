import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useFormik } from 'formik';
import { useAuth } from '../context/AuthContext';
import { loginSchema } from '../utils/validationSchemas';
import FormInput from '../components/FormInput';
import { USER_ROLES } from '../utils/constants';
import '../styles/Auth.css';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
    },
    validationSchema: loginSchema,
    onSubmit: async (values) => {
      setLoading(true);
      setError('');
      try {
        const user = await login(values.email, values.password);
        
        // Navigate based on role
        switch (user.role) {
          case USER_ROLES.ADMIN:
            navigate('/admin-dashboard');
            break;
          case USER_ROLES.STORE_OWNER:
            navigate('/store-owner-dashboard');
            break;
          case USER_ROLES.NORMAL_USER:
            navigate('/user-dashboard');
            break;
          default:
            navigate('/login');
        }
      } catch (err) {
        setError(err || 'Login failed. Please try again.');
        console.error('Login error:', err);
      } finally {
        setLoading(false);
      }
    },
  });

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Welcome Back</h2>
        <p className="auth-subtitle">Sign in to your account to continue</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={formik.handleSubmit}>
          <FormInput
            name="email"
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.errors.email}
            touched={formik.touched.email}
          />

          <FormInput
            name="password"
            label="Password"
            type="password"
            placeholder="��•••••••"
            value={formik.values.password}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.errors.password}
            touched={formik.touched.password}
          />

          <button
            type="submit"
            className="btn-primary btn-full"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="auth-divider">
          <span>New user?</span>
        </div>

        <p className="auth-link">
          Don't have an account? 
          <Link to="/signup"> Create one now</Link>
        </p>

       
      </div>
    </div>
  );
};

export default Login;