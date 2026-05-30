import { useState, useRef, useEffect } from "react";
import { useAuthStore } from "../stores/useAuthStore";
import { ShieldAlert, Loader2, KeyRound, Timer } from "lucide-react";

const MfaVerifyPage = () => {
  const { verifyMfa, isVerifyingMfa, clearMfaState } = useAuthStore();
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [useBackup, setUseBackup] = useState(false);
  const [backupCode, setBackupCode] = useState("");
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const inputRefs = useRef([]);

  useEffect(() => {
    if (!useBackup && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [useBackup]);

  // Countdown timer for the 5-min MFA session window
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          clearMfaState(); // Session expired, go back to login
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [clearMfaState]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newCode = [...code];
    newCode[index] = value.slice(-1);
    setCode(newCode);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    if (index === 5 && value) {
      const fullCode = newCode.join("");
      if (fullCode.length === 6) {
        handleVerify(fullCode);
      }
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === "Enter") {
      const fullCode = code.join("");
      if (fullCode.length === 6) handleVerify(fullCode);
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    const newCode = [...code];
    for (let i = 0; i < pasted.length; i++) {
      newCode[i] = pasted[i];
    }
    setCode(newCode);
    if (pasted.length === 6) {
      handleVerify(pasted);
    } else {
      inputRefs.current[Math.min(pasted.length, 5)]?.focus();
    }
  };

  const handleVerify = async (fullCode) => {
    try {
      await verifyMfa(fullCode, useBackup);
    } catch (err) {
      if (!useBackup) {
        setCode(["", "", "", "", "", ""]);
        inputRefs.current[0]?.focus();
      }
    }
  };

  const handleBackupSubmit = (e) => {
    e.preventDefault();
    if (backupCode.trim()) {
      handleVerify(backupCode.trim());
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#05070a] p-4 font-sans selection:bg-blue-500/30">
      <div className="w-full max-w-lg">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-600 to-transparent opacity-50"></div>

        <div className="bg-gray-900/40 backdrop-blur-xl border border-gray-800 rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-blue-600/5 rounded-full blur-3xl"></div>

          <div className="relative z-10 text-center mb-8">
            <div className="inline-flex items-center justify-center p-4 rounded-2xl bg-blue-600/10 border border-blue-500/20 mb-6">
              <ShieldAlert className="w-10 h-10 text-blue-500" />
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight mb-2 uppercase">
              {useBackup ? "Recovery Code" : "Authentication Code"}
            </h1>
            <p className="text-blue-400/60 text-sm font-bold tracking-[0.15em] uppercase">
              {useBackup ? "Enter a backup recovery code" : "Enter code from your authenticator app"}
            </p>
          </div>

          <div className="relative z-10 space-y-6">
            {/* Session timer */}
            <div className="flex items-center justify-center gap-2">
              <Timer className={`w-4 h-4 ${timeLeft < 60 ? "text-red-400" : "text-gray-500"}`} />
              <span className={`text-xs font-mono font-bold tracking-wider ${timeLeft < 60 ? "text-red-400" : "text-gray-500"}`}>
                Session expires in {formatTime(timeLeft)}
              </span>
            </div>

            {!useBackup ? (
              <>
                {/* TOTP Code Input */}
                <div>
                  <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-3 text-center">
                    Enter 6-digit code
                  </p>
                  <div className="flex gap-2 justify-center" onPaste={handlePaste}>
                    {code.map((digit, i) => (
                      <input
                        key={i}
                        ref={(el) => (inputRefs.current[i] = el)}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleChange(i, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(i, e)}
                        className="w-12 h-14 bg-black/40 border border-gray-700 rounded-xl text-center text-xl font-mono text-white outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all"
                      />
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => handleVerify(code.join(""))}
                  disabled={code.join("").length !== 6 || isVerifyingMfa}
                  className="w-full bg-blue-700 hover:bg-blue-600 text-white font-black py-4 px-6 rounded-2xl transition-all duration-300 transform active:scale-[0.98] shadow-[0_0_20px_rgba(29,78,216,0.3)] disabled:opacity-50 uppercase tracking-widest text-sm flex items-center justify-center gap-3"
                >
                  {isVerifyingMfa ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    "Verify & Login"
                  )}
                </button>
              </>
            ) : (
              <>
                {/* Backup Code Input */}
                <form onSubmit={handleBackupSubmit} className="space-y-4">
                  <div className="relative">
                    <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input
                      type="text"
                      placeholder="Enter backup recovery code"
                      value={backupCode}
                      onChange={(e) => setBackupCode(e.target.value)}
                      className="w-full bg-black/40 border border-gray-700 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all text-gray-200 placeholder:text-gray-600 font-mono tracking-widest"
                      autoFocus
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={!backupCode.trim() || isVerifyingMfa}
                    className="w-full bg-blue-700 hover:bg-blue-600 text-white font-black py-4 px-6 rounded-2xl transition-all duration-300 transform active:scale-[0.98] shadow-[0_0_20px_rgba(29,78,216,0.3)] disabled:opacity-50 uppercase tracking-widest text-sm flex items-center justify-center gap-3"
                  >
                    {isVerifyingMfa ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      "Use Recovery Code"
                    )}
                  </button>
                </form>
              </>
            )}

            {/* Toggle between TOTP and backup code */}
            <div className="pt-2 border-t border-gray-800/50 text-center">
              <button
                onClick={() => {
                  setUseBackup(!useBackup);
                  setCode(["", "", "", "", "", ""]);
                  setBackupCode("");
                }}
                className="text-blue-400/50 hover:text-blue-400 text-xs font-bold uppercase tracking-widest transition-colors"
              >
                {useBackup ? "← Use authenticator code" : "Lost your device? Use backup code"}
              </button>
            </div>

            <button
              onClick={clearMfaState}
              className="w-full text-gray-600 hover:text-gray-400 text-xs font-bold uppercase tracking-widest py-2 transition-colors"
            >
              ← Back to Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MfaVerifyPage;
