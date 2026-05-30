import { useEffect, useState } from 'react';
import { useAuthStore } from '../stores/useAuthStore';
import { axiosInstance } from '../lib/axios';
import toast, { Toaster } from 'react-hot-toast';
import { Shield, Users, FileText, Trash2, Ban, CheckCircle, RefreshCcw, Search, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AdminDashboard = () => {
  const { authUser, logout } = useAuthStore();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users'); // 'users', 'complaints', or 'police'
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState(null);
  const [isAddPoliceModalOpen, setIsAddPoliceModalOpen] = useState(false);
  const [newPoliceData, setNewPoliceData] = useState({ username: '', email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (authUser) {
        fetchData();
    }
  }, [activeTab, authUser]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      let endpoint = '';
      if (activeTab === 'users') endpoint = '/admin/users';
      else if (activeTab === 'complaints') endpoint = '/admin/complaints';
      else if (activeTab === 'police') endpoint = '/admin/police';
      
      const res = await axiosInstance.get(endpoint);
      if (Array.isArray(res.data)) {
        setData(res.data);
      } else {
        setData([]);
        setError("Invalid data format received from core.");
      }
    } catch (error) {
      console.error(`Error fetching ${activeTab}:`, error);
      setError(`Critical failure accessing ${activeTab} records.`);
      toast.error(`Failed to load ${activeTab}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteComplaint = async (id) => {
    if (!window.confirm("PURGE COMPLAINT: Are you sure? This operation is IRREVERSIBLE.")) return;
    
    try {
      await axiosInstance.delete(`/admin/complaints/${id}`);
      toast.success("Record purged successfully");
      setData(data.filter(c => c._id !== id));
    } catch (error) {
      toast.error("Purge operation failed");
    }
  };

  const handleToggleBlock = async (userId, currentStatus) => {
    const action = currentStatus ? "unblock" : "block";
    if (!window.confirm(`RESTRICT ACCESS: Are you sure you want to ${action} this identity?`)) return;

    try {
      const endpoint = activeTab === 'police' ? `/admin/police/${userId}/block` : `/admin/users/${userId}/block`;
      await axiosInstance.put(endpoint, { is_blocked: !currentStatus });
      toast.success(`Identity status updated: ${action}ed`);
      setData(data.map(u => u._id === userId ? { ...u, is_blocked: !currentStatus } : u));
    } catch (error) {
      toast.error(`Target restriction failed`);
    }
  };

  const handleDeletePolice = async (id) => {
    if (!window.confirm("PURGE POLICE ACCOUNT: Are you sure? This operation is IRREVERSIBLE.")) return;
    
    try {
      await axiosInstance.delete(`/admin/police/${id}`);
      toast.success("Officer purged successfully");
      setData(data.filter(c => c._id !== id));
    } catch (error) {
      toast.error("Purge operation failed");
    }
  };

  const handleAddPolice = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axiosInstance.post('/admin/police/add', newPoliceData);
      toast.success("Police Officer created successfully");
      setIsAddPoliceModalOpen(false);
      setNewPoliceData({ username: '', email: '', password: '' });
      if (activeTab === 'police') fetchData();
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to create officer");
    } finally {
      setSubmitting(false);
    }
  };

  if (!authUser) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
        <div className="bg-gray-800 p-8 rounded-xl shadow-2xl max-w-md w-full text-center border border-gray-700">
          <h1 className="text-2xl font-bold text-cyan-400 mb-4">Command Center</h1>
          <p className="text-gray-400 mb-6">Unauthorized access detected. Please log in using administrative credentials.</p>
          <a href="/login" className="bg-cyan-500 hover:bg-cyan-400 text-black font-semibold py-2 px-6 rounded-lg transition duration-200 inline-block">
            Administrative Login
          </a>
        </div>
      </div>
    );
  }

  const filteredData = (data || []).filter(item => {
      if (!item) return false;
      const search = (searchTerm || "").toLowerCase();
      if (activeTab === 'users' || activeTab === 'police') {
          const name = String(item.username || "").toLowerCase();
          const email = String(item.email || "").toLowerCase();
          const id = String(item._id || "").toLowerCase();
          return name.includes(search) || email.includes(search) || id.includes(search);
      } else {
          const type = String(item.crime_type || item.category || "").toLowerCase();
          const desc = String(item.description || item.complaint_text || "").toLowerCase();
          const id = String(item._id || "").toLowerCase();
          return type.includes(search) || desc.includes(search) || id.includes(search);
      }
  });

  return (
    <div className="min-h-screen bg-[#080b12] text-gray-100">
      <Toaster position="top-right" />
      {/* Navbar */}
      <nav className="bg-gray-900 border-b border-gray-800 px-6 py-4 flex justify-between items-center sticky top-0 z-20 backdrop-blur-md bg-opacity-80">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-cyan-500/20 flex items-center justify-center border border-cyan-500/30 shadow-lg shadow-cyan-500/20">
            <Shield className="text-cyan-400 w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white uppercase italic">System Administration</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden md:block text-right mr-2">
            <span className="text-[10px] text-gray-500 block uppercase font-black tracking-widest">Administrator</span>
            <span className="text-sm text-cyan-400 font-bold">{authUser.username}</span>
          </div>
          <button 
            onClick={logout}
            className="text-sm bg-gray-800 hover:bg-red-500/20 hover:text-red-400 border border-gray-700 hover:border-red-500/50 px-4 py-2 rounded-lg transition-all duration-200 flex items-center gap-2"
          >
            Detach
          </button>
        </div>
      </nav>

      {/* Header & Controls */}
      <header className="max-w-7xl mx-auto px-6 pt-12 pb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div>
            <h2 className="text-5xl font-black text-white mb-3 uppercase tracking-tighter">Global Control Room</h2>
            <p className="text-gray-400 font-medium">Monitoring {data?.length || 0} secure system registry entries.</p>
          </div>
          
          <div className="flex bg-gray-900/50 p-1.5 rounded-2xl border border-gray-800 shadow-inner">
            <button 
                onClick={() => setActiveTab('users')}
                className={`flex items-center gap-2 px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                    activeTab === 'users' ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/20' : 'text-gray-500 hover:text-gray-200'
                }`}
            >
                <Users className="w-4 h-4" /> Users
            </button>
            <button 
                onClick={() => setActiveTab('complaints')}
                className={`flex items-center gap-2 px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                    activeTab === 'complaints' ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/20' : 'text-gray-500 hover:text-gray-200'
                }`}
            >
                <FileText className="w-4 h-4" /> Reports
            </button>
            <button 
                onClick={() => setActiveTab('police')}
                className={`flex items-center gap-2 px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                    activeTab === 'police' ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/20' : 'text-gray-500 hover:text-gray-200'
                }`}
            >
                <Shield className="w-4 h-4" /> Police
            </button>
          </div>
        </div>

        {error && (
            <div className="mt-8 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center gap-3">
                <AlertCircle className="text-red-500 w-5 h-5 flex-shrink-0" />
                <p className="text-sm text-red-200 font-medium">{error}</p>
            </div>
        )}

        <div className="mt-10 flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input 
                    type="text" 
                    placeholder={`Query ${activeTab} dataset...`}
                    className="w-full bg-gray-900/50 border border-gray-800 rounded-2xl py-3.5 pl-12 pr-6 outline-none focus:border-cyan-500 transition-all text-sm font-medium"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <button 
                onClick={fetchData} 
                className="bg-gray-800 hover:bg-gray-700 p-4 rounded-2xl border border-gray-700 transition-all flex items-center gap-3 text-xs font-black uppercase tracking-widest"
                title="Refresh Cache"
            >
                <RefreshCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span className="sm:inline hidden">Sync</span>
            </button>
            {activeTab === 'police' && (
                <button 
                    onClick={() => setIsAddPoliceModalOpen(true)}
                    className="bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-4 rounded-2xl border border-cyan-500/50 transition-all flex items-center gap-3 text-xs font-black uppercase tracking-widest shadow-lg shadow-cyan-600/20"
                >
                    <Users className="w-4 h-4" /> Add Officer
                </button>
            )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-6 py-6 pb-40">
        <div className="bg-gray-900 border border-gray-800 rounded-3xl overflow-hidden shadow-2xl relative">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-32 flex justify-center flex-col items-center"
              >
                <div className="w-16 h-16 border-4 border-cyan-500/10 border-t-cyan-500 rounded-full animate-spin mb-6 shadow-[0_0_20px_rgba(6,182,212,0.4)]"></div>
                <p className="text-gray-400 font-mono text-xs tracking-[0.3em] font-black uppercase">Intercepting Secure Packets...</p>
              </motion.div>
            ) : (
              <motion.div 
                key={activeTab}
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                className="overflow-x-auto"
              >
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-800/50 border-b border-gray-700 text-[10px] uppercase tracking-[0.2em] font-black text-gray-500">
                      <th className="px-8 py-6">Database Signature</th>
                      {activeTab === 'users' ? (
                        <>
                          <th className="px-8 py-6">Verification</th>
                          <th className="px-8 py-6">Identity Link</th>
                          <th className="px-8 py-6 text-right">System Action</th>
                        </>
                      ) : activeTab === 'police' ? (
                        <>
                          <th className="px-8 py-6">MFA Status</th>
                          <th className="px-8 py-6">Identity Link</th>
                          <th className="px-8 py-6 text-right">System Action</th>
                        </>
                      ) : (
                        <>
                          <th className="px-8 py-6">Classification</th>
                          <th className="px-8 py-6">Incident State</th>
                          <th className="px-8 py-6 text-right">Purge</th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/40">
                    {filteredData.map((item) => (
                      <tr key={item?._id || Math.random()} className="hover:bg-cyan-500/[0.03] transition-colors group">
                        <td className="px-8 py-6">
                          <div className="text-[10px] font-mono text-gray-500 mb-1.5 uppercase">ID: {String(item?._id).substring(0, 12)}</div>
                          <div className="text-sm font-black text-gray-200 uppercase tracking-tight">
                              {activeTab === 'users' ? (item?.username || "N/A") : (item?.category || item?.crime_type || "UNCLASSIFIED")}
                          </div>
                        </td>
                        
                        {activeTab === 'users' ? (
                          <>
                            <td className="px-8 py-6">
                                <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                                    item?.is_blocked 
                                    ? 'bg-red-500/10 text-red-500 border-red-500/20' 
                                    : 'bg-green-500/10 text-green-500 border-green-500/20'
                                }`}>
                                    <div className={`w-1 h-1 rounded-full ${item?.is_blocked ? 'bg-red-400' : 'bg-green-400 animate-pulse'}`}></div>
                                    {item?.is_blocked ? 'Restricted' : 'Authenticated'}
                                </span>
                            </td>
                            <td className="px-8 py-6">
                                <div className="text-sm font-bold text-gray-400">{item?.email || "N/A"}</div>
                                <div className="text-[10px] text-cyan-500/50 uppercase font-black tracking-widest mt-1">{item?.role || "USER"}</div>
                            </td>
                          </>
                        ) : activeTab === 'police' ? (
                            <>
                              <td className="px-8 py-6">
                                  <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                                      item?.mfa_enabled 
                                      ? 'bg-cyan-500/10 text-cyan-500 border-cyan-500/20' 
                                      : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                                  }`}>
                                      <div className={`w-1 h-1 rounded-full ${item?.mfa_enabled ? 'bg-cyan-400 animate-pulse' : 'bg-yellow-400'}`}></div>
                                      MFA {item?.mfa_enabled ? 'Active' : 'Pending'}
                                  </span>
                              </td>
                              <td className="px-8 py-6">
                                  <div className="text-sm font-bold text-gray-400">{item?.email || "N/A"}</div>
                                  <div className="text-[10px] text-cyan-500/50 uppercase font-black tracking-widest mt-1">Law Enforcement</div>
                              </td>
                              <td className="px-8 py-6 text-right flex items-center justify-end gap-2">
                                  <button 
                                      onClick={() => handleToggleBlock(item?._id, item?.is_blocked)}
                                      className={`p-3 rounded-xl transition-all ${
                                          item?.is_blocked 
                                          ? 'bg-green-500/10 text-green-500 hover:bg-green-500/20 border border-green-500/20' 
                                          : 'bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20'
                                      }`}
                                      title={item?.is_blocked ? "Restore Access" : "Revoke Access"}
                                  >
                                      {item?.is_blocked ? <CheckCircle className="w-5 h-5" /> : <Ban className="w-5 h-5" />}
                                  </button>
                                  <button 
                                      onClick={() => handleDeletePolice(item?._id)}
                                      className="p-3 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all border border-transparent hover:border-red-500/20"
                                      title="Purge Identity"
                                  >
                                      <Trash2 className="w-5 h-5" />
                                  </button>
                              </td>
                            </>
                        ) : (
                          <>
                            <td className="px-8 py-6">
                                <div className="text-sm text-gray-400 italic max-w-sm truncate" title={item?.description || item?.complaint_text}>
                                    "{item?.description || item?.complaint_text || "No descriptive data available."}"
                                </div>
                            </td>
                            <td className="px-8 py-6">
                                <span className={`inline-flex items-center px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-[0.2em] ${
                                    String(item?.status).toLowerCase() === 'resolved' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20'
                                }`}>
                                    {item?.status || "PENDING"}
                                </span>
                            </td>
                            <td className="px-8 py-6 text-right">
                                <button 
                                    onClick={() => handleDeleteComplaint(item?._id)}
                                    className="p-3 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all border border-transparent hover:border-red-500/20"
                                    title="Purge Entry"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </td>
                          </>
                        )}
                      </tr>
                    ))}
                    {filteredData.length === 0 && (
                      <tr>
                        <td colSpan="4" className="px-8 py-32 text-center text-gray-600">
                          <Search className="w-20 h-20 mx-auto text-gray-800 mb-6 opacity-20" />
                          <p className="font-mono text-sm uppercase tracking-[0.3em] font-black">Target Registry Entry Not Found</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Add Police Modal */}
      <AnimatePresence>
          {isAddPoliceModalOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-black/60">
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className="bg-gray-900 border border-gray-800 w-full max-w-md rounded-3xl p-8 shadow-2xl"
                  >
                      <h3 className="text-2xl font-black text-white uppercase tracking-tighter mb-6">Enlist New Officer</h3>
                      <form onSubmit={handleAddPolice} className="space-y-6">
                          <div>
                              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 block mb-2">Display Name</label>
                              <input 
                                type="text"
                                required
                                className="w-full bg-gray-800/50 border border-gray-700 rounded-xl py-3 px-4 outline-none focus:border-cyan-500 transition-all text-sm font-medium"
                                placeholder="Station Officer"
                                value={newPoliceData.username}
                                onChange={(e) => setNewPoliceData({...newPoliceData, username: e.target.value})}
                              />
                          </div>
                          <div>
                              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 block mb-2">Internal Email</label>
                              <input 
                                type="email"
                                required
                                className="w-full bg-gray-800/50 border border-gray-700 rounded-xl py-3 px-4 outline-none focus:border-cyan-500 transition-all text-sm font-medium"
                                placeholder="officer@cyber.gov"
                                value={newPoliceData.email}
                                onChange={(e) => setNewPoliceData({...newPoliceData, email: e.target.value})}
                              />
                          </div>
                          <div>
                              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 block mb-2">Security Credential</label>
                              <input 
                                type="password"
                                required
                                className="w-full bg-gray-800/50 border border-gray-700 rounded-xl py-3 px-4 outline-none focus:border-cyan-500 transition-all text-sm font-medium"
                                placeholder="••••••••"
                                value={newPoliceData.password}
                                onChange={(e) => setNewPoliceData({...newPoliceData, password: e.target.value})}
                              />
                          </div>
                          <div className="flex gap-4 pt-4">
                              <button 
                                type="button"
                                onClick={() => setIsAddPoliceModalOpen(false)}
                                className="flex-1 px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest text-gray-400 hover:bg-gray-800 transition-all"
                              >
                                Cancel
                              </button>
                              <button 
                                type="submit"
                                disabled={submitting}
                                className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-cyan-600/20 transition-all disabled:opacity-50"
                              >
                                {submitting ? "Processing..." : "Authorize"}
                              </button>
                          </div>
                      </form>
                  </motion.div>
              </div>
          )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDashboard;
