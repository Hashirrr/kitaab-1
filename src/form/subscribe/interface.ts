import { FormikHelpers } from 'formik';

export interface SubscribeFormValues {
  email: string;
}

export interface SubscribeFormProps {
  className?: string;
  onSubmit?: (
    values: SubscribeFormValues,
    helpers: FormikHelpers<SubscribeFormValues>
  ) => void | Promise<void>;
}
