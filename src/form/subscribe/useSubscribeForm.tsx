import { useFormik } from 'formik';
import { subscribeValidationSchema } from './validations';
import { SubscribeFormProps, SubscribeFormValues } from './interface';

export default function useSubscribeForm({ onSubmit }: SubscribeFormProps = {}) {
  return useFormik<SubscribeFormValues>({
    initialValues: {
      email: ''
    },
    validateOnMount: true,
    onSubmit: (values, helpers) => {
      onSubmit?.(values, helpers);
    },
    validationSchema: subscribeValidationSchema
  });
}
