import * as Yup from 'yup';

export const forgotPasswordValidationSchema = Yup.object({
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