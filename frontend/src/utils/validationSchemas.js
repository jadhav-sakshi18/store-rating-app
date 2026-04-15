import * as yup from 'yup';


const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?])(?=.{8,16})/;

export const loginSchema = yup.object().shape({
  email: yup
    .string()
    .email('Invalid email format')
    .required('Email is required'),
  password: yup
    .string()
    .required('Password is required'),
});

export const signupSchema = yup.object().shape({
  name: yup
    .string()
    .min(20, 'Name must be at least 20 characters')
    .max(60, 'Name must not exceed 60 characters')
    .required('Name is required'),

  email: yup
    .string()
    .email('Invalid email format')
    .required('Email is required'),

  address: yup
    .string()
    .min(5, 'Address must be at least 5 characters')
    .max(400, 'Address must not exceed 400 characters')
    .required('Address is required'),

  password: yup
    .string()
    .matches(
      passwordRegex,
      'Password must be 8-16 characters with 1 uppercase letter and 1 special character'
    )
    .required('Password is required'),

  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password'), null], 'Passwords must match')
    .required('Confirm Password is required'),
});


export const updatePasswordSchema = yup.object().shape({
  currentPassword: yup
    .string()
    .required('Current password is required'),

  newPassword: yup
    .string()
    .matches(
      passwordRegex,
      'Password must be 8-16 characters with 1 uppercase letter and 1 special character'
    )
    .required('New password is required'),

  confirmPassword: yup
    .string()
    .oneOf([yup.ref('newPassword'), null], 'Passwords must match')
    .required('Confirm password is required'),
});


export const userFormSchema = yup.object().shape({
  name: yup
    .string()
    .min(20, 'Name must be at least 20 characters')
    .max(60, 'Name must not exceed 60 characters')
    .required('Name is required'),

  email: yup
    .string()
    .email('Invalid email format')
    .required('Email is required'),

  address: yup
    .string()
    .min(5, 'Address must be at least 5 characters')
    .max(400, 'Address must not exceed 400 characters')
    .required('Address is required'),

  password: yup
    .string()
    .matches(
      passwordRegex,
      'Password must be 8-16 characters with 1 uppercase letter and 1 special character'
    )
    .required('Password is required'),

  role: yup
    .string()
    .required('Role is required'),
});


export const storeFormSchema = yup.object().shape({
  name: yup
    .string()
    .min(20, 'Store name must be at least 20 characters')
    .max(60, 'Store name must not exceed 60 characters')
    .required('Store name is required'),

  email: yup
    .string()
    .email('Invalid email format')
    .required('Email is required'),

  address: yup
    .string()
    .min(5, 'Address must be at least 5 characters')
    .max(400, 'Address must not exceed 400 characters')
    .required('Address is required'),
});