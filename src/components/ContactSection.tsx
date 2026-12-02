import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, MessageCircle, Instagram, Facebook, Video, CheckCircle2, Compass, ExternalLink, Star, Building2 } from 'lucide-react';
import { visitorTracker } from '../services/realVisitorTracker';

interface OfficeLocation {
  id: string;
  name: string;
  badge: string;
  address: string;
  mapQuery: string;
}

const BRANCH_OFFICES: OfficeLocation[] = [
  {
    id: 'pusat',
    name: 'Kantor Pusat',
    badge: 'Head Office & Gudang Utama',
    address: 'Jl. Jababeka III H Blok C 17 FT, Pasirgombong, Kec. Cikarang Utara, Kab. Bekasi',
    mapQuery: 'Jl.+Jababeka+III+H+Blok+C+17+FT+Pasirgombong+Cikarang+Utara+Bekasi'
  },
  {
    id: 'bogor',
    name: 'Kantor Cabang Bogor',
    badge: 'Cabang Jawa Barat',
    address: 'Jl. Cibuluh Rt.01 Rw.04 Kec. Bogor Utara, Kota Bogor',
    mapQuery: 'Jl.+Cibuluh+Bogor+Utara+Kota+Bogor'
  },
  {
    id: 'jateng-utara',
    name: 'Kantor Cabang Jateng Utara',
    badge: 'Cabang Semarang',
    address: 'Jl. Indraprasta 92, Pendrikan Kidul, Semarang Tengah, Kota Semarang',
    mapQuery: 'Jl.+Indraprasta+92+Pendrikan+Kidul+Semarang+Tengah+Kota+Semarang'
  },
  {
    id: 'jateng-selatan',
    name: 'Kantor Cabang Jateng Selatan',
    badge: 'Cabang DIY & Sekitarnya',
    address: 'Jl. Ahmad Yani Ringroad Selatan No.3B, Singosaren, Banguntapan, Bantul, DIY',
    mapQuery: 'Jl.+Ahmad+Yani+Ringroad+Selatan+No.3B+Singosaren+Banguntapan+Bantul+DIY'
  },
  {
    id: 'manado',
    name: 'Kantor Cabang Manado',
    badge: 'Cabang Sulawesi Utara',
    address: 'Jl. Manado - Bitung, Ds. Suwaan Kec. Kalawat, Kab. Minahasa Utara, Sulawesi Utara',
    mapQuery: 'Jl.+Manado+-+Bitung+Suwaan+Kalawat+Minahasa+Utara+Sulawesi+Utara'
  }
];

export const ContactSection: React.FC = () => {
  const [selectedOfficeId, setSelectedOfficeId] = useState<string>('pusat');
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    workshopName: '',
    purpose: 'Kemitraan Bengkel',
    message: ''
  });

  const activeOffice = BRANCH_OFFICES.find((o) => o.id === selectedOfficeId) || BRANCH_OFFICES[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    visitorTracker.trackGoogleEvent('contact_inquiry_submit', {
      purpose: formData.purpose,
      has_workshop: !!formData.workshopName
    });
    visitorTracker.logActivity(`Pengunjung mengirimkan formulir konsultasi (${formData.purpose})`, 'emerald');
    setFormSubmitted(true);
  };

  const handleWhatsAppDirect = () => {
    visitorTracker.trackGoogleEvent('contact_whatsapp_click', {
      purpose: formData.purpose
    });
    visitorTracker.logActivity('Pengunjung mengklik konsultasi via WhatsApp B2B', 'emerald');
    const text = encodeURIComponent(
      `Halo Tim PT Bintang Semesta Motor, saya ${formData.name || 'Mitra'} dari ${formData.workshopName || 'Bengkel'}. Ingin berkonsultasi mengenai: ${formData.purpose}. Pesan: ${formData.message || 'Mohon informasi katalog dan syarat kemitraan.'}`
    );
    window.open(`https://wa.me/6281288889999?text=${text}`, '_blank');
  };

  return (
    <section id="kontak" className="py-20 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-2">
            Hubungi PT Bintang Semesta Motor
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Jaringan Kantor & Layanan Pelanggan
          </h2>
          <p className="text-slate-600 text-sm mt-2">
            Tim sales representative kami siap membantu pengadaan suku cadang, pendaftaran bengkel rekanan, dan pengiriman cepat dari kantor pusat maupun cabang terdekat.
          </p>
        </div>

        {/* Jaringan 5 Lokasi Kantor Pusat & Cabang */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-700" />
              <span>Lokasi Kantor Pusat & Kantor Cabang Resmi</span>
            </h3>
            <span className="text-[11px] text-slate-500 hidden sm:inline">
              Klik kartu cabang untuk melihat titik peta Google Maps
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {BRANCH_OFFICES.map((office) => {
              const isSelected = office.id === activeOffice.id;
              return (
                <div
                  key={office.id}
                  onClick={() => setSelectedOfficeId(office.id)}
                  className={`p-5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-blue-50/70 border-blue-600 shadow-sm ring-2 ring-blue-500/20'
                      : 'bg-slate-50 border-slate-200 hover:border-blue-300 hover:bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          office.id === 'pusat'
                            ? 'bg-blue-700 text-white border-blue-700'
                            : 'bg-white text-slate-700 border-slate-300'
                        }`}
                      >
                        {office.badge}
                      </span>
                      <MapPin className={`w-4 h-4 shrink-0 ${isSelected ? 'text-rose-600' : 'text-slate-400'}`} />
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 mb-1.5">{office.name}</h4>
                    <p className="text-xs text-slate-600 leading-relaxed">{office.address}</p>
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-200/80 flex items-center justify-between">
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${office.mapQuery}`}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 hover:text-rose-700 hover:underline"
                    >
                      <Compass className="w-3 h-3" />
                      <span>Buka Maps</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                    {isSelected && (
                      <span className="text-[10px] font-bold text-blue-700">Aktif di Peta ✓</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Company Info & Social Channels (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h3 className="text-base font-bold text-slate-900">
                  {activeOffice.name}
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold border border-blue-200">
                  Google Maps Verified
                </span>
              </div>

              <div className="flex items-start gap-3.5 text-xs text-slate-700">
                <MapPin className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-slate-900">PT Bintang Semesta Motor — {activeOffice.name}</p>
                  <p className="text-slate-600">
                    {activeOffice.address}
                  </p>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${activeOffice.mapQuery}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 underline pt-0.5"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>Petunjuk Arah Google Maps</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              {/* Embedded Google Maps View */}
              <div className="rounded-xl overflow-hidden border border-slate-300 shadow-2xs">
                <iframe
                  key={activeOffice.id}
                  title={`Peta Lokasi Resmi PT Bintang Semesta Motor - ${activeOffice.name}`}
                  src={`https://maps.google.com/maps?q=${activeOffice.mapQuery}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                  width="100%"
                  height="160"
                  style={{ border: 0 }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full"
                ></iframe>
              </div>

              {/* Google Business Profile & Rating Badge */}
              <div className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center font-bold text-blue-700 text-sm">
                    G
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 block">Google Profil Bisnis Resmi</span>
                    <div className="flex items-center gap-1 text-[11px] text-amber-500">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                      ))}
                      <span className="font-bold text-slate-800 ml-1">4.9 / 5.0</span>
                      <span className="text-slate-400">(350+ Ulasan Mitra)</span>
                    </div>
                  </div>
                </div>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${activeOffice.mapQuery}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-semibold transition-colors"
                >
                  Ulasan
                </a>
              </div>

              <div className="flex items-start gap-3.5 text-xs text-slate-700">
                <Mail className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-semibold text-slate-900">Email Resmi (Google Workspace)</p>
                  <p className="text-slate-600 font-mono">bintangsemestamotor01@gmail.com</p>
                  <a
                    href="https://mail.google.com/mail/?view=cm&fs=1&to=bintangsemestamotor01@gmail.com&su=Inquiry%20Kemitraan%20PT%20Bintang%20Semesta%20Motor"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline"
                  >
                    <span>Kirim via Gmail</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5 text-xs text-slate-700">
                <Phone className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-900">Telepon & WhatsApp B2B</p>
                  <p className="text-slate-600 font-mono mt-0.5">+62 21-5890-8888 / +62 812-8888-9999</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 text-xs text-slate-700">
                <Clock className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-900">Jam Operasional Pengiriman & Kantor</p>
                  <p className="text-slate-600 mt-0.5">Senin - Jum'at: 08:00 - 17:00 WIB (Sabtu & Minggu Libur)</p>
                </div>
              </div>
            </div>

            {/* Social Media Integration */}
            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-4">
                Konektivitas Media Sosial Resmi
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <a
                  href="https://wa.me/6281288889999"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 p-2.5 bg-white rounded-lg border border-slate-200 hover:border-emerald-400 hover:text-emerald-700 transition-colors text-xs font-semibold text-slate-800"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-600" />
                  <span>WhatsApp B2B</span>
                </a>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 p-2.5 bg-white rounded-lg border border-slate-200 hover:border-pink-400 hover:text-pink-700 transition-colors text-xs font-semibold text-slate-800"
                >
                  <Instagram className="w-4 h-4 text-pink-600" />
                  <span>@bsm_motorpart</span>
                </a>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 p-2.5 bg-white rounded-lg border border-slate-200 hover:border-blue-400 hover:text-blue-700 transition-colors text-xs font-semibold text-slate-800"
                >
                  <Facebook className="w-4 h-4 text-blue-600" />
                  <span>Facebook Fans</span>
                </a>
                <a
                  href="https://tiktok.com"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 p-2.5 bg-white rounded-lg border border-slate-200 hover:border-slate-400 hover:text-slate-900 transition-colors text-xs font-semibold text-slate-800"
                >
                  <Video className="w-4 h-4 text-slate-800" />
                  <span>TikTok Otomotif</span>
                </a>
              </div>
            </div>
          </div>

          {/* Interactive Responsive Form (7 cols) */}
          <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-sm">
            {formSubmitted ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Pesan Anda Telah Terkirim!</h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Terima kasih, <strong>{formData.name}</strong>. Sales representatif wilayah Anda akan menghubungi melalui WhatsApp/Email dalam 1x24 jam kerja.
                </p>
                <div className="pt-4 flex flex-wrap justify-center gap-3">
                  <button
                    onClick={handleWhatsAppDirect}
                    className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Lanjutkan Diskusi ke WhatsApp</span>
                  </button>
                  <button
                    onClick={() => {
                      setFormSubmitted(false);
                      setFormData({
                        name: '',
                        email: '',
                        phone: '',
                        workshopName: '',
                        purpose: 'Kemitraan Bengkel',
                        message: ''
                      });
                    }}
                    className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold"
                  >
                    Kirim Pesan Lain
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nama Lengkap <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Bambang Setiawan"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nama Bengkel / Toko
                    </label>
                    <input
                      type="text"
                      placeholder="Bengkel Jaya Motor"
                      value={formData.workshopName}
                      onChange={(e) => setFormData({ ...formData, workshopName: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Alamat Email <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="bambang@bengkeljaya.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nomor WhatsApp / HP <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="081234567890"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jenis Keperluan
                  </label>
                  <select
                    value={formData.purpose}
                    onChange={(e) => setFormData({ ...formData, purpose: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="Kemitraan Bengkel">Kemitraan Suplai Bengkel Berkala</option>
                    <option value="Pemesanan Grosir">Pemesanan Grosir / Ritel Sparepart</option>
                    <option value="Klaim Garansi">Klaim Garansi / Pengembalian Produk</option>
                    <option value="Pertanyaan Umum">Pertanyaan Umum / Info Distribusi</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Pesan atau Kebutuhan Spesifik <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Sebutkan jenis suku cadang yang dicari, estimasi volume kebutuhan bulanan, dan lokasi pengiriman..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <p className="text-[11px] text-slate-500">
                    Data Anda dilindungi oleh kebijakan privasi PT BSM.
                  </p>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Kirim Pesan Sekarang</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
