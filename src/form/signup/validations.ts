import * as Yup from 'yup';

export const step1ValidationSchema = Yup.object({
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

export const step2ValidationSchema = Yup.object({
  password: Yup.string()
    .min(8, 'Min 8 characters')
    .matches(/[a-z]/, 'Must contain lowercase')
    .matches(/[A-Z]/, 'Must contain uppercase')
    .matches(/[0-9]/, 'Must contain a number')
    .matches(/[^a-zA-Z0-9]/, 'Must contain a symbol')
    .required('Password required'),
  confirm_password: Yup.string()
    .oneOf([Yup.ref('password')], 'Passwords do not match')
    .required('Confirm password required')
});

export const step3ValidationSchema = Yup.object({
  gender: Yup.string()
    .oneOf(['male', 'female', 'prefer_not_to_say'], 'Please select gender')
    .required('Gender required'),
  dob: Yup.string()
    .required('Date of birth required')
});

export const signupValidationSchema = Yup.object({
  full_name: Yup.string()
    .trim()
    .min(2, 'Min 2 characters')
    .matches(/^[a-zA-Z\s'-]+$/, 'Letters and spaces only')
    .matches(/[a-zA-Z]/, 'Must contain a letter')
    .required('Full name required'),
  email: Yup.string()
    .trim()
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email')
    .required('Email required'),
  password: Yup.string()
    .min(8, 'Min 8 characters')
    .matches(/[a-z]/, 'Must contain lowercase')
    .matches(/[A-Z]/, 'Must contain uppercase')
    .matches(/[0-9]/, 'Must contain a number')
    .matches(/[^a-zA-Z0-9]/, 'Must contain a symbol')
    .required('Password required'),
  confirm_password: Yup.string()
    .oneOf([Yup.ref('password')], 'Passwords do not match')
    .required('Confirm password required'),
  gender: Yup.string()
    .oneOf(['male', 'female', 'prefer_not_to_say'], 'Please select gender')
    .required('Gender required'),
  dob: Yup.string()
    .required('Date of birth required')
});
