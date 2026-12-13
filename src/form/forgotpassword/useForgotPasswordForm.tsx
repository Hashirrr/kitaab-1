import { useFormik } from 'formik';
import { forgotPasswordValidationSchema } from './validations';
import { ForgotPasswordFormValues, UseForgotPasswordFormParams } from './interface';

export default function useForgotPasswordForm({ onSubmit }: UseForgotPasswordFormParams) {
  return useFormik<ForgotPasswordFormValues>({
    initialValues: {
      full_name: '',
      email: ''
    },
    validationSchema: forgotPasswordValidationSchema,
    validateOnMount: true,
    onSubmit: async (values) => {
      await onSubmit(values);
    }
  });
}