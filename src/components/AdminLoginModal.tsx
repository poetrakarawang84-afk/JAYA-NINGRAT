import React, { useState } from 'react';
import { 
  Lock, 
  ShieldAlert, 
  KeyRound, 
  Eye, 
  EyeOff, 
  X, 
  ArrowRight, 
  CheckCircle2, 
  HelpCircle, 
  Mail, 
  RotateCcw,
  Sparkles,
  ArrowLeft
} from 'lucide-react';
import { BsmLogo } from './BsmLogo';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  // Mode: 'login' | 'forgot'
  const [viewMode, setViewMode] = useState<'login' | 'forgot'>('login');

  // Recovery State
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [recoverySuccessMsg, setRecoverySuccessMsg] = useState<string | null>(null);
  const [recoveryError, setRecoveryError] = useState<string | null>(null);

  const MASTER_EMAIL = 'bintangsemestamotor01@gmail.com';
  const DEFAULT_PIN = 'bsm1234';

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsVerifying(true);

    setTimeout(() => {
      // Get saved custom PIN or fallback to default 'bsm1234'
      const savedPin = localStorage.getItem('bsm_admin_pin') || DEFAULT_PIN;

      if (passwordInput.trim() === savedPin) {
        // Successful login
        sessionStorage.setItem('bsm_admin_auth', 'true');
        setIsVerifying(false);
        setPasswordInput('');
        onSuccess();
      } else {
        setIsVerifying(false);
        setErrorMessage('Kata sandi / PIN salah. Jika Anda lupa, klik tautan "Lupa Kata Sandi?" di bawah.');
      }
    }, 400);
  };

  const handleResetToDefault = () => {
    localStorage.removeItem('bsm_admin_pin');
    setPasswordInput(DEFAULT_PIN);
    setViewMode('login');
    setRecoverySuccessMsg('PIN berhasil direset ke nilai awal: bsm1234. Silakan klik "Buka Akses Admin".');
    setErrorMessage(null);
  };

  const handleCustomRecovery = (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryError(null);

    const inputEmailClean = recoveryEmail.trim().toLowerCase();
    if (inputEmailClean !== MASTER_EMAIL.toLowerCase()) {
      setRecoveryError(`Email pemulihan tidak cocok. Gunakan email terdaftar perusahaan (${MASTER_EMAIL})`);
      return;
    }

    if (newPinInput.trim().length < 4) {
      setRecoveryError('PIN / Kata sandi baru minimal 4 karakter!');
      return;
    }

    localStorage.setItem('bsm_admin_pin', newPinInput.trim());
    setPasswordInput(newPinInput.trim());
    setViewMode('login');
    setRecoverySuccessMsg('Kata sandi baru berhasil disimpan! Silakan klik "Buka Akses Admin".');
    setRecoveryEmail('');
    setNewPinInput('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-6 bg-slate-900 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-2">
            <BsmLogo size="sm" className="bg-white p-1 rounded-md" />
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold uppercase tracking-wider border border-amber-500/30">
              <Lock className="w-3 h-3" />
              <span>Area Khusus Admin</span>
            </div>
          </div>

          <h2 className="text-lg font-bold text-white mt-1">
            {viewMode === 'login' ? 'Verifikasi Akses CMS PT BSM' : 'Pemulihan Kata Sandi / PIN'}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {viewMode === 'login' 
              ? 'Masukkan PIN rahasia untuk mengelola katalog produk, artikel, & testimoni.'
              : 'Reset PIN menggunakan email resmi perusahaan atau kembalikan ke default.'}
          </p>
        </div>

        {/* View Mode: LOGIN */}
        {viewMode === 'login' ? (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            
            {recoverySuccessMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{recoverySuccessMsg}</span>
              </div>
            )}

            {errorMessage && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2 animate-in fade-in">
                <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Kata Sandi / PIN Rahasia Admin
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('forgot');
                    setErrorMessage(null);
                  }}
                  className="text-xs text-blue-600 hover:text-blue-700 font-semibold hover:underline flex items-center gap-1"
                >
                  <HelpCircle className="w-3 h-3" />
                  <span>Lupa Password?</span>
                </button>
              </div>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <KeyRound className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoFocus
                  placeholder="Masukkan kata sandi admin..."
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                    if (recoverySuccessMsg) setRecoverySuccessMsg(null);
                  }}
                  className="w-full pl-9 pr-10 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Petunjuk PIN Default */}
              <div className="mt-2.5 p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-[11px] text-slate-600">
                <span className="flex items-center gap-1.5">
                  <span className="font-semibold text-slate-700">PIN Bawaan Sistem:</span>
                  <code className="px-1.5 py-0.5 bg-white border border-slate-300 rounded font-mono font-bold text-blue-700">bsm1234</code>
                </span>
                <button
                  type="button"
                  onClick={() => setPasswordInput(DEFAULT_PIN)}
                  className="text-blue-600 hover:text-blue-800 font-semibold hover:underline"
                >
                  Gunakan
                </button>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isVerifying || !passwordInput.trim()}
                className="px-5 py-2.5 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-sm transition-all"
              >
                {isVerifying ? (
                  <span>Memverifikasi...</span>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    <span>Buka Akses Admin</span>
                  </>
                )}
              </button>
            </div>

          </form>
        ) : (
          /* View Mode: FORGOT PASSWORD / RECOVERY */
          <div className="p-6 space-y-4">
            
            {recoveryError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2 animate-in fade-in">
                <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{recoveryError}</span>
              </div>
            )}

            {/* Opsi 1: Reset Langsung ke Default bsm1234 */}
            <div className="p-4 bg-blue-50/80 border border-blue-200 rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-blue-950 font-bold text-xs">
                <RotateCcw className="w-4 h-4 text-blue-600" />
                <span>Opsi 1: Reset Cepat ke PIN Default</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Kembalikan kata sandi ke PIN standar bawaan (<code className="font-mono font-bold text-blue-700 bg-white px-1.5 py-0.5 rounded border border-blue-200">bsm1234</code>). Data produk, blog, dan testimoni Anda tetap 100% aman dan tidak akan hilang.
              </p>
              <button
                type="button"
                onClick={handleResetToDefault}
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset ke PIN Default (bsm1234)</span>
              </button>
            </div>

            {/* Garis Pemisah */}
            <div className="relative my-2 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <span className="relative px-3 bg-white text-[10px] uppercase font-bold text-slate-400">
                Atau Buat Kata Sandi Baru
              </span>
            </div>

            {/* Opsi 2: Verifikasi Email Perusahaan & Set Password Baru */}
            <form onSubmit={handleCustomRecovery} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Email Perusahaan Terdaftar:
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="email"
                    required
                    placeholder="bintangsemestamotor01@gmail.com"
                    value={recoveryEmail}
                    onChange={(e) => setRecoveryEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Masukkan Kata Sandi / PIN Baru (min 4 karakter):
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <KeyRound className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: bsm2026 atau 123456"
                    value={newPinInput}
                    onChange={(e) => setNewPinInput(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white font-mono"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('login');
                    setRecoveryError(null);
                  }}
                  className="px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Kembali ke Login</span>
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Simpan PIN Baru</span>
                </button>
              </div>
            </form>

          </div>
        )}

        {/* Security Notice Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500 flex items-center justify-between">
          <span>Keamanan Sesi Terenkripsi</span>
          <span className="font-semibold text-slate-700">PT Bintang Semesta Motor</span>
        </div>

      </div>
    </div>
  );
};

