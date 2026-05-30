import { useState } from "react";
import { useAuthStore } from "../stores/useAuthStore";
import { Shield, Mail, Lock, Loader2 } from "lucide-react";

const LoginPage = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const { login, isLoggingIn } = useAuthStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    login(formData);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#020617] text-white">
      {/* Left side */}
      <div className="flex flex-col justify-center items-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-8">
          {/* LOGO */}
          <div className="text-center mb-8">
            <div className="flex flex-col items-center gap-2 group">
              <div
                className="w-16 h-16 rounded-2xl bg-cyan-500/10 flex items-center justify-center 
              group-hover:bg-cyan-500/20 transition-colors border border-cyan-500/30"
              >
                <Shield className="w-8 h-8 text-cyan-500" />
              </div>
              <h1 className="text-3xl font-bold mt-2 tracking-tight">Admin Portal</h1>
              <p className="text-gray-400">Restricted access for authorized personnel only</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Admin Email</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-500 group-focus-within:text-cyan-500 transition-colors" />
                </div>
                <input
                  type="email"
                  className="w-full pl-10 pr-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 outline-none transition-all"
                  placeholder="admin@gmail.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Password</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-500 group-focus-within:text-cyan-500 transition-colors" />
                </div>
                <input
                  type="password"
                  className="w-full pl-10 pr-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 outline-none transition-all"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-4 rounded-xl transition-all duration-200 flex justify-center items-center shadow-lg shadow-cyan-600/20 disabled:opacity-50"
              disabled={isLoggingIn}
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                  Authenticating...
                </>
              ) : (
                "Authorize Login"
              )}
            </button>
          </form>

          <div className="text-center pt-8 border-t border-gray-800/50">
            <p className="text-gray-500 text-xs">
              This system is monitored for security purposes. Unauthorized access attempts are logged and reported.
            </p>
          </div>
        </div>
      </div>

      {/* Right side - Visual */}
      <div className="hidden lg:flex items-center justify-center bg-gray-900/50 p-12 relative overflow-hidden">
         <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-cyan-900/20 via-transparent to-transparent"></div>
         <div className="relative z-10 text-center space-y-6 max-w-lg">
            <div className="inline-block p-4 rounded-3xl bg-cyan-500/5 border border-cyan-500/10 mb-2">
                <Shield className="w-24 h-24 text-cyan-500/80 blur-[2px] absolute -top-4 -left-4" />
                <Shield className="w-24 h-24 text-cyan-500" />
            </div>
            <h2 className="text-4xl font-extrabold text-white">Infrastructure Control</h2>
            <p className="text-lg text-gray-400">Unified dashboard for cybercrime database management and cross-departmental oversight.</p>
         </div>
         {/* Background elements */}
         <div className="absolute top-1/4 -right-20 w-80 h-80 bg-cyan-600/10 rounded-full blur-3xl"></div>
         <div className="absolute bottom-1/4 -left-20 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl"></div>
      </div>
    </div>
  );
};

export default LoginPage;
