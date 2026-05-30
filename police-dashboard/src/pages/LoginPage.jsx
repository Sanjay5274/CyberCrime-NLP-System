import { useState } from "react";
import { useAuthStore } from "../stores/useAuthStore";
import { ShieldAlert, User, Lock, Loader2, Building2 } from "lucide-react";

const LoginPage = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const { login, isLoggingIn } = useAuthStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(formData);
      // If MFA is required, the store will set mfaRequired=true
      // and App.jsx will render the appropriate MFA page
    } catch (err) {
      // Error already handled by store toast
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#05070a] p-4 font-sans selection:bg-blue-500/30">
      <div className="w-full max-w-lg">
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-600 to-transparent opacity-50"></div>
        
        <div className="bg-gray-900/40 backdrop-blur-xl border border-gray-800 rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
          {/* Background Badge */}
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-blue-600/5 rounded-full blur-3xl"></div>
          
          <div className="relative z-10 text-center mb-10">
            <div className="inline-flex items-center justify-center p-4 rounded-2xl bg-blue-600/10 border border-blue-500/20 mb-6 group transition-transform hover:scale-105">
                <ShieldAlert className="w-10 h-10 text-blue-500" />
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight mb-2 uppercase">Police Terminal</h1>
            <p className="text-blue-400/60 text-sm font-bold tracking-[0.2em] uppercase">Authorized Command Center</p>
            <div className="mt-3 inline-flex items-center gap-1.5 bg-cyan-950/30 border border-cyan-700/20 rounded-full px-3 py-1">
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></div>
              <span className="text-cyan-400/70 text-[9px] font-bold uppercase tracking-widest">MFA Protected</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
            <div className="space-y-4">
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="email"
                  placeholder="Officer ID / Email"
                  className="w-full bg-black/40 border border-gray-700 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all text-gray-200 placeholder:text-gray-600"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>

              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="password"
                  placeholder="Secure Access Key"
                  className="w-full bg-black/40 border border-gray-700 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all text-gray-200 placeholder:text-gray-600"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full bg-blue-700 hover:bg-blue-600 text-white font-black py-4 px-6 rounded-2xl transition-all duration-300 transform active:scale-[0.98] shadow-[0_0_20px_rgba(29,78,216,0.3)] disabled:opacity-50 uppercase tracking-widest text-sm flex items-center justify-center gap-3"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Verifying Credentials...
                </>
              ) : (
                <>
                  Initiate Session
                </>
              )}
            </button>
          </form>

          <footer className="mt-10 pt-8 border-t border-gray-800/50 flex items-center justify-center gap-6 opacity-40">
                <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Departmental Sec.</span>
                </div>
          </footer>
        </div>
        
        <p className="text-center mt-8 text-gray-600 text-[10px] uppercase tracking-[0.3em] font-bold">
            Notice: Access is logged by IP - 204.12.8.1
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
