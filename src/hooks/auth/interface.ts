export interface LoginRequest {
  email: string;
  password: string;
  anonymous_id: string;
}

export interface LoginResponse {
  access_token?: string;
  two_factor_enabled?: boolean;
}

export interface SignupRequest {
  dob: string;
  email: string;
  gender: string;
  password: string;
  full_name: string;
  recovery_key: string;
  anonymous_id: string;
}

// What is sent for a signup: the name is encrypted, and the recovery key stays in the browser.
export interface SignupPayload extends Omit<SignupRequest, 'recovery_key'> {
  key_iv: string;
  key_salt: string;
  recovery_key_iv: string;
  recovery_key_salt: string;
  encrypted_master_key: string;
  recovery_encrypted_master_key: string;
}

export interface EmailVerifyResponse {
  verified: boolean | null;
}

export interface ResendOtpRequest {
  email: string;
}

export interface OtpVerifyRequest {
  email: string;
  otp: string;
}

export interface OtpVerifyResponse {
  access_token: string;
}

export interface TwoFactorRequest {
  two_factor_enabled: boolean;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  recovery_key: string;
  new_password: string;
}

export interface MeResponse {
  id: number;
  email: string;
  key_iv: string;
  key_salt: string;
  full_name: string;
  two_factor_enabled: boolean;
  encrypted_master_key: string;
}