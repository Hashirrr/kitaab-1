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
  full_name: string;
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