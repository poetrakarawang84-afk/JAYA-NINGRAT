import React, { useState } from 'react';
import { 
  Globe, 
  Copy, 
  Check, 
  ExternalLink, 
  ShieldCheck, 
  Server, 
  HelpCircle, 
  ArrowRight,
  Sparkles,
  RefreshCw,
  FileText
} from 'lucide-react';

interface DomainSetupGuideProps {
  onClose?: () => void;
  isEmbedded?: boolean;
}

export const DomainSetupGuide: React.FC<DomainSetupGuideProps> = ({ 
  onClose,
  isEmbedded = false 
}) => {
  const [customDomain, setCustomDomain] = useState('bintangsemestamotor.com');
  const [activeMethod, setActiveMethod] = useState<'hostinger' | 'cloudflare' | 'cpanel' | 'gcp'>('hostinger');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Alamat URL Production Cloud Run PT BSM saat ini
  const currentAppHost = 'ais-pre-tjbxpcuq6sqtsyetnokzv4-674290130842.asia-east1.run.app';

  const cleanDomain = customDomain.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '') || 'bintangsemestamotor.com';
  const wwwDomain = cleanDomain.startsWith('www.') ? cleanDomain : `www.${cleanDomain}`;
  const rootDomain = cleanDomain.replace(/^www\./, '');

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  return (
    <div className={`space-y-6 ${isEmbedded ? '' : 'bg-white p-6 rounded-2xl shadow-xl max-w-4xl mx-auto'}`}>
      
      {/* Header Info */}
      <div className="bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-950 text-white p-6 sm:p-8 rounded-2xl relative overflow-hidden shadow-lg border border-blue-800/40">
        <div className="absolute right-0 top-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-400/30">
              <Globe className="w-3.5 h-3.5 text-purple-400" />
              Panduan Menghubungkan Domain Hostinger (hPanel)
            </span>

            {onClose && (
              <button 
                onClick={onClose}
                className="text-xs text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 px-3 py-1 rounded-lg border border-slate-700 transition-colors"
              >
                Tutup
              </button>
            )}
          </div>

          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Hubungkan Domain Hostinger ke Website PT BSM
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm mt-1.5 max-w-2xl leading-relaxed">
            Arahkan nama domain Anda di Hostinger ke aplikasi Cloud Run ini agar pelanggan dapat langsung mengakses website resmi melalui{' '}
            <span className="font-semibold text-amber-300 underline underline-offset-2">www.{rootDomain}</span>.
          </p>

          {/* Input Domain Kustom Dinamis */}
          <div className="mt-6 p-4 bg-slate-800/90 rounded-xl border border-slate-700/80 backdrop-blur-sm">
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Masukkan Nama Domain Hostinger Anda:
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-mono">
                  https://www.
                </span>
                <input
                  type="text"
                  value={rootDomain}
                  onChange={(e) => setCustomDomain(e.target.value)}
                  placeholder="bintangsemestamotor.com"
                  className="w-full pl-28 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono text-xs sm:text-sm focus:outline-none focus:border-purple-500"
                />
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`https://dnschecker.org/#CNAME/${wwwDomain}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow transition-colors whitespace-nowrap"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Cek Propagasi DNS</span>
                  <ExternalLink className="w-3 h-3 opacity-70" />
                </a>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              🌐 Masukkan nama domain yang Anda daftarkan di Hostinger untuk menyesuaikan otomatis nilai formulir di bawah.
            </p>
          </div>
        </div>
      </div>

      {/* Selector Metode */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        <button
          onClick={() => setActiveMethod('hostinger')}
          className={`p-3 rounded-xl text-left transition-all border ${
            activeMethod === 'hostinger'
              ? 'bg-purple-50 border-purple-600 shadow-sm ring-2 ring-purple-500/20'
              : 'border-slate-200 hover:bg-slate-50 bg-white'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-600"></span>
              Hostinger hPanel
            </span>
            <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 rounded bg-purple-200 text-purple-900">
              Pilihan Anda
            </span>
          </div>
          <p className="text-[11px] text-slate-600">
            Panduan resmi langkah demi langkah di panel Hostinger.
          </p>
        </button>

        <button
          onClick={() => setActiveMethod('cloudflare')}
          className={`p-3 rounded-xl text-left transition-all border ${
            activeMethod === 'cloudflare'
              ? 'bg-blue-50 border-blue-600 shadow-sm ring-2 ring-blue-500/20'
              : 'border-slate-200 hover:bg-slate-50 bg-white'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Hostinger + Cloudflare
            </span>
            <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
              Gratis SSL & CDN
            </span>
          </div>
          <p className="text-[11px] text-slate-600">
            Ganti nameserver Hostinger ke Cloudflare untuk proteksi maksimal.
          </p>
        </button>

        <button
          onClick={() => setActiveMethod('cpanel')}
          className={`p-3 rounded-xl text-left transition-all border ${
            activeMethod === 'cpanel'
              ? 'bg-blue-50 border-blue-600 shadow-sm ring-2 ring-blue-500/20'
              : 'border-slate-200 hover:bg-slate-50 bg-white'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-blue-600" />
              cPanel Biasa
            </span>
            <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
              DNS Editor
            </span>
          </div>
          <p className="text-[11px] text-slate-600">
            Jika menggunakan hosting cPanel standar di provider lain.
          </p>
        </button>

        <button
          onClick={() => setActiveMethod('gcp')}
          className={`p-3 rounded-xl text-left transition-all border ${
            activeMethod === 'gcp'
              ? 'bg-blue-50 border-blue-600 shadow-sm ring-2 ring-blue-500/20'
              : 'border-slate-200 hover:bg-slate-50 bg-white'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
              Google Cloud Console
            </span>
            <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800">
              Cloud Run
            </span>
          </div>
          <p className="text-[11px] text-slate-600">
            Mapping kustom langsung melalui Google Cloud Console.
          </p>
        </button>
      </div>

      {/* TABEL DNS RECORD SIAP COPY */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              Daftar DNS Records yang Harus Anda Masukkan ke Domain Anda
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Salin baris record di bawah ini ke menu <strong>DNS Management</strong> domain Anda.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-y border-slate-200 text-slate-700">
                <th className="p-2.5 font-bold">Tipe Record</th>
                <th className="p-2.5 font-bold">Nama / Host</th>
                <th className="p-2.5 font-bold">Target / Nilai (Value / Points To)</th>
                <th className="p-2.5 font-bold">TTL</th>
                <th className="p-2.5 font-bold text-center">Aksi Salin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {/* Record 1: CNAME www */}
              <tr className="hover:bg-slate-50/70 transition-colors">
                <td className="p-2.5 font-bold text-blue-700">CNAME</td>
                <td className="p-2.5 font-bold text-slate-900">www</td>
                <td className="p-2.5 text-slate-800 max-w-xs truncate font-mono text-[11px]">
                  {currentAppHost}
                </td>
                <td className="p-2.5 text-slate-500 font-sans">Auto / 3600</td>
                <td className="p-2.5 text-center font-sans">
                  <button
                    onClick={() => copyToClipboard(currentAppHost, 'cname-www')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
                  >
                    {copiedKey === 'cname-www' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Salin Value</span>
                      </>
                    )}
                  </button>
                </td>
              </tr>

              {/* Record 2: CNAME @ (Root Domain di Cloudflare) */}
              {activeMethod === 'cloudflare' && (
                <tr className="hover:bg-slate-50/70 transition-colors bg-blue-50/30">
                  <td className="p-2.5 font-bold text-blue-700">CNAME</td>
                  <td className="p-2.5 font-bold text-slate-900">@ (root)</td>
                  <td className="p-2.5 text-slate-800 max-w-xs truncate font-mono text-[11px]">
                    {currentAppHost}
                  </td>
                  <td className="p-2.5 text-slate-500 font-sans">Auto (Proxied: ON)</td>
                  <td className="p-2.5 text-center font-sans">
                    <button
                      onClick={() => copyToClipboard(currentAppHost, 'cname-root')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
                    >
                      {copiedKey === 'cname-root' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700">Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Salin Value</span>
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              )}

              {/* Record 3: Google Verification TXT (Optional/Untuk GCP) */}
              <tr className="hover:bg-slate-50/70 transition-colors">
                <td className="p-2.5 font-bold text-purple-700">TXT</td>
                <td className="p-2.5 font-bold text-slate-900">@</td>
                <td className="p-2.5 text-slate-800 max-w-xs truncate font-mono text-[11px]">
                  google-site-verification=bsm-pt-bintang-semesta-motor
                </td>
                <td className="p-2.5 text-slate-500 font-sans">Auto / 3600</td>
                <td className="p-2.5 text-center font-sans">
                  <button
                    onClick={() => copyToClipboard('google-site-verification=bsm-pt-bintang-semesta-motor', 'txt-verify')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
                  >
                    {copiedKey === 'txt-verify' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Salin Value</span>
                      </>
                    )}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* DETAIL STEP BY STEP SESUAI METODE */}
      {activeMethod === 'hostinger' && (
        <div className="bg-purple-50/60 border border-purple-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-purple-200/70 pb-3">
            <h4 className="text-sm font-bold text-purple-950 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-purple-700 text-white flex items-center justify-center text-xs font-bold">★</span>
              Panduan Resmi Setting Domain di Hostinger hPanel:
            </h4>
            <a
              href="https://hpanel.hostinger.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-700 hover:bg-purple-800 text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <span>Buka hPanel Hostinger</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <ol className="space-y-4 text-xs text-slate-800 pl-1">
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-purple-200 text-purple-900 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">1</span>
              <div>
                <strong className="text-purple-950 text-sm">Login ke hPanel Hostinger & Pilih Domain Anda</strong>
                <p className="mt-1 text-slate-600 leading-relaxed">
                  Buka <a href="https://hpanel.hostinger.com" target="_blank" rel="noopener noreferrer" className="text-purple-700 font-semibold underline underline-offset-2">hpanel.hostinger.com</a>, masuk dengan akun Anda, lalu klik menu <strong>Domain</strong> di bilah atas. Klik nama domain Anda (<code className="bg-purple-100 text-purple-900 px-1.5 py-0.5 rounded font-mono font-semibold">{rootDomain}</code>).
                </p>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-purple-200 text-purple-900 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">2</span>
              <div>
                <strong className="text-purple-950 text-sm">Buka Menu "DNS / Server Nama" (DNS / Nameservers)</strong>
                <p className="mt-1 text-slate-600 leading-relaxed">
                  Di bilah menu samping kiri, klik <strong>DNS / Server Nama</strong>. Anda akan melihat formulir <em>"Kelola catatan DNS" (Manage DNS Records)</em>.
                </p>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-purple-200 text-purple-900 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">3</span>
              <div className="w-full">
                <strong className="text-purple-950 text-sm">Masukkan Record CNAME untuk "www"</strong>
                <p className="mt-1 text-slate-600 leading-relaxed mb-2">
                  Isi formulir penambahan DNS baru dengan rincian persis berikut:
                </p>
                <div className="bg-white rounded-lg p-3 border border-purple-200 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                  <div>
                    <span className="block text-[10px] text-slate-400 font-sans uppercase font-bold">Tipe</span>
                    <span className="font-bold text-purple-800">CNAME</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400 font-sans uppercase font-bold">Nama (Name)</span>
                    <span className="font-bold text-slate-800">www</span>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <span className="block text-[10px] text-slate-400 font-sans uppercase font-bold">Mengarah ke</span>
                    <span className="font-bold text-slate-800 truncate block text-[11px]">{currentAppHost}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400 font-sans uppercase font-bold">TTL</span>
                    <span className="font-bold text-slate-800">14400 (Default)</span>
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <button
                    onClick={() => copyToClipboard(currentAppHost, 'hostinger-cname')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-purple-600 hover:bg-purple-700 text-white text-xs font-medium shadow-xs transition-colors"
                  >
                    {copiedKey === 'hostinger-cname' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-white" />
                        <span>Target CNAME Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Salin Alamat Target Host</span>
                      </>
                    )}
                  </button>
                  <span className="text-[11px] text-slate-500 font-sans">
                    Lalu klik tombol <strong>"Tambah Catatan" (Add Record)</strong>.
                  </span>
                </div>
                <p className="mt-2 text-[11px] text-amber-800 bg-amber-50 p-2 rounded border border-amber-200 font-sans">
                  ⚠️ <strong>Tips:</strong> Jika muncul pesan <em>"Catatan untuk nama ini sudah ada"</em>, scroll ke bawah ke tabel daftar catatan DNS, cari catatan bertipe A atau CNAME dengan nama <code>www</code>, hapus terlebih dahulu dengan mengklik ikon <strong>Hapus (Sampah)</strong>, lalu tambahkan CNAME baru di atas.
                </p>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-purple-200 text-purple-900 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">4</span>
              <div>
                <strong className="text-purple-950 text-sm">Aktifkan Pengalihan (Redirect) agar Domain Utama Mengarah ke www</strong>
                <p className="mt-1 text-slate-600 leading-relaxed">
                  Agar pengunjung yang mengetik <code className="bg-purple-100 text-purple-900 px-1 py-0.5 rounded font-mono font-semibold">{rootDomain}</code> (tanpa www) otomatis diarahkan ke <code className="bg-purple-100 text-purple-900 px-1 py-0.5 rounded font-mono font-semibold">www.{rootDomain}</code>:
                </p>
                <ul className="list-disc pl-5 mt-1.5 space-y-1 text-slate-700">
                  <li>Di menu bilah kiri Hostinger, klik menu <strong>Pengalihan (Redirects)</strong>.</li>
                  <li>Pada kolom <strong>Pengalihan Dari</strong>: pilih domain utama Anda (<code className="font-mono text-purple-800">{rootDomain}</code>).</li>
                  <li>Pada kolom <strong>Pengalihan Ke</strong>: masukkan <code className="font-mono text-purple-800 font-bold">https://www.{rootDomain}</code>.</li>
                  <li>Tipe Pengalihan: pilih <strong>Permanen (301)</strong>.</li>
                  <li>Klik tombol <strong>Buat (Create)</strong>.</li>
                </ul>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-purple-200 text-purple-900 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">5</span>
              <div>
                <strong className="text-purple-950 text-sm">Selesai! Tunggu Propagasi DNS Aktif</strong>
                <p className="mt-1 text-slate-600 leading-relaxed">
                  Perubahan DNS di Hostinger biasanya aktif dalam <strong>15–45 menit</strong> (maksimal 24 jam). Anda dapat mengecek status aktifnya melalui tombol <strong>Cek Propagasi DNS</strong> di bagian atas panduan ini.
                </p>
              </div>
            </li>
          </ol>
        </div>
      )}

      {activeMethod === 'cloudflare' && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
          <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">1</span>
            Langkah-Langkah Menghubungkan Domain Hostinger via Cloudflare (Untuk Pengguna Lanjutan):
          </h4>

          <ol className="space-y-3.5 text-xs text-slate-700 pl-2">
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">A</span>
              <div>
                <strong>Daftar Akun Cloudflare Gratis:</strong> Buka{' '}
                <a href="https://dash.cloudflare.com/sign-up" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline font-semibold inline-flex items-center gap-0.5">
                  dash.cloudflare.com <ExternalLink className="w-3 h-3 inline" />
                </a>{' '}
                dan klik <em>"Add a Site"</em>, lalu ketik nama domain Anda: <code className="bg-slate-200 px-1 py-0.5 rounded font-mono">{rootDomain}</code>. Pilih paket <strong>Free (Gratis)</strong>.
              </div>
            </li>

            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">B</span>
              <div>
                <strong>Ganti NameServer di Tempat Beli Domain:</strong> Cloudflare akan memberikan 2 NameServer (misal: <code className="bg-slate-200 px-1 py-0.5 rounded font-mono">amy.ns.cloudflare.com</code> dan <code className="bg-slate-200 px-1 py-0.5 rounded font-mono">bob.ns.cloudflare.com</code>). Masuk ke dashboard penyedia domain Anda (Niagahoster / Rumahweb / IDCloudHost) dan ubah NameServer domain ke kedua alamat tersebut.
              </div>
            </li>

            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">C</span>
              <div>
                <strong>Masukkan DNS Records di Cloudflare:</strong> Masuk ke tab <em>DNS &gt; Records</em> di Cloudflare:
                <ul className="list-disc pl-5 mt-1.5 space-y-1 text-slate-600">
                  <li>Klik <strong>Add Record</strong> &gt; Tipe: <strong>CNAME</strong> &gt; Name: <code className="bg-slate-200 px-1 py-0.5 rounded font-mono">www</code> &gt; Target: <code className="bg-slate-200 px-1 py-0.5 rounded font-mono">{currentAppHost}</code> &gt; Proxy Status: <strong>Proxied (Awan Oranye)</strong>.</li>
                  <li>Klik <strong>Add Record</strong> &gt; Tipe: <strong>CNAME</strong> &gt; Name: <code className="bg-slate-200 px-1 py-0.5 rounded font-mono">@</code> &gt; Target: <code className="bg-slate-200 px-1 py-0.5 rounded font-mono">{currentAppHost}</code> &gt; Proxy Status: <strong>Proxied (Awan Oranye)</strong>.</li>
                </ul>
              </div>
            </li>

            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">D</span>
              <div>
                <strong>Atur SSL/TLS ke "Full":</strong> Masuk ke menu <em>SSL/TLS &gt; Overview</em> di Cloudflare, pastikan enkripsi dipilih <strong>"Full"</strong> agar koneksi HTTPS aman dan gembok hijau selalu muncul di browser pengunjung.
              </div>
            </li>
          </ol>
        </div>
      )}

      {activeMethod === 'cpanel' && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
          <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">2</span>
            Langkah-Langkah Menghubungkan Domain Langsung di Registrar (Niagahoster, Domainesia, Rumahweb, IDCloudHost):
          </h4>

          <ol className="space-y-3.5 text-xs text-slate-700 pl-2">
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">A</span>
              <div>
                <strong>Buka Panel Domain / cPanel:</strong> Login ke akun penyedia domain Anda, lalu buka menu <strong>"DNS Management"</strong> atau <strong>"Zone Editor"</strong> pada domain <code className="bg-slate-200 px-1 py-0.5 rounded font-mono">{rootDomain}</code>.
              </div>
            </li>

            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">B</span>
              <div>
                <strong>Tambah Record CNAME untuk Subdomain www:</strong>
                <p className="mt-1 text-slate-600">
                  Klik <em>Add Record</em> &gt; Pilih <strong>CNAME</strong> &gt; Name: <code className="bg-slate-200 px-1 py-0.5 rounded font-mono">www</code> &gt; Record/Points To: <code className="bg-slate-200 px-1 py-0.5 rounded font-mono">{currentAppHost}</code> (tambahkan tanda titik di akhir jika sistem meminta FQDN: <code className="bg-slate-200 px-1 py-0.5 rounded font-mono">{currentAppHost}.</code>).
                </p>
              </div>
            </li>

            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">C</span>
              <div>
                <strong>Atur URL Forwarding / Redirect dari Root ke WWW:</strong>
                <p className="mt-1 text-slate-600">
                  Karena beberapa registrar tidak mengizinkan CNAME di root domain (@), buka menu <strong>Domain Forwarding / Pengalihan Domain</strong>, lalu arahkan <code className="bg-slate-200 px-1 py-0.5 rounded font-mono">http://{rootDomain}</code> ke <code className="bg-slate-200 px-1 py-0.5 rounded font-mono">https://www.{rootDomain}</code> dengan status <strong>301 Permanent Redirect</strong>.
                </p>
              </div>
            </li>
          </ol>
        </div>
      )}

      {activeMethod === 'gcp' && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
          <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">3</span>
            Langkah-Langkah Menghubungkan Domain via Google Cloud Console (Cloud Run):
          </h4>

          <ol className="space-y-3.5 text-xs text-slate-700 pl-2">
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">A</span>
              <div>
                <strong>Buka Google Cloud Console:</strong> Masuk ke{' '}
                <a href="https://console.cloud.google.com/run" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline font-semibold inline-flex items-center gap-0.5">
                  Google Cloud Run Console <ExternalLink className="w-3 h-3 inline" />
                </a>{' '}
                dengan akun Google yang memiliki hak akses proyek ini.
              </div>
            </li>

            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">B</span>
              <div>
                <strong>Buka Menu "Manage Custom Domains":</strong> Klik tombol <em>"Manage Custom Domains"</em> di bagian atas daftar layanan Cloud Run, lalu klik <strong>"Add Mapping"</strong>.
              </div>
            </li>

            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">C</span>
              <div>
                <strong>Pilih Service & Ketik Nama Domain:</strong> Pilih layanan service Cloud Run web ini, lalu masukkan domain Anda: <code className="bg-slate-200 px-1 py-0.5 rounded font-mono">{wwwDomain}</code>.
              </div>
            </li>

            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">D</span>
              <div>
                <strong>Verifikasi Kepemilikan & Tunggu Sertifikat SSL:</strong> Tambahkan record DNS TXT yang diberikan Google ke registrar domain Anda. Google secara otomatis menerbitkan sertifikat SSL Managed Certificate (gratis) dalam rentang 15–60 menit.
              </div>
            </li>
          </ol>
        </div>
      )}

      {/* Pertanyaan yang Sering Diajukan (FAQ) */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-blue-600" />
          Pertanyaan Umum (FAQ) Seputar Custom Domain
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
            <p className="font-bold text-slate-900 mb-1">Berapa lama domain akan aktif setelah DNS diubah?</p>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              Proses propagasi DNS biasanya memakan waktu antara <strong>15 menit hingga maksimal 24 jam</strong> tergantung penyedia internet (ISP) dan registrar domain Anda.
            </p>
          </div>

          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
            <p className="font-bold text-slate-900 mb-1">Apakah data katalog & ulasan di web akan hilang saat ganti domain?</p>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              <strong>Tidak sama sekali.</strong> Domain hanya berfungsi sebagai alamat penunjuk (plang nama) baru yang mengarah ke sistem server yang sama.
            </p>
          </div>

          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
            <p className="font-bold text-slate-900 mb-1">Apakah sertifikat SSL (Gembok HTTPS) sudah termasuk?</p>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              Ya! Jika Anda menggunakan <strong>Metode 1 (Cloudflare)</strong> atau <strong>Metode 3 (Google Cloud Run)</strong>, sertifikat SSL disediakan 100% gratis dan otomatis diperbarui.
            </p>
          </div>

          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
            <p className="font-bold text-slate-900 mb-1">Apakah email resmi perusahaan (info@bintangsemestamotor.com) tetap bisa dipakai?</p>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              Tentu bisa! Pengaturan CNAME hanya mengatur jalur website web (HTTP/HTTPS) dan tidak akan mengganggu Record MX (email) perusahaan Anda.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};
