import * as Yup from 'yup';

export const forgotPasswordValidationSchema = Yup.object({
  full_name: Yup.string()
    .trim()
    .min(2, 'Min 2 characters')
    .matches(/^[a-zA-Z\s'-]+$/, 'Letters and spaces only')
    .matches(/[a-zA-Z]/, 'Must contain a letter')
    .required('Full name required'),
  email: Yup.string()
    .trim()
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email')
    .required('Email required')
});

export const resetPasswordValidationSchema = Yup.object({
  recovery_key: Yup.string()
    .trim()
    .required('Recovery key required'),
  new_password: Yup.string()
    .min(8, 'Min 8 characters')
    .matches(/[a-z]/, 'Must contain lowercase')
    .matches(/[A-Z]/, 'Must contain uppercase')
    .matches(/[0-9]/, 'Must contain a number')
    .matches(/[^a-zA-Z0-9]/, 'Must contain a symbol')
    .required('New password required')
});