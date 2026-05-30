import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { axiosInstance } from '../lib/axios';
import toast from 'react-hot-toast';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      authUser: null,
      isCheckingAuth: true,
      isLoggingIn: false,

      // MFA state
      mfaRequired: false,
      mfaSetup: false,
      mfaQrCode: null,
      mfaManualKey: null,
      mfaTempToken: null,
      mfaBackupCodes: null,
      isVerifyingMfa: false,

      checkAuth: async () => {
        set({ isCheckingAuth: true });
        try {
          const res = await axiosInstance.get("/check");
          if (res.data.user.role === 'police' || res.data.user.role === 'admin') {
              set({ authUser: res.data.user });
          } else {
              set({ authUser: null });
          }
        } catch (error) {
          console.error('Error in checkAuth:', error);
          set({ authUser: null });
        } finally {
          set({ isCheckingAuth: false });
        }
      },

      login: async (data) => {
          set({ isLoggingIn: true });
          try {
              const res = await axiosInstance.post("/login/police", data);

              // Check if MFA is required (two-phase login)
              if (res.data.mfa_required) {
                  set({
                      mfaRequired: true,
                      mfaSetup: res.data.mfa_setup || false,
                      mfaQrCode: res.data.qr_code || null,
                      mfaManualKey: res.data.manual_key || null,
                      mfaTempToken: res.data.temp_token,
                  });
                  return; // Don't set authUser yet — MFA step pending
              }

              // Direct login (shouldn't happen with MFA, but fallback)
              set({ authUser: res.data.user });
              toast.success("Welcome, Officer");
          } catch (error) {
              toast.error(error.response?.data?.error || "Credentials verification failed");
              throw error;
          } finally {
              set({ isLoggingIn: false });
          }
      },

      verifyMfa: async (totpCode, useBackup = false) => {
          set({ isVerifyingMfa: true });
          const { mfaTempToken, mfaSetup } = get();
          const endpoint = mfaSetup ? "/police/mfa/verify-setup" : "/police/mfa/verify";

          try {
              const res = await axiosInstance.post(endpoint, {
                  temp_token: mfaTempToken,
                  totp_code: totpCode,
                  use_backup: useBackup,
              });

              set({
                  authUser: res.data.user,
                  mfaRequired: false,
                  mfaSetup: false,
                  mfaQrCode: null,
                  mfaManualKey: null,
                  mfaTempToken: null,
                  mfaBackupCodes: res.data.backup_codes || null,
              });
              toast.success("MFA verified. Welcome, Officer.");
          } catch (error) {
              toast.error(error.response?.data?.error || "Verification failed");
              throw error;
          } finally {
              set({ isVerifyingMfa: false });
          }
      },

      clearMfaState: () => {
          set({
              mfaRequired: false,
              mfaSetup: false,
              mfaQrCode: null,
              mfaManualKey: null,
              mfaTempToken: null,
              mfaBackupCodes: null,
          });
      },

      dismissBackupCodes: () => {
          set({ mfaBackupCodes: null });
      },
      
      logout: async () => {
        try {
          await axiosInstance.get('/logout');
          set({ authUser: null, mfaRequired: false, mfaSetup: false, mfaTempToken: null, mfaBackupCodes: null });
          toast.success("Logged out from system");
        } catch (error) {
          console.error('Error in logout:', error);
        }
      },
    }),
    { name: 'police-auth' }
  )
);
