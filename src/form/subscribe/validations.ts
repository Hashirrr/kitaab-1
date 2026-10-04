import * as Yup from 'yup';

export const subscribeValidationSchema = Yup.object({
  email: Yup.string()
    .trim()
    .email('Invalid email')
    .required('Email is required')
});
