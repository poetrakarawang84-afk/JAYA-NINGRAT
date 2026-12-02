import { Product, Testimonial, BlogPost } from '../types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    code: 'MTL-SCT-01',
    name: 'Motul Scooter Expert LE 10W-30 0.8L',
    category: 'MOTUL',
    unit: 'BOTOL',
    price: 78000,
    stock: 480,
    minOrder: 1,
    description: 'Pelumas matic Technosynthese dengan aditif anti-wear tingkat tinggi. Menjaga suhu mesin tetap stabil dan tarikan enteng.',
    specs: ['SAE 10W-30', 'JASO MB', 'API SM', 'Isi 800ml', 'Direkomendasikan untuk matic 110cc - 160cc'],
    image: '/src/assets/images/bsm_product_oil_1790577728878.jpg',
    isPopular: true
  },
  {
    id: 'prod-2',
    code: 'IPN-KTN-02',
    name: 'Ipone Katana Scoot 5W-40 Full Synthetic 1L',
    category: 'IPONE',
    unit: 'BOTOL',
    price: 135000,
    stock: 320,
    minOrder: 1,
    description: 'Pelumas 100% full sintetik berstandar balap dari Prancis untuk akselerasi responsif dan perlindungan maksimal di putaran tinggi.',
    specs: ['SAE 5W-40', 'JASO MB', 'API SL', '100% Synthetic', 'Isi 1 Liter'],
    image: '/src/assets/images/bsm_product_oil_1790577728878.jpg',
    isPopular: true
  },
  {
    id: 'prod-3',
    code: 'KND-K60-03',
    name: 'Ban Luar Tubeless Kenda K6007 90/90-14',
    category: 'KENDA',
    unit: 'PCS',
    price: 185000,
    stock: 240,
    minOrder: 1,
    description: 'Ban tapak lebar kompon medium-soft dengan alur pembuang air diagonal. Daya cengkeram maksimal di jalan basah maupun kering.',
    specs: ['Ukuran 90/90-14 Tubeless', 'Pattern Sport Touring', 'Medium Soft Compound', 'Sertifikasi SNI & ISO 9001'],
    image: '/src/assets/images/bsm_product_parts_1790577740282.jpg',
    isPopular: true
  },
  {
    id: 'prod-4',
    code: 'BSH-IRD-04',
    name: 'Bosch Busi Iridium & Kampas Rem OEM Series',
    category: 'BOSCH',
    unit: 'PCS',
    price: 45000,
    stock: 850,
    minOrder: 1,
    description: 'Suku cadang presisi standar pabrikan Jerman dengan daya tahan panas tinggi, pembakaran tuntas, dan pengereman pakem.',
    specs: ['Standar Kualitas Jerman', 'Presisi Tinggi OEM', 'Tahan Panas Ekstrem', 'Kompatibel Motor Injeksi'],
    image: '/src/assets/images/bsm_product_parts_1790577740282.jpg',
    isPopular: true
  },
  {
    id: 'prod-5',
    code: 'LNG-HDT-05',
    name: 'Long Suku Cadang Transmisi & Gear Set Heavy Duty',
    category: 'LONG',
    unit: 'PCS',
    price: 125000,
    stock: 390,
    minOrder: 1,
    description: 'Komponen transmisi dan penggerak berlapis baja tempa presisi tinggi untuk ketahanan beban berat dan pemakaian jangka panjang.',
    specs: ['Baja Tempa Anti-Aus', 'Presisi CNC', 'Cocok Pemakaian Harian & Niaga', 'Garansi Resmi Distributor'],
    image: '/src/assets/images/bsm_product_parts_1790577740282.jpg',
    isPopular: false
  },
  {
    id: 'prod-6',
    code: 'PRS-KMP-06',
    name: 'Prestise Kampas Rem & V-Belt Kit OEM Spec',
    category: 'PRESTISE',
    unit: 'PCS',
    price: 68000,
    stock: 540,
    minOrder: 1,
    description: 'Kampas rem non-asbes dan komponen CVT berstandar OEM yang minim getaran, tidak berdecit, dan awet dipakai di berbagai medan.',
    specs: ['Bahan Ceramic Non-Asbestos', 'Anti-Decit & Minim Debu', 'Durabilitas Tinggi', 'Sertifikasi Mutu SNI'],
    image: '/src/assets/images/bsm_product_parts_1790577740282.jpg',
    isPopular: false
  },
  {
    id: 'prod-7',
    code: 'WIX-FLT-07',
    name: 'WIX Filter Oli & Filter Udara Heavy Duty',
    category: 'WIX',
    unit: 'PCS',
    price: 42000,
    stock: 610,
    minOrder: 2,
    description: 'Elemen penyaring berkerapatan mikro untuk menyaring partikel kotoran halus dan menjaga kebersihan ruang bakar serta pelumasan mesin.',
    specs: ['Filtrasi Efisiensi Tinggi', 'Media Selulosa Premium', 'Aliran Oli & Udara Optimal', 'Standar OEM Internasional'],
    image: '/src/assets/images/bsm_product_parts_1790577740282.jpg',
    isPopular: false
  }
];

export const INITIAL_CUSTOMERS = [
  'CASH',
  'Toko Maju Jaya Motor - Kebon Jeruk',
  'Bengkel Berkah Abadi Motor - Tangerang',
  'Sentral Motor Perkasa - Bandung',
  'Surya Kencana Motor - Semarang',
  'Mitra Sejati Onderdil - Bekasi'
];

export const INITIAL_SALESMEN = [
  'Budi Santoso (SL01)',
  'Rian Pratama (SL02)',
  'Siti Rahmawati (SL03)',
  'Agus Supriyadi (SL04)'
];

export const INITIAL_WAREHOUSES = [
  'GUDANG HO - PT. BSM',
  'GUDANG CABANG SURABAYA - BSM',
  'GUDANG LOGISTIK SEMARANG - BSM',
  'GUDANG HUB BANDUNG - BSM'
];

export const INITIAL_BRANCHES = [
  'PUSAT - JAKARTA',
  'CABANG SURABAYA',
  'CABANG SEMARANG',
  'CABANG BANDUNG'
];

export const INITIAL_TESTIMONIALS: Testimonial[] = [
  {
    id: 'testi-1',
    author: 'Hendra Gunawan',
    role: 'Owner & Kepala Bengkel',
    workshopName: 'Bengkel Maju Jaya Motor',
    city: 'Jakarta Barat',
    rating: 5,
    review: 'Sudah lebih dari 4 tahun kami mempercayakan pasokan sparepart ke PT Bintang Semesta Motor. Ketersediaan Oli Matic Sintetik dan Kampas Rem selalu terjamin, tidak pernah kosong stok. Pelanggan kami sangat puas karena tarikan motor jadi lebih enteng dan rem tidak berdecit.',
    avatar: '/src/assets/images/bsm_workshop_owner_1790577752304.jpg',
    verifiedPartner: true,
    date: '15 September 2026',
    tags: ['Oli Matic', 'Kampas Rem', 'Mitra Prioritas']
  },
  {
    id: 'testi-2',
    author: 'Didik Riyadi',
    role: 'Master Mekanik',
    workshopName: 'Berkah Abadi Servis Motor',
    city: 'Tangerang',
    rating: 5,
    review: 'Busi Injeksi Iridium Dual Platinum BSM sangat diminati para pengendara ojek online dan pekerja komuter. Pengapian jauh lebih stabil dan tahan banting. Pemesanan via Sales Order ERP Beecloud sangat cepat, pesanan sore hari langsung sampai besok pagi.',
    avatar: '/src/assets/images/bsm_workshop_owner_1790577752304.jpg',
    verifiedPartner: true,
    date: '2 September 2026',
    tags: ['Busi Injeksi', 'Layanan Cepat', 'Kemitraan 3 Thn']
  },
  {
    id: 'testi-3',
    author: 'Ratna Sari',
    role: 'Manajer Pembelian',
    workshopName: 'Toko Onderdil Sentral Motor',
    city: 'Bandung',
    rating: 5,
    review: 'Harga grosir dari PT BSM sangat kompetitif untuk kelas distributor resmi dengan jaminan barang 100% original pabrik. Penagihan dan faktur pajaknya rapi sekali, sesuai standar pembukuan enterprise.',
    avatar: '/src/assets/images/bsm_workshop_owner_1790577752304.jpg',
    verifiedPartner: true,
    date: '28 Agustus 2026',
    tags: ['Grosir Ritel', 'Faktur Resmi', 'Ban Tubeless']
  }
];

export const INITIAL_BLOG_POSTS: BlogPost[] = [
  {
    id: 'post-1',
    slug: '5-cara-membedakan-oli-matic-asli-vs-palsu',
    title: '5 Cara Mudah Membedakan Oli Matic Asli vs Rekondisi di Bengkel',
    excerpt: 'Jangan sampai bengkel Anda merugi karena reputasi oli oplosan. Kenali ciri fisik segel botol, aroma kimia, dan nomor batch produksi resmi PT BSM.',
    content: `Peredaran oli palsu atau pelumas oplosan masih menjadi ancaman serius bagi keselamatan mesin kendaraan dan reputasi bengkel independen di Indonesia. Pelumas yang tidak sesuai standar viskositas dapat menyebabkan kerusakan fatal pada komponen CVT, piston baret, hingga overheat mesin dalam kurun waktu kurang dari 1.000 KM.\n\nBerikut 5 langkah validasi oli resmi:\n1. Cek Segel Hologram Laser pada tutup botol yang memantulkan logo PT BSM.\n2. Periksa nomor seri batch di leher botol yang harus identik dengan cetakan barcode kardus distributor.\n3. Warna oli asli jernih keemasan dan tidak berbau menyengat atau berbau hangus.\n4. Gunakan fitur QR scanner resmi untuk memverifikasi autentisitas di server pusat.\n5. Selalu minta faktur resmi Sales Order ber-PPN dari distributor resmi berlisensi.`,
    category: 'Tips Bengkel',
    author: 'Tim Teknis PT BSM',
    date: '24 September 2026',
    readTime: '4 menit baca',
    coverImage: '/src/assets/images/bsm_product_oil_1790577728878.jpg',
    tags: ['Oli Asli', 'Edukasi Bengkel', 'Perawatan CVT'],
    views: 1420
  },
  {
    id: 'post-2',
    slug: 'keunggulan-busi-iridium-untuk-motor-injeksi',
    title: 'Keunggulan Busi Iridium: Tingkatkan Efisiensi BBM Motor Injeksi Modern',
    excerpt: 'Pelajari mengapa busi berujung elektroda 0.6mm iridium mampu membakar tuntas campuran bahan bakar bahkan pada kompresi mesin rasio tinggi.',
    content: `Mesin motor injeksi generasi terbaru seperti eSP+, Blue Core, dan VVA menuntut pengapian berenergi tinggi yang konsisten pada setiap siklus langkah tenaga. Busi nikel konvensional cenderung mengalami degradasi celah loncatan api setelah 8.000 KM.\n\nDengan material Iridium Platinum BSM yang memiliki titik lebur melebihi 2.400 derajat Celsius, elektroda tidak mudah terkikis. Hasil uji lab menunjukkan peningkatan efisiensi konsumsi bahan bakar hingga 8.5% dan akselerasi responsif seketika putaran gas dipelintir.`,
    category: 'Produk & Spek',
    author: 'Ir. Aditya Pratama (R&D Specialist)',
    date: '18 September 2026',
    readTime: '5 menit baca',
    coverImage: '/src/assets/images/bsm_product_parts_1790577740282.jpg',
    tags: ['Busi Iridium', 'Efisiensi BBM', 'Injeksi'],
    views: 980
  },
  {
    id: 'post-3',
    slug: 'perluasan-gudang-distribusi-hub-jawa-timur',
    title: 'PT Bintang Semesta Motor Resmi Operasikan Pusat Distribusi Baru di Surabaya',
    excerpt: 'Fasilitas gudang seluas 4.500 m2 ini memangkas lead time pengiriman sparepart ke wilayah Jawa Timur, Bali, dan Nusa Tenggara menjadi maksimal 24 jam.',
    content: `Sebagai wujud komitmen melayani lebih dari 15.000 bengkel rekanan di seluruh Indonesia, PT Bintang Semesta Motor meresmikan operasional Pusat Distribusi Terpadu Surabaya. Gudang ini terintegrasi penuh dengan sistem cloud ERP Beecloud sehingga setiap Sales Order yang masuk dapat langsung teralokasikan ke rak stok terdekat secara otomatis dalam hitungan menit.`,
    category: 'Kabar Perusahaan',
    author: 'Corporate Secretary BSM',
    date: '10 September 2026',
    readTime: '3 menit baca',
    coverImage: '/src/assets/images/bsm_hero_warehouse_1790577715463.jpg',
    tags: ['Logistik', 'Ekspansi Gudang', 'Beecloud ERP'],
    views: 2150
  }
];
