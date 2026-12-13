import { useFormik } from 'formik';
import { resetPasswordValidationSchema } from './validations';
import { ResetPasswordFormValues, UseResetPasswordFormParams } from './interface';

export default function useResetPasswordForm({ onSubmit }: UseResetPasswordFormParams) {
  return useFormik<ResetPasswordFormValues>({
    initialValues: {
      recovery_key: '',
      new_password: ''
    },
    validationSchema: resetPasswordValidationSchema,
    validateOnMount: true,
    onSubmit: async (values) => {
      await onSubmit(values);
    }
  });
}