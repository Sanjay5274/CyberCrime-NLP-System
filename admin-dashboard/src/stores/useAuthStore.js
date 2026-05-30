import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { axiosInstance } from '../lib/axios';
import toast from 'react-hot-toast';

export const useAuthStore = create(
  persist(
    (set) => ({
      authUser: null,
      isCheckingAuth: true,
      isLoggingIn: false,

      checkAuth: async () => {
        set({ isCheckingAuth: true });
        try {
          const res = await axiosInstance.get("/check");
          if (res.data.user.role === 'admin') {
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
              const res = await axiosInstance.post("/login/admin", data);
              set({ authUser: res.data.user });
              toast.success("Successfully logged into Admin Portal");
          } catch (error) {
              toast.error(error.response?.data?.error || "Login failed");
              throw error;
          } finally {
              set({ isLoggingIn: false });
          }
      },
      
      logout: async () => {
        try {
          await axiosInstance.get('/logout');
          set({ authUser: null });
          toast.success("Logged out");
        } catch (error) {
          console.error('Error in logout:', error);
        }
      },
    }),
    { name: 'admin-auth' }
  )
);
