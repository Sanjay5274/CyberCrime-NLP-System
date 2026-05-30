import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useComplaintStore } from '../../stores/useComplaintStore';
import { User, Shield, MapPin, Calendar, FileText, Send, CheckCircle } from 'lucide-react';

const DetailedComplaintForm = ({ initialData, onCancel }) => {
  const [step, setStep] = useState(1);
  const { submitDetailedComplaint, isRegistering } = useComplaintStore();
  const [submitted, setSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    full_name: '',
    contact: '',
    address: '',
    id_details: '',
    category: initialData?.crime_type || '',
    description: initialData?.complaint_text || '',
    incident_date: new Date().toISOString().split('T')[0],
    location: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await submitDetailedComplaint({
        ...formData,
        complaint_id: initialData?._id // Link to the initial validation if available
      });
      setSubmitted(true);
    } catch (error) {
      console.error("Submission failed", error);
    }
  };

  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

  if (submitted) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-gray-900 p-8 rounded-2xl border border-green-500/30 text-center shadow-2xl"
      >
        <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="text-green-500 w-12 h-12" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-4">Complaint Submitted!</h2>
        <p className="text-gray-400 mb-8">
          Your official complaint has been filed successfully. Our team will review the details and contact you if necessary. You can track the status in your dashboard.
        </p>
        <button 
          onClick={onCancel}
          className="bg-cyan-500 hover:bg-cyan-400 text-black font-bold py-3 px-8 rounded-xl transition shadow-lg shadow-cyan-500/20"
        >
          Back to Home
        </button>
      </motion.div>
    );
  }

  return (
    <div className="bg-gray-900 rounded-2xl border border-gray-800 shadow-2xl overflow-hidden max-w-2xl w-full mx-auto">
      {/* Progress Bar */}
      <div className="bg-gray-800 h-1.5 w-full">
        <motion.div 
          className="bg-cyan-400 h-full"
          initial={{ width: "0%" }}
          animate={{ width: step === 1 ? "50%" : "100%" }}
        />
      </div>

      <form onSubmit={handleSubmit} className="p-8">
        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              <div className="flex items-center gap-3 mb-6">
                <User className="text-cyan-400 w-6 h-6" />
                <h3 className="text-xl font-bold text-white">Personal Information</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Full Name</label>
                  <input
                    type="text"
                    name="full_name"
                    required
                    value={formData.full_name}
                    onChange={handleChange}
                    placeholder="John Doe"
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:border-cyan-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Contact Number</label>
                  <input
                    type="tel"
                    name="contact"
                    required
                    value={formData.contact}
                    onChange={handleChange}
                    placeholder="+91 9876543210"
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:border-cyan-400 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Address</label>
                <textarea
                  name="address"
                  required
                  rows="2"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Your residential address..."
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:border-cyan-400 outline-none"
                />
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">ID Card Details (Aadhar/PAN/Voter)</label>
                <input
                  type="text"
                  name="id_details"
                  required
                  value={formData.id_details}
                  onChange={handleChange}
                  placeholder="Enter ID number"
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:border-cyan-400 outline-none"
                />
              </div>

              <div className="flex justify-end pt-4">
                <button
                  type="button"
                  onClick={nextStep}
                  className="bg-cyan-500 hover:bg-cyan-400 text-black font-bold py-3 px-8 rounded-xl transition flex items-center gap-2"
                >
                  Next Step <Shield className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="flex items-center gap-3 mb-6">
                <FileText className="text-cyan-400 w-6 h-6" />
                <h3 className="text-xl font-bold text-white">Case Details</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Crime Category</label>
                  <input
                    type="text"
                    name="category"
                    required
                    value={formData.category}
                    onChange={handleChange}
                    placeholder="e.g. Phishing"
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:border-cyan-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Incident Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
                    <input
                      type="date"
                      name="incident_date"
                      required
                      value={formData.incident_date}
                      onChange={handleChange}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 pl-10 text-white focus:border-cyan-400 outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Location of Incident</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 text-gray-500 w-4 h-4" />
                  <input
                    type="text"
                    name="location"
                    required
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="City, Area or Online URL"
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 pl-10 text-white focus:border-cyan-400 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Detailed Description</label>
                <textarea
                  name="description"
                  required
                  rows="4"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Please provide as much detail as possible..."
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:border-cyan-400 outline-none"
                />
              </div>

              <div className="flex justify-between pt-4">
                <button
                  type="button"
                  onClick={prevStep}
                  className="text-gray-400 hover:text-white font-medium transition"
                >
                  Back to Personal Info
                </button>
                <button
                  type="submit"
                  disabled={isRegistering}
                  className="bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold py-3 px-10 rounded-xl transition flex items-center gap-2 shadow-lg shadow-cyan-500/20"
                >
                  {isRegistering ? 'Submitting...' : 'Submit Official Complaint'} <Send className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </form>
    </div>
  );
};

export default DetailedComplaintForm;
