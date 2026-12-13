import { useFormik } from 'formik';
import { signupValidationSchema } from './validations';
import { SignupFormValues, UseSignupFormProps } from './interface';

export default function useSignupForm({ onSubmit, validate }: UseSignupFormProps) {
  return useFormik<SignupFormValues>({
    initialValues: {
      dob: '',
      email: '',
      gender: '',
      password: '',
      full_name: '',
      confirm_password: ''
    },
    validate,
    validateOnMount: true,
    validationSchema: signupValidationSchema,
    onSubmit: (values, helpers) => onSubmit?.(values, helpers)
  });
}
