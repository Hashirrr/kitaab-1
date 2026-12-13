export interface ForgotPasswordFormValues {
  email: string;
  full_name: string;
}

export interface ForgotPasswordFormProps {
  onBackToLogin: () => void;
  onSuccess?: (email: string) => void;
}

export interface UseForgotPasswordFormParams {
  onSubmit: (values: ForgotPasswordFormValues) => void | Promise<void>;
}

export interface ResetPasswordFormValues {
  recovery_key: string;
  new_password: string;
}

export interface ResetPasswordFormProps {
  token: string;
  onSuccess: () => void;
  onBackToLogin?: () => void;
}

export interface UseResetPasswordFormParams {
  onSubmit: (values: ResetPasswordFormValues) => void | Promise<void>;
}