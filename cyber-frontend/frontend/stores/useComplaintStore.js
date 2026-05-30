import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

export const useComplaintStore = create((set, get) => ({
    isRegistering: false,
    complaintResponse: null,
    isFetchingPastComplaints: false,
    pastComplaints: null,
    
    registerComplaint: async (data) => {
        set({ isRegistering: true });
        try {
            const res = await axiosInstance.post("/validate_complaint", data);
            set({ complaintResponse: res.data });
            if (res.data.is_cybercrime) {
                toast.success("Cybercrime Detected — Complaint Registered");
            } else if (res.data.message) {
                toast(res.data.message, { icon: "ℹ️" });
            } else {
                toast("No cybercrime detected in your input.", { icon: "ℹ️" });
            }
        } catch (error) {
            toast.error(error.response?.data?.error || "Failed to submit complaint");
            console.log("Error in useComplaintStore in registerComplaint method", error);
        } finally {
            set({ isRegistering: false });
        }
    },
    
    fetchPastComplaints: async () => {
        set({ isFetchingPastComplaints: true });
        try {
            const res = await axiosInstance.get("/complaints");
            set({ pastComplaints: res.data });
            // Don't show success toast for fetching - it's annoying
        } catch (error) {
            console.log("Error in useComplaintStore in fetchPastComplaint method", error);
            toast.error(error.response?.data?.error || "Failed to fetch complaints");
        } finally {
            set({ isFetchingPastComplaints: false });
        }
    },

    submitDetailedComplaint: async (data) => {
        set({ isRegistering: true });
        try {
            const res = await axiosInstance.post("/submit_detailed_complaint", data);
            toast.success("Official Complaint Filed Successfully");
            set({ complaintResponse: null }); 
            return res.data;
        } catch (error) {
            toast.error(error.response?.data?.error || "Failed to file official complaint");
            console.log("Error in useComplaintStore in submitDetailedComplaint method", error);
            throw error;
        } finally {
            set({ isRegistering: false });
        }
    }
}));