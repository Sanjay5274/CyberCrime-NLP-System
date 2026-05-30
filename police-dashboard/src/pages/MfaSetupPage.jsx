import { useState, useRef, useEffect } from "react";
import { useAuthStore } from "../stores/useAuthStore";
import { ShieldCheck, Smartphone, Copy, Check, Loader2, KeyRound, AlertTriangle } from "lucide-react";

const MfaSetupPage = () => {
  const { mfaQrCode, mfaManualKey, verifyMfa, isVerifyingMfa, mfaBackupCodes, dismissBackupCodes, clearMfaState } = useAuthStore();
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [copied, setCopied] = useState(false);
  const [backupsCopied, setBackupsCopied] = useState(false);
  const inputRefs = useRef([]);

  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newCode = [...code];
    newCode[index] = value.slice(-1);
    setCode(newCode);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all 6 digits entered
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
      await verifyMfa(fullCode);
    } catch (err) {
      setCode(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    }
  };

  const copyManualKey = () => {
    navigator.clipboard.writeText(mfaManualKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copyBackupCodes = () => {
    navigator.clipboard.writeText(mfaBackupCodes.join("\n"));
    setBackupsCopied(true);
    setTimeout(() => setBackupsCopied(false), 2000);
  };

  // Show backup codes screen after successful setup
  if (mfaBackupCodes) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#05070a] p-4 font-sans">
        <div className="w-full max-w-lg">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-emerald-600 to-transparent opacity-50"></div>
          <div className="bg-gray-900/40 backdrop-blur-xl border border-gray-800 rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-emerald-600/5 rounded-full blur-3xl"></div>

            <div className="relative z-10 text-center mb-8">
              <div className="inline-flex items-center justify-center p-4 rounded-2xl bg-emerald-600/10 border border-emerald-500/20 mb-6">
                <ShieldCheck className="w-10 h-10 text-emerald-500" />
              </div>
              <h1 className="text-2xl font-black text-white tracking-tight mb-2 uppercase">MFA Activated</h1>
              <p className="text-emerald-400/60 text-sm font-bold tracking-[0.15em] uppercase">Save Your Recovery Codes</p>
            </div>

            <div className="relative z-10">
              <div className="bg-red-950/30 border border-red-500/20 rounded-2xl p-4 mb-6">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
                  <p className="text-red-300/80 text-xs leading-relaxed">
                    These backup codes are shown <span className="font-black text-red-300">ONLY ONCE</span>. Save them securely.
                    Each code can only be used once if you lose access to your authenticator app.
                  </p>
                </div>
              </div>

              <div className="bg-black/40 border border-gray-700 rounded-2xl p-5 mb-6">
                <div className="grid grid-cols-2 gap-2">
                  {mfaBackupCodes.map((backupCode, i) => (
                    <div key={i} className="bg-gray-800/50 rounded-xl px-3 py-2 text-center">
                      <code className="text-emerald-400 font-mono text-sm tracking-widest">{backupCode}</code>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={copyBackupCodes}
                className="w-full bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold py-3 px-6 rounded-2xl transition-all duration-300 flex items-center justify-center gap-2 mb-4 text-sm"
              >
                {backupsCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                {backupsCopied ? "Copied!" : "Copy All Codes"}
              </button>

              <button
                onClick={dismissBackupCodes}
                className="w-full bg-emerald-700 hover:bg-emerald-600 text-white font-black py-4 px-6 rounded-2xl transition-all duration-300 transform active:scale-[0.98] shadow-[0_0_20px_rgba(16,185,129,0.3)] uppercase tracking-widest text-sm"
              >
                I've Saved My Codes — Continue
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#05070a] p-4 font-sans selection:bg-blue-500/30">
      <div className="w-full max-w-lg">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-600 to-transparent opacity-50"></div>

        <div className="bg-gray-900/40 backdrop-blur-xl border border-gray-800 rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-cyan-600/5 rounded-full blur-3xl"></div>

          <div className="relative z-10 text-center mb-8">
            <div className="inline-flex items-center justify-center p-4 rounded-2xl bg-cyan-600/10 border border-cyan-500/20 mb-6">
              <Smartphone className="w-10 h-10 text-cyan-500" />
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight mb-2 uppercase">Setup Authenticator</h1>
            <p className="text-cyan-400/60 text-sm font-bold tracking-[0.15em] uppercase">Two-Factor Authentication</p>
          </div>

          <div className="relative z-10 space-y-6">
            {/* Step 1: Scan QR */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-6 h-6 rounded-full bg-cyan-600/20 border border-cyan-500/30 flex items-center justify-center text-xs font-black text-cyan-400">1</span>
                <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Scan with Authenticator App</p>
              </div>
              <div className="bg-white rounded-2xl p-4 flex items-center justify-center">
                {mfaQrCode && (
                  <img src={mfaQrCode} alt="MFA QR Code" className="w-48 h-48" />
                )}
              </div>
              <p className="text-gray-500 text-[10px] text-center mt-2 uppercase tracking-wider">
                Microsoft Authenticator • Google Authenticator • Authy
              </p>
            </div>

            {/* Manual key fallback */}
            {mfaManualKey && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <KeyRound className="w-3.5 h-3.5 text-gray-500" />
                  <p className="text-gray-500 text-[10px] font-bold uppercase tracking-wider">Or enter manually</p>
                </div>
                <div className="flex items-center gap-2">
                  <code className="flex-1 bg-black/40 border border-gray-700 rounded-xl px-4 py-2.5 text-cyan-400 font-mono text-xs tracking-widest break-all">
                    {mfaManualKey}
                  </code>
                  <button
                    onClick={copyManualKey}
                    className="p-2.5 bg-gray-800 hover:bg-gray-700 rounded-xl transition-colors"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-gray-400" />}
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Enter code */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-6 h-6 rounded-full bg-cyan-600/20 border border-cyan-500/30 flex items-center justify-center text-xs font-black text-cyan-400">2</span>
                <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Enter 6-digit code</p>
              </div>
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
                    className="w-12 h-14 bg-black/40 border border-gray-700 rounded-xl text-center text-xl font-mono text-white outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500 transition-all"
                  />
                ))}
              </div>
            </div>

            <button
              onClick={() => handleVerify(code.join(""))}
              disabled={code.join("").length !== 6 || isVerifyingMfa}
              className="w-full bg-cyan-700 hover:bg-cyan-600 text-white font-black py-4 px-6 rounded-2xl transition-all duration-300 transform active:scale-[0.98] shadow-[0_0_20px_rgba(6,182,212,0.3)] disabled:opacity-50 uppercase tracking-widest text-sm flex items-center justify-center gap-3"
            >
              {isVerifyingMfa ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Verifying...
                </>
              ) : (
                "Activate MFA"
              )}
            </button>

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

export default MfaSetupPage;
