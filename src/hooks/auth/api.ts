import api from '../axios';
import { ENDPOINTS } from '@/constants/endpoints';
import { unwrapMasterKey } from '@/utils/crypto';
import { clearPendingPassword, getPendingPassword, setMasterKey } from '@/utils/session';
import { EmailVerifyResponse, MeResponse, ForgotPasswordRequest, LoginRequest, LoginResponse, OtpVerifyRequest, OtpVerifyResponse, ResendOtpRequest, ResetPasswordRequest, SignupRequest, TwoFactorRequest } from './interface';

export const login = async (data: LoginRequest): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>(ENDPOINTS.login, data);
  return response.data;
};

export const signup = async (data: SignupRequest): Promise<void> => await api.post(ENDPOINTS.signup, data);

export const verifyEmail = async (email: string): Promise<EmailVerifyResponse> => {
  const response = await api.get<EmailVerifyResponse>(ENDPOINTS.verify_email(email));
  return response.data;
};

export const resendOtp = async (data: ResendOtpRequest): Promise<void> => await api.post(ENDPOINTS.resend_link, data);

export const otpVerify = async (data: OtpVerifyRequest): Promise<OtpVerifyResponse> => {
  const response = await api.post<OtpVerifyResponse>(ENDPOINTS.otp_verify, data);
  return response.data;
};

export const updateTwoFactor = async (data: TwoFactorRequest): Promise<void> => await api.patch(ENDPOINTS.two_factor, data);

export const forgotPassword = async (data: ForgotPasswordRequest): Promise<void> => await api.post(ENDPOINTS.forgot_password, data);

export const resetPassword = async (data: ResetPasswordRequest): Promise<void> => await api.post(ENDPOINTS.reset_password, data);

export const getMe = async (): Promise<MeResponse> => {
  const response = await api.get<MeResponse>(ENDPOINTS.get_me);
  return response.data;
};

// Called right after an access token is received. The password typed at login or signup
// unwraps the master key, which stays in the browser and encrypts all deed and scale text.
export const unlockMasterKey = async (): Promise<void> => {
  const password = getPendingPassword();
  if (!password) return;
  try {
    const { key_salt, key_iv, encrypted_master_key } = await getMe();
    setMasterKey(await unwrapMasterKey(password, key_salt, key_iv, encrypted_master_key));
  } catch {
    // Sign-in still succeeds; writes ask the user to sign in again if no key could be unlocked.
  } finally {
    clearPendingPassword();
  }
};