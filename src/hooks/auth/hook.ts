import { QUERY } from '@/constants/query';
import { LocalStorage } from '@/constants/enums';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { setPendingPassword, clearPendingPassword } from '@/utils/session';
import { forgotPassword, getMe, login, otpVerify, resendOtp, resetPassword, signup, unlockMasterKey, updateTwoFactor, verifyEmail } from './api';
import { EmailVerifyResponse, ForgotPasswordRequest, LoginRequest, LoginResponse, MeResponse, OtpVerifyRequest, OtpVerifyResponse, ResendOtpRequest, ResetPasswordRequest, SignupRequest, TwoFactorRequest } from './interface';

export const useLogin = () => {
  return useMutation<LoginResponse, Error, LoginRequest>({
    mutationFn: (data) => { setPendingPassword(data.password); return login(data); },
    onSuccess: async (data) => {
      if (!data?.access_token) return;
      localStorage.setItem(LocalStorage.access_token, data.access_token);
      await unlockMasterKey();
    },
    onError: clearPendingPassword
  });
};

export const useSignup = () => {
  return useMutation<void, Error, SignupRequest>({
    mutationFn: (data) => { setPendingPassword(data.password); return signup(data); },
    onError: clearPendingPassword
  });
};

export const useVerifyEmail = () => {
  return useMutation<EmailVerifyResponse, Error, string>({
    mutationFn: verifyEmail
  });
};

export const useResendOtp = () => {
  return useMutation<void, Error, ResendOtpRequest>({
    mutationFn: resendOtp
  });
};

export const useOtpVerify = () => {
  return useMutation<OtpVerifyResponse, Error, OtpVerifyRequest>({
    mutationFn: otpVerify,
    onSuccess: async (data) => {
      localStorage.setItem(LocalStorage.access_token, data.access_token);
      await unlockMasterKey();
    }
  });
};

export const useGetMe = () => {
  const hasToken = typeof window !== 'undefined' ? localStorage.getItem(LocalStorage.access_token) : null;

  return useQuery({
    queryFn: getMe,
    enabled: !!hasToken,
    queryKey: [QUERY.me]
  });
};

export const useUpdateTwoFactor = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, TwoFactorRequest>({
    mutationFn: updateTwoFactor,
    onSuccess: (_, { two_factor_enabled }) => {
      queryClient.setQueryData<MeResponse>([QUERY.me], (me) => me && { ...me, two_factor_enabled });
    }
  });
};

export const useForgotPassword = () => {
  return useMutation<void, Error, ForgotPasswordRequest>({
    mutationFn: forgotPassword
  });
};

export const useResetPassword = () => {
  return useMutation<void, Error, ResetPasswordRequest>({
    mutationFn: resetPassword
  });
};