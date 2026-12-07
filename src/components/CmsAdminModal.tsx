import React, { useState, useRef, useEffect } from 'react';
import { Product, ProductCategory, BlogPost, Testimonial } from '../types';
import { BsmLogo } from './BsmLogo';
import { 
  Settings, 
  Plus, 
  Trash2, 
  Edit3, 
  Upload, 
  Image as ImageIcon, 
  X, 
  ArrowLeft, 
  CheckCircle2, 
  Eye, 
  Star,
  Save,
  Lock,
  KeyRound,
  LogOut,
  AlertTriangle,
  Globe,
  Cloud,
  CloudOff,
  Loader2,
  RefreshCw
} from 'lucide-react';
import { DomainSetupGuide } from './DomainSetupGuide';
import { TestimonialAvatar } from './TestimonialAvatar';
import { resolveAssetUrl } from '../utils/assetResolver';
import {
  createProductInFirestore,
  updateProductInFirestore,
  deleteProductInFirestore,
  createBlogPostInFirestore,
  updateBlogPostInFirestore,
  deleteBlogPostInFirestore,
  updateTestimonialInFirestore,
  deleteTestimonialInFirestore
} from '../services/firestoreCatalogService';

interface DeleteConfirmState {
  type: 'product' | 'blog' | 'testimonial';
  id?: string;
  name: string;
  details?: string;
}

interface CmsAdminModalProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  blogPosts: BlogPost[];
  setBlogPosts: React.Dispatch<React.SetStateAction<BlogPost[]>>;
  testimonials: Testimonial[];
  setTestimonials: React.Dispatch<React.SetStateAction<Testimonial[]>>;
  onClose: () => void;
  onResetDefaults?: () => Promise<void> | void;
  onLogout: () => void;
  isCloudAdmin?: boolean;
  cloudAdminEmail?: string | null;
  cloudAdminUid?: string | null;
  onConnectCloudAdmin?: () => Promise<{ uid: string; email: string } | null>;
  onSyncLocalToCloud?: (uid: string) => Promise<void>;
}

export const CmsAdminModal: React.FC<CmsAdminModalProps> = ({
  products,
  setProducts,
  blogPosts,
  setBlogPosts,
  testimonials,
  setTestimonials,
  onClose,
  onLogout,
  isCloudAdmin = false,
  cloudAdminEmail = null,
  cloudAdminUid = null,
  onConnectCloudAdmin,
  onSyncLocalToCloud
}) => {
  const [activeTab, setActiveTab] = useState<'products' | 'blog' | 'testimonials' | 'domain'>(() => {
    const tab = window.history.state?.cmsTab;
    if (tab === 'products' || tab === 'blog' || tab === 'testimonials' || tab === 'domain') {
      return tab;
    }
    return 'products';
  });
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);
  const [cloudErrorMsg, setCloudErrorMsg] = useState<string | null>(null);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (event.state?.view === 'cms') {
        const tab = event.state?.cmsTab;
        if (tab === 'products' || tab === 'blog' || tab === 'testimonials' || tab === 'domain') {
          setActiveTab(tab);
        } else {
          setActiveTab('products');
        }
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleSelectTab = (tab: 'products' | 'blog' | 'testimonials' | 'domain') => {
    if (tab !== activeTab) {
      window.history.pushState(
        { ...(window.history.state || { view: 'cms' }), view: 'cms', cmsTab: tab },
        '',
        '#cms'
      );
      setActiveTab(tab);
    }
  };

  // ==========================================
  // 1. TAMBAH PRODUK STATE
  // ==========================================
  const [newProdName, setNewProdName] = useState('');
  const [newProdCode, setNewProdCode] = useState('');
  const [newProdCategory, setNewProdCategory] = useState<ProductCategory>('MOTUL');
  const [newProdUnit, setNewProdUnit] = useState<'BOTOL' | 'PCS' | 'DUS'>('BOTOL');
  const [newProdMinOrder, setNewProdMinOrder] = useState<number>(1);
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdSpecs, setNewProdSpecs] = useState<string[]>([
    'Kualitas Standar OEM',
    'Garansi Resmi Pabrik',
    'Lolos Uji Durabilitas'
  ]);
  const [newProdImage, setNewProdImage] = useState<string>('/src/assets/images/bsm_product_oil_1790577728878.jpg');
  const [imageFileName, setImageFileName] = useState<string>('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // ==========================================
  // 2. EDIT PRODUK STATE & MODAL
  // ==========================================
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const editProductFileInputRef = useRef<HTMLInputElement>(null);
  const [isUploadingEditImage, setIsUploadingEditImage] = useState(false);

  // ==========================================
  // 3. TAMBAH BLOG STATE
  // ==========================================
  const [newBlogTitle, setNewBlogTitle] = useState('');
  const [newBlogCategory, setNewBlogCategory] = useState<'Tips Bengkel' | 'Produk & Spek' | 'Kabar Perusahaan'>('Tips Bengkel');
  const [newBlogExcerpt, setNewBlogExcerpt] = useState('');
  const [newBlogContent, setNewBlogContent] = useState('');
  const [newBlogCover, setNewBlogCover] = useState<string>('/src/assets/images/bsm_hero_warehouse_1790577715463.jpg');
  const [blogCoverFileName, setBlogCoverFileName] = useState<string>('');
  const [isUploadingBlogCover, setIsUploadingBlogCover] = useState(false);
  const blogFileInputRef = useRef<HTMLInputElement>(null);

  // ==========================================
  // 4. EDIT BLOG STATE & MODAL
  // ==========================================
  const [editingBlogPost, setEditingBlogPost] = useState<BlogPost | null>(null);
  const [isUploadingEditBlogCover, setIsUploadingEditBlogCover] = useState(false);
  const editBlogFileInputRef = useRef<HTMLInputElement>(null);

  // ==========================================
  // 5. EDIT TESTIMONI STATE & MODAL
  // ==========================================
  const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null);
  const [isUploadingEditTestimonialAvatar, setIsUploadingEditTestimonialAvatar] = useState(false);
  const editTestimonialAvatarInputRef = useRef<HTMLInputElement>(null);

  // ==========================================
  // 6. GANTI KATA SANDI / PIN ADMIN STATE
  // ==========================================
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [confirmAdminPassword, setConfirmAdminPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // ==========================================
  // 7. KONFIRMASI HAPUS / RESET (IN-APP DIALOG)
  // ==========================================
  const [deleteConfirm, setDeleteConfirm] = useState<DeleteConfirmState | null>(null);

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminPassword || newAdminPassword.length < 4) {
      setPasswordError('Kata sandi minimal 4 karakter!');
      return;
    }
    if (newAdminPassword !== confirmAdminPassword) {
      setPasswordError('Konfirmasi kata sandi tidak cocok!');
      return;
    }
    localStorage.setItem('bsm_admin_pin', newAdminPassword.trim());
    setIsPasswordModalOpen(false);
    setNewAdminPassword('');
    setConfirmAdminPassword('');
    setPasswordError(null);
    triggerFeedback('Kata sandi / PIN admin berhasil diubah! Gunakan kata sandi baru untuk login berikutnya.');
  };

  const triggerFeedback = (msg: string) => {
    setCloudErrorMsg(null);
    setSaveSuccessMsg(msg);
    setTimeout(() => setSaveSuccessMsg(null), 4000);
  };

  const triggerCloudError = (msg: string) => {
    setCloudErrorMsg(msg);
  };

  const ensureCloudAdminUid = async (): Promise<string | null> => {
    if (isCloudAdmin && cloudAdminUid) {
      return cloudAdminUid;
    }
    if (onConnectCloudAdmin) {
      const connected = await onConnectCloudAdmin();
      if (connected?.uid) {
        return connected.uid;
      }
    }
    triggerCloudError(
      'Diperlukan login akun Google Admin (bintangsemestamotor01@gmail.com) agar data tersimpan ke Cloud Database dan muncul di semua perangkat.'
    );
    return null;
  };

  // Helper pemrosesan gambar HD (hingga Full HD 1920px, tetap tajam & muat di Firestore)
  const processImageFile = (file: File, callback: (dataUrl: string) => void, setLoading: (l: boolean) => void) => {
    setLoading(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const originalDataUrl = (e.target?.result as string) || '';
      const img = new Image();
      img.onload = () => {
        const MAX_CLOUD_CHARS = 850000;
        const maxHdDim = 1920;

        // Jika gambar sudah HD (<= 1920px) dan ukurannya sudah muat tanpa re-kompresi, pertahankan kualitas asli 100%
        if (img.width <= maxHdDim && img.height <= maxHdDim && originalDataUrl.length <= MAX_CLOUD_CHARS) {
          callback(originalDataUrl);
          setLoading(false);
          return;
        }

        const encodeAtSize = (maxDim: number, mimeType: string, quality: number): string => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          if (width > height && width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }

          canvas.width = Math.max(1, width);
          canvas.height = Math.max(1, height);
          const ctx = canvas.getContext('2d');
          if (!ctx) return '';

          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          return canvas.toDataURL(mimeType, quality);
        };

        // Prioritaskan WebP (lebih tajam & ukuran jauh lebih hemat untuk resolusi HD), fallback ke JPEG
        const webpProbe = encodeAtSize(32, 'image/webp', 0.9);
        const preferredMime = webpProbe.startsWith('data:image/webp') ? 'image/webp' : 'image/jpeg';

        const attempts: Array<[number, number]> = [
          [1920, 0.92],
          [1920, 0.86],
          [1920, 0.80],
          [1920, 0.74],
          [1440, 0.84],
          [1440, 0.76],
          [1280, 0.78],
          [1080, 0.72]
        ];

        let finalResult = '';
        for (const [dim, quality] of attempts) {
          const candidate = encodeAtSize(dim, preferredMime, quality);
          if (candidate) {
            finalResult = candidate;
            if (candidate.length <= MAX_CLOUD_CHARS) {
              break;
            }
          }
        }

        callback(finalResult || originalDataUrl.slice(0, MAX_CLOUD_CHARS));
        setLoading(false);
      };
      img.onerror = () => {
        setLoading(false);
      };
      img.src = originalDataUrl;
    };
    reader.readAsDataURL(file);
  };

  // Handler upload foto produk baru
  const handleProductImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageFileName(file.name);
    processImageFile(file, (dataUrl) => {
      setNewProdImage(dataUrl);
    }, setIsUploadingImage);
  };

  // Handler upload foto produk saat EDIT
  const handleEditProductImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProduct) return;

    processImageFile(file, (dataUrl) => {
      setEditingProduct({
        ...editingProduct,
        image: dataUrl
      });
    }, setIsUploadingEditImage);
  };

  // Handler upload foto cover artikel blog baru
  const handleBlogCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setBlogCoverFileName(file.name);
    processImageFile(file, (dataUrl) => {
      setNewBlogCover(dataUrl);
    }, setIsUploadingBlogCover);
  };

  // Handler upload foto cover artikel saat EDIT
  const handleEditBlogCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingBlogPost) return;

    processImageFile(file, (dataUrl) => {
      setEditingBlogPost({
        ...editingBlogPost,
        coverImage: dataUrl
      });
    }, setIsUploadingEditBlogCover);
  };

  // Handler upload foto profil testimoni saat EDIT
  const handleEditTestimonialAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingTestimonial) return;

    processImageFile(file, (dataUrl) => {
      setEditingTestimonial({
        ...editingTestimonial,
        avatar: dataUrl
      });
    }, setIsUploadingEditTestimonialAvatar);
  };

  // ------------------------------------------
  // ACTION: TAMBAH PRODUK (CLOUD + LOKAL)
  // ------------------------------------------
  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName || !newProdCode) return;

    setIsSyncingCloud(true);
    try {
      const uid = await ensureCloudAdminUid();
      if (!uid) return;

      const validSpecs = newProdSpecs.map((s) => s.trim()).filter((s) => s.length > 0);

      const newProd: Product = {
        id: `prod-${Date.now()}`,
        code: newProdCode.toUpperCase().trim(),
        name: newProdName.trim(),
        category: newProdCategory,
        unit: newProdUnit,
        price: 0,
        stock: 0,
        minOrder: Math.max(1, Number(newProdMinOrder) || 1),
        description: newProdDesc || 'Suku cadang motor presisi tinggi garansi resmi PT BSM.',
        specs: validSpecs.length > 0 ? validSpecs : ['Kualitas Standar OEM', 'Garansi Resmi Pabrik'],
        image: newProdImage || '/src/assets/images/bsm_product_oil_1790577728878.jpg',
        isPopular: false
      };

      await createProductInFirestore(newProd, uid);
      const updated = [newProd, ...products];
      setProducts(updated);
      localStorage.setItem('bsm_custom_products', JSON.stringify(updated));

      // Reset Form
      setNewProdName('');
      setNewProdCode('');
      setNewProdMinOrder(1);
      setNewProdDesc('');
      setNewProdSpecs(['Kualitas Standar OEM', 'Garansi Resmi Pabrik', 'Lolos Uji Durabilitas']);
      setImageFileName('');
      setNewProdImage('/src/assets/images/bsm_product_oil_1790577728878.jpg');
      if (fileInputRef.current) fileInputRef.current.value = '';

      triggerFeedback('Produk baru berhasil diupload ke Cloud Database & langsung tampil di semua perangkat!');
    } catch (err) {
      triggerCloudError('Gagal menyimpan produk ke Cloud Database. Pastikan akun Google Admin aktif dan koneksi internet stabil.');
    } finally {
      setIsSyncingCloud(false);
    }
  };

  // ------------------------------------------
  // ACTION: SIMPAN EDIT PRODUK
  // ------------------------------------------
  const handleSaveEditedProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    setIsSyncingCloud(true);
    try {
      const uid = await ensureCloudAdminUid();
      if (!uid) return;

      const validSpecs = (editingProduct.specs || []).map((s) => s.trim()).filter((s) => s.length > 0);
      const productToSave: Product = {
        ...editingProduct,
        minOrder: Math.max(1, Number(editingProduct.minOrder) || 1),
        specs: validSpecs.length > 0 ? validSpecs : ['Standar Mutu OEM Resmi']
      };

      await updateProductInFirestore(productToSave, uid);
      if (productToSave.id === 'prod-7') {
        localStorage.setItem('bsm_prod7_minorder_cloud_fixed', '1');
      }
      const updated = products.map((p) => (p.id === productToSave.id ? productToSave : p));
      setProducts(updated);
      localStorage.setItem('bsm_custom_products', JSON.stringify(updated));
      setEditingProduct(null);
      triggerFeedback(`Perubahan produk [${editingProduct.name}] berhasil disinkronkan ke semua perangkat!`);
    } catch {
      triggerCloudError('Gagal memperbarui produk di Cloud Database.');
    } finally {
      setIsSyncingCloud(false);
    }
  };

  const handleDeleteProduct = (id: string) => {
    const target = products.find((p) => p.id === id);
    setDeleteConfirm({
      type: 'product',
      id,
      name: target ? target.name : 'Produk',
      details: target ? `Kode SKU: ${target.code} (${target.category})` : undefined
    });
  };

  // ------------------------------------------
  // ACTION: TAMBAH BLOG
  // ------------------------------------------
  const handleAddBlogPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlogTitle || !newBlogContent) return;

    setIsSyncingCloud(true);
    try {
      const uid = await ensureCloudAdminUid();
      if (!uid) return;

      const newPost: BlogPost = {
        id: `post-${Date.now()}`,
        slug: newBlogTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) || `post-${Date.now()}`,
        title: newBlogTitle,
        excerpt: newBlogExcerpt || newBlogContent.slice(0, 120) + '...',
        content: newBlogContent,
        category: newBlogCategory,
        author: 'Tim Editorial PT BSM',
        date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
        readTime: '3 menit baca',
        coverImage: newBlogCover,
        tags: ['Update Resmi', 'Otomotif'],
        views: 12
      };

      await createBlogPostInFirestore(newPost, uid);
      const updated = [newPost, ...blogPosts];
      setBlogPosts(updated);
      localStorage.setItem('bsm_custom_blog_posts', JSON.stringify(updated));

      setNewBlogTitle('');
      setNewBlogExcerpt('');
      setNewBlogContent('');
      setBlogCoverFileName('');
      setNewBlogCover('/src/assets/images/bsm_hero_warehouse_1790577715463.jpg');
      if (blogFileInputRef.current) blogFileInputRef.current.value = '';
      triggerFeedback('Artikel blog baru berhasil dipublikasikan ke Cloud Database!');
    } catch {
      triggerCloudError('Gagal mempublikasikan artikel ke Cloud Database.');
    } finally {
      setIsSyncingCloud(false);
    }
  };

  // ------------------------------------------
  // ACTION: SIMPAN EDIT BLOG
  // ------------------------------------------
  const handleSaveEditedBlogPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBlogPost) return;

    setIsSyncingCloud(true);
    try {
      const uid = await ensureCloudAdminUid();
      if (!uid) return;

      await updateBlogPostInFirestore(editingBlogPost, uid);
      const updated = blogPosts.map((post) => (post.id === editingBlogPost.id ? editingBlogPost : post));
      setBlogPosts(updated);
      localStorage.setItem('bsm_custom_blog_posts', JSON.stringify(updated));
      setEditingBlogPost(null);
      triggerFeedback(`Artikel "${editingBlogPost.title}" berhasil diperbarui di Cloud!`);
    } catch {
      triggerCloudError('Gagal memperbarui artikel di Cloud Database.');
    } finally {
      setIsSyncingCloud(false);
    }
  };

  const handleDeleteBlogPost = (id: string) => {
    const target = blogPosts.find((p) => p.id === id);
    setDeleteConfirm({
      type: 'blog',
      id,
      name: target ? target.title : 'Artikel Berita',
      details: target ? `Kategori: ${target.category}` : undefined
    });
  };

  // ------------------------------------------
  // ACTION: SIMPAN EDIT TESTIMONIAL
  // ------------------------------------------
  const handleSaveEditedTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTestimonial) return;

    setIsSyncingCloud(true);
    try {
      const uid = await ensureCloudAdminUid();
      if (!uid) return;

      await updateTestimonialInFirestore(editingTestimonial, uid);
      const updated = testimonials.map((t) => (t.id === editingTestimonial.id ? editingTestimonial : t));
      setTestimonials(updated);
      localStorage.setItem('bsm_custom_testimonials', JSON.stringify(updated));
      setEditingTestimonial(null);
      triggerFeedback(`Testimoni dari ${editingTestimonial.author} berhasil diperbarui di Cloud!`);
    } catch {
      triggerCloudError('Gagal memperbarui testimoni di Cloud Database.');
    } finally {
      setIsSyncingCloud(false);
    }
  };

  const handleDeleteTestimonial = (id: string) => {
    const target = testimonials.find((t) => t.id === id);
    setDeleteConfirm({
      type: 'testimonial',
      id,
      name: target ? `Ulasan dari ${target.author}` : 'Testimoni',
      details: target ? `${target.workshopName} (${target.city})` : undefined
    });
  };

  const handleConfirmAction = async () => {
    if (!deleteConfirm) return;
    setIsSyncingCloud(true);

    try {
      const uid = await ensureCloudAdminUid();
      if (!uid) return;

      if (deleteConfirm.type === 'product' && deleteConfirm.id) {
        const targetId = deleteConfirm.id;
        const targetName = deleteConfirm.name;
        await deleteProductInFirestore(targetId);
        const updated = products.filter((p) => p.id !== targetId);
        setProducts(updated);
        localStorage.setItem('bsm_custom_products', JSON.stringify(updated));
        triggerFeedback(`Produk "${targetName}" berhasil dihapus dari Cloud & semua perangkat.`);
      } else if (deleteConfirm.type === 'blog' && deleteConfirm.id) {
        const targetId = deleteConfirm.id;
        const targetTitle = deleteConfirm.name;
        await deleteBlogPostInFirestore(targetId);
        const updated = blogPosts.filter((p) => p.id !== targetId);
        setBlogPosts(updated);
        localStorage.setItem('bsm_custom_blog_posts', JSON.stringify(updated));
        triggerFeedback(`Artikel "${targetTitle}" berhasil dihapus dari Cloud.`);
      } else if (deleteConfirm.type === 'testimonial' && deleteConfirm.id) {
        const targetId = deleteConfirm.id;
        await deleteTestimonialInFirestore(targetId);
        const updated = testimonials.filter((t) => t.id !== targetId);
        setTestimonials(updated);
        localStorage.setItem('bsm_custom_testimonials', JSON.stringify(updated));
        triggerFeedback('Ulasan berhasil dihapus dari Cloud.');
      }
    } catch {
      triggerCloudError('Gagal memproses penghapusan pada Cloud Database.');
    } finally {
      setIsSyncingCloud(false);
      setDeleteConfirm(null);
    }
  };

  return (
    <div className="bg-slate-100 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Navigation */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700 hover:text-blue-900 bg-white px-3 py-1.5 rounded-lg border border-slate-200 transition-colors shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Beranda</span>
            </button>

            <button
              onClick={() => setIsPasswordModalOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white px-3 py-1.5 rounded-lg border border-slate-200 transition-colors shadow-sm"
            >
              <KeyRound className="w-3.5 h-3.5 text-amber-600" />
              <span>Ubah Kata Sandi Admin</span>
            </button>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 hover:text-white hover:bg-rose-600 bg-rose-50 px-3 py-1.5 rounded-lg border border-rose-200 transition-colors shadow-sm"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Kunci & Keluar CMS</span>
            </button>
          </div>
        </div>

        {/* Cloud Sync Status Banner */}
        {isCloudAdmin ? (
          <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2.5 text-xs text-emerald-900">
              <div className="p-1.5 rounded-lg bg-emerald-600 text-white">
                <Cloud className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold">Sinkronisasi Cloud Real-Time Aktif ({cloudAdminEmail})</p>
                <p className="text-[11px] text-emerald-700">
                  Semua produk, foto, artikel, & ulasan yang Anda simpan langsung tampil di HP, tablet, dan komputer lain.
                </p>
              </div>
            </div>
            {onSyncLocalToCloud && cloudAdminUid && (
              <button
                type="button"
                disabled={isSyncingCloud}
                onClick={async () => {
                  setIsSyncingCloud(true);
                  try {
                    await onSyncLocalToCloud(cloudAdminUid);
                    triggerFeedback('Semua data lokal di perangkat ini berhasil disinkronkan ke Cloud Database!');
                  } catch {
                    triggerCloudError('Gagal menyinkronkan data lokal ke Cloud.');
                  } finally {
                    setIsSyncingCloud(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-[11px] font-bold shadow-xs transition-colors"
              >
                {isSyncingCloud ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                <span>Push Data Perangkat Ini ke Cloud</span>
              </button>
            )}
          </div>
        ) : (
          <div className="mb-4 p-4 rounded-xl bg-amber-50 border border-amber-300 flex flex-wrap items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2.5 text-xs text-amber-950">
              <div className="p-2 rounded-lg bg-amber-500 text-white shrink-0">
                <CloudOff className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold">Sinkronisasi Cloud Belum Terhubung (Anda Masuk via PIN)</p>
                <p className="text-[11px] text-amber-800 mt-0.5">
                  Hubungkan akun Google Admin (<code className="font-mono font-bold">bintangsemestamotor01@gmail.com</code>) agar produk yang diupload tampil di perangkat lain.
                </p>
              </div>
            </div>
            {onConnectCloudAdmin && (
              <button
                type="button"
                onClick={() => onConnectCloudAdmin()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold shadow-xs transition-colors"
              >
                <Cloud className="w-3.5 h-3.5" />
                <span>Hubungkan Akun Google Admin</span>
              </button>
            )}
          </div>
        )}

        {/* Cloud Error Alert */}
        {cloudErrorMsg && (
          <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center justify-between gap-2 shadow-sm">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{cloudErrorMsg}</span>
            </div>
            <button onClick={() => setCloudErrorMsg(null)} className="text-rose-500 hover:text-rose-700">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Success Alert */}
        {saveSuccessMsg && (
          <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2 shadow-sm animate-in fade-in duration-150">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{saveSuccessMsg}</span>
          </div>
        )}

        {/* CMS Container */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          
          {/* Header */}
          <div className="p-6 bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <BsmLogo size="md" className="bg-white p-1 rounded-lg" />
              <div>
                <h1 className="text-xl font-bold">Sistem Manajemen Konten (CMS)</h1>
                <p className="text-xs text-slate-400 mt-0.5">
                  Kelola, tambah, edit data produk & spesifikasi, artikel berita, dan ulasan pelanggan secara mandiri.
                </p>
              </div>
            </div>

            {/* Nav Tabs */}
            <div className="flex items-center gap-1.5 bg-slate-800 p-1 rounded-lg">
              <button
                onClick={() => handleSelectTab('products')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  activeTab === 'products'
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Katalog Produk ({products.length})
              </button>
              <button
                onClick={() => handleSelectTab('blog')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  activeTab === 'blog'
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Artikel Blog ({blogPosts.length})
              </button>
              <button
                onClick={() => handleSelectTab('testimonials')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  activeTab === 'testimonials'
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Testimoni ({testimonials.length})
              </button>
              <button
                onClick={() => handleSelectTab('domain')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center gap-1.5 ${
                  activeTab === 'domain'
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-emerald-300 hover:text-white'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Domain Sendiri</span>
              </button>
            </div>
          </div>

          <div className="p-6">
            
            {/* ======================================================== */}
            {/* TAB 1: PRODUK (TAMBAH + EDIT + HAPUS)                    */}
            {/* ======================================================== */}
            {activeTab === 'products' && (
              <div className="space-y-8">
                {/* Form Tambah Produk dengan Upload Gambar */}
                <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                  <div className="flex items-center justify-between mb-4 border-b border-slate-200 pb-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                      <Plus className="w-4 h-4 text-blue-700" />
                      <span>Tambah Produk Baru & Upload Foto</span>
                    </h3>
                    <span className="text-[11px] text-slate-500">Mendukung format JPG, PNG, WEBP (Otomatis Kompresi)</span>
                  </div>

                  <form onSubmit={handleAddProduct} className="space-y-6">
                    
                    {/* SECTION UPLOAD GAMBAR */}
                    <div className="p-4 bg-white rounded-xl border border-slate-200">
                      <label className="block text-xs font-bold text-slate-800 mb-2 flex items-center gap-1.5">
                        <Upload className="w-3.5 h-3.5 text-blue-700" />
                        <span>Foto / Gambar Produk</span>
                        <span className="text-rose-500">*</span>
                      </label>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                        {/* Preview Box 4:3 */}
                        <div className="md:col-span-4 aspect-[4/3] bg-white rounded-lg border-2 border-dashed border-slate-300 overflow-hidden relative group flex items-center justify-center">
                          {newProdImage ? (
                            <>
                              <img
                                src={resolveAssetUrl(newProdImage)}
                                alt="Pratinjau Produk"
                                className="w-full h-full object-contain"
                              />
                              <div className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <button
                                  type="button"
                                  onClick={() => fileInputRef.current?.click()}
                                  className="px-3 py-1.5 bg-white text-slate-900 text-xs font-semibold rounded shadow-md flex items-center gap-1.5"
                                >
                                  <Upload className="w-3.5 h-3.5" />
                                  <span>Ganti Foto</span>
                                </button>
                              </div>
                            </>
                          ) : (
                            <div className="text-center p-4 text-slate-400">
                              <ImageIcon className="w-8 h-8 mx-auto mb-1 text-slate-300" />
                              <span className="text-xs">Belum ada foto</span>
                            </div>
                          )}
                          {isUploadingImage && (
                            <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                              <span className="text-xs font-semibold text-blue-700 animate-pulse">Memproses Foto HD...</span>
                            </div>
                          )}
                        </div>

                        {/* Upload Controls */}
                        <div className="md:col-span-8 space-y-3">
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleProductImageChange}
                            className="hidden"
                            id="product-file-upload"
                          />

                          <div className="flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors shadow-sm"
                            >
                              <Upload className="w-4 h-4" />
                              <span>Pilih File Gambar HD dari Komputer / HP</span>
                            </button>

                            {imageFileName && (
                              <span className="text-xs font-mono text-slate-600 bg-slate-100 px-2.5 py-1.5 rounded border border-slate-200">
                                {imageFileName}
                              </span>
                            )}
                          </div>

                          <div>
                            <input
                              type="url"
                              placeholder="Atau tempel URL gambar HD langsung (https://...)"
                              value={newProdImage.startsWith('data:') ? '' : newProdImage}
                              onChange={(e) => {
                                setNewProdImage(e.target.value);
                                setImageFileName('');
                              }}
                              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                            />
                          </div>

                          <p className="text-[11px] text-slate-500 leading-relaxed">
                            Mendukung foto HD hingga Full HD (1920px). Gambar otomatis dipertahankan ketajamannya agar tampil jernih saat diperbesar.
                          </p>

                          {/* Preset Sample Images */}
                          <div className="pt-2 border-t border-slate-100">
                            <span className="text-[11px] font-semibold text-slate-600 block mb-1.5">
                              Atau pilih dari foto master katalog:
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setNewProdImage('/src/assets/images/bsm_product_oil_1790577728878.jpg');
                                  setImageFileName('Preset Oli BSM');
                                }}
                                className="px-2.5 py-1 text-[11px] rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium border border-slate-200"
                              >
                                Foto Botol Pelumas
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setNewProdImage('/src/assets/images/bsm_product_parts_1790577740282.jpg');
                                  setImageFileName('Preset Busi & Kampas');
                                }}
                                className="px-2.5 py-1 text-[11px] rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium border border-slate-200"
                              >
                                Foto Busi & Kampas
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setNewProdImage('/src/assets/images/bsm_hero_warehouse_1790577715463.jpg');
                                  setImageFileName('Preset Gudang');
                                }}
                                className="px-2.5 py-1 text-[11px] rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium border border-slate-200"
                              >
                                Foto Dus Gudang
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* DETAIL SPESIFIKASI PRODUK */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Nama Produk <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Contoh: Oli Shock Depan BSM 200ml"
                          value={newProdName}
                          onChange={(e) => setNewProdName(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Kode SKU / Master <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Contoh: OLI-SCK-07"
                          value={newProdCode}
                          onChange={(e) => setNewProdCode(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
                        <select
                          value={newProdCategory}
                          onChange={(e) => setNewProdCategory(e.target.value as any)}
                          className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                        >
                          <option value="MOTUL">MOTUL</option>
                          <option value="IPONE">IPONE</option>
                          <option value="LONG">LONG</option>
                          <option value="PRESTISE">PRESTISE</option>
                          <option value="KENDA">KENDA</option>
                          <option value="BOSCH">BOSCH</option>
                          <option value="WIX">WIX</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Satuan Kemasan</label>
                        <select
                          value={newProdUnit}
                          onChange={(e) => setNewProdUnit(e.target.value as any)}
                          className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                        >
                          <option value="BOTOL">BOTOL</option>
                          <option value="PCS">PCS</option>
                          <option value="DUS">DUS</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Kemasan Minimum</label>
                        <input
                          type="number"
                          min={1}
                          required
                          value={newProdMinOrder}
                          onChange={(e) => setNewProdMinOrder(Math.max(1, Number(e.target.value) || 1))}
                          className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                        />
                      </div>

                      <div className="sm:col-span-2 lg:col-span-3">
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Deskripsi Singkat Produk</label>
                        <textarea
                          rows={2}
                          placeholder="Fungsi utama, kecocokan tipe motor (matic/manual/bebek), serta spesifikasi keunggulan..."
                          value={newProdDesc}
                          onChange={(e) => setNewProdDesc(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      </div>

                      {/* SPESIFIKASI TEKNIS OEM */}
                      <div className="sm:col-span-2 lg:col-span-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                        <div className="flex items-center justify-between mb-2.5">
                          <div>
                            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                              <span>Spesifikasi Teknis OEM</span>
                              <span className="text-[11px] font-normal text-slate-500">(Bisa ditambah, diedit, atau dihapus)</span>
                            </label>
                            <span className="text-[11px] text-slate-400 block mt-0.5">
                              Poin-poin spesifikasi ini akan langsung tampil di pop-up spesifikasi pada katalog publik.
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setNewProdSpecs([...newProdSpecs, ''])}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2.5 py-1 rounded-md transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Tambah Poin Spek</span>
                          </button>
                        </div>

                        <div className="space-y-2">
                          {newProdSpecs.map((spec, sIdx) => (
                            <div key={sIdx} className="flex items-center gap-2">
                              <span className="text-[11px] font-mono font-bold text-slate-400 w-5 text-right">
                                {sIdx + 1}.
                              </span>
                              <input
                                type="text"
                                placeholder={`Contoh: Sertifikasi Standar OEM ${sIdx + 1}`}
                                value={spec}
                                onChange={(e) => {
                                  const updated = [...newProdSpecs];
                                  updated[sIdx] = e.target.value;
                                  setNewProdSpecs(updated);
                                }}
                                className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                              />
                              <button
                                type="button"
                                onClick={() => setNewProdSpecs(newProdSpecs.filter((_, i) => i !== sIdx))}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                                title="Hapus spesifikasi ini"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                          {newProdSpecs.length === 0 && (
                            <p className="text-xs text-slate-400 italic py-1">Belum ada poin spesifikasi. Klik tombol di atas untuk menambah.</p>
                          )}
                        </div>

                        {/* Quick preset suggestions */}
                        <div className="mt-3 pt-2.5 border-t border-slate-200/80 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                          <span className="font-semibold text-slate-700">Preset Cepat:</span>
                          {[
                            'Kualitas Standar OEM',
                            'Garansi Resmi Pabrik',
                            'Lolos Uji Durabilitas',
                            'Sertifikasi SNI & ISO',
                            'Tahan Panas & Gesekan Ekstrem',
                            'Presisi Tinggi Pabrikan'
                          ].map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => {
                                if (!newProdSpecs.includes(preset)) {
                                  setNewProdSpecs([...newProdSpecs, preset]);
                                }
                              }}
                              className="px-2 py-0.5 rounded bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-700 text-slate-600 transition-colors shadow-2xs"
                            >
                              + {preset}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-3 border-t border-slate-200">
                      <button
                        type="submit"
                        className="px-6 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold flex items-center gap-2 shadow-sm transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Simpan & Terbitkan Produk ke Katalog</span>
                      </button>
                    </div>
                  </form>
                </div>

                {/* List Produk dengan Tombol EDIT & HAPUS */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      Daftar Master Produk Terdaftar ({products.length} Item)
                    </h3>
                    <span className="text-[11px] text-slate-500">Klik ikon pensil biru untuk mengedit produk</span>
                  </div>

                  <div className="overflow-x-auto border border-slate-200 rounded-xl bg-white">
                    <table className="w-full text-left text-xs text-slate-700">
                      <thead className="bg-slate-100 uppercase text-[11px] font-bold text-slate-800 border-b border-slate-200">
                        <tr>
                          <th className="py-2.5 px-3 w-16 text-center">Foto</th>
                          <th className="py-2.5 px-3 w-28">Kode SKU</th>
                          <th className="py-2.5 px-4 min-w-[200px]">Nama Produk & Spek</th>
                          <th className="py-2.5 px-3">Kategori</th>
                          <th className="py-2.5 px-3">Satuan</th>
                          <th className="py-2.5 px-3 text-center w-24">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {products.map((p) => (
                          <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                            <td className="py-2 px-3 text-center">
                              <div className="w-10 h-10 rounded-md bg-slate-100 border border-slate-200 overflow-hidden mx-auto">
                                <img
                                  src={resolveAssetUrl(p.image)}
                                  alt={p.name}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    (e.target as HTMLElement).style.display = 'none';
                                  }}
                                />
                              </div>
                            </td>
                            <td className="py-2.5 px-3 font-mono text-blue-700 font-semibold">{p.code}</td>
                            <td className="py-2.5 px-4">
                              <div className="font-bold text-slate-900">{p.name}</div>
                              <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                                <span className="bg-slate-100 px-1.5 py-0.2 rounded font-mono text-[10px] text-slate-600">
                                  {p.specs?.length || 0} Spek OEM
                                </span>
                                <span className="truncate max-w-[220px]">
                                  {p.specs?.slice(0, 2).join(' · ')}
                                </span>
                              </div>
                            </td>
                            <td className="py-2.5 px-3 text-slate-600">{p.category}</td>
                            <td className="py-2.5 px-3 font-mono">{p.unit}</td>
                            <td className="py-2.5 px-3 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  onClick={() => setEditingProduct({ ...p })}
                                  className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded transition-colors"
                                  title="Edit Produk ini"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteProduct(p.id)}
                                  className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded transition-colors"
                                  title="Hapus produk"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ======================================================== */}
            {/* TAB 2: BLOG POSTS (TAMBAH + EDIT + HAPUS)                */}
            {/* ======================================================== */}
            {activeTab === 'blog' && (
              <div className="space-y-8">
                {/* Form Tambah Artikel */}
                <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-4 flex items-center gap-2">
                    <Plus className="w-4 h-4 text-blue-700" />
                    <span>Tulis & Terbitkan Artikel Berita Baru</span>
                  </h3>

                  <form onSubmit={handleAddBlogPost} className="space-y-4">
                    {/* SECTION UPLOAD FOTO COVER ARTIKEL */}
                    <div className="p-4 bg-white rounded-xl border border-slate-200">
                      <label className="block text-xs font-bold text-slate-800 mb-2 flex items-center gap-1.5">
                        <Upload className="w-3.5 h-3.5 text-blue-700" />
                        <span>Foto Cover / Gambar Utama Artikel</span>
                        <span className="text-slate-400 font-normal">(Rasio 16:9 Landscape)</span>
                      </label>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                        {/* Preview Box 16:9 */}
                        <div className="md:col-span-5 aspect-[16/9] bg-white rounded-lg border-2 border-dashed border-slate-300 overflow-hidden relative group flex items-center justify-center">
                          {newBlogCover ? (
                            <>
                              <img
                                src={resolveAssetUrl(newBlogCover)}
                                alt="Pratinjau Cover Artikel"
                                className="w-full h-full object-contain"
                              />
                              <div className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <button
                                  type="button"
                                  onClick={() => blogFileInputRef.current?.click()}
                                  className="px-3 py-1.5 bg-white text-slate-900 text-xs font-semibold rounded shadow-md flex items-center gap-1.5"
                                >
                                  <Upload className="w-3.5 h-3.5" />
                                  <span>Ganti Foto</span>
                                </button>
                              </div>
                            </>
                          ) : (
                            <div className="text-center p-4 text-slate-400">
                              <ImageIcon className="w-8 h-8 mx-auto mb-1 text-slate-300" />
                              <span className="text-xs">Belum ada foto</span>
                            </div>
                          )}
                          {isUploadingBlogCover && (
                            <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                              <span className="text-xs font-semibold text-blue-700 animate-pulse">Memproses Foto HD...</span>
                            </div>
                          )}
                        </div>

                        {/* Upload Controls */}
                        <div className="md:col-span-7 space-y-3">
                          <input
                            ref={blogFileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleBlogCoverChange}
                            className="hidden"
                            id="blog-file-upload"
                          />

                          <div className="flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => blogFileInputRef.current?.click()}
                              className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors shadow-sm"
                            >
                              <Upload className="w-4 h-4" />
                              <span>Pilih File Gambar HD dari Komputer / HP</span>
                            </button>

                            {blogCoverFileName && (
                              <span className="text-xs font-mono text-slate-600 bg-slate-100 px-2.5 py-1.5 rounded border border-slate-200 truncate max-w-[200px]">
                                {blogCoverFileName}
                              </span>
                            )}
                          </div>

                          <div>
                            <input
                              type="url"
                              placeholder="Atau tempel URL gambar HD langsung (https://...)"
                              value={newBlogCover.startsWith('data:') ? '' : newBlogCover}
                              onChange={(e) => {
                                setNewBlogCover(e.target.value);
                                setBlogCoverFileName('');
                              }}
                              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                            />
                          </div>

                          <p className="text-[11px] text-slate-500 leading-relaxed">
                            Mendukung foto ilustrasi & berita hingga Full HD (1920px). Gambar dipertahankan ketajamannya agar jelas dibaca & diperbesar.
                          </p>

                          {/* Preset Sample Images */}
                          <div className="pt-2 border-t border-slate-100">
                            <span className="text-[11px] font-semibold text-slate-600 block mb-1.5">
                              Atau pilih foto cover cepat:
                            </span>
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setNewBlogCover('/src/assets/images/bsm_hero_warehouse_1790577715463.jpg');
                                  setBlogCoverFileName('Preset Gudang Logistik');
                                }}
                                className="px-2.5 py-1 text-[11px] rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium border border-slate-200"
                              >
                                Foto Gudang & Logistik
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setNewBlogCover('/src/assets/images/bsm_product_oil_1790577728878.jpg');
                                  setBlogCoverFileName('Preset Pelumas Mesin');
                                }}
                                className="px-2.5 py-1 text-[11px] rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium border border-slate-200"
                              >
                                Foto Edukasi Oli
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setNewBlogCover('/src/assets/images/bsm_product_parts_1790577740282.jpg');
                                  setBlogCoverFileName('Preset Sparepart Busi');
                                }}
                                className="px-2.5 py-1 text-[11px] rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium border border-slate-200"
                              >
                                Foto Suku Cadang & Busi
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setNewBlogCover('/src/assets/images/bsm_workshop_owner_1790577752304.jpg');
                                  setBlogCoverFileName('Preset Bengkel');
                                }}
                                className="px-2.5 py-1 text-[11px] rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium border border-slate-200"
                              >
                                Foto Bengkel Rekanan
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Artikel</label>
                        <input
                          type="text"
                          required
                          placeholder="Contoh: Tips Menjaga Usia Pakai Kampas Rem Motor Bebek & Matic"
                          value={newBlogTitle}
                          onChange={(e) => setNewBlogTitle(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
                        <select
                          value={newBlogCategory}
                          onChange={(e) => setNewBlogCategory(e.target.value as any)}
                          className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                        >
                          <option value="Tips Bengkel">Tips Bengkel</option>
                          <option value="Produk & Spek">Produk & Spek</option>
                          <option value="Kabar Perusahaan">Kabar Perusahaan</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Ringkasan / Excerpt</label>
                      <input
                        type="text"
                        placeholder="Ringkasan 1-2 kalimat untuk kartu artikel..."
                        value={newBlogExcerpt}
                        onChange={(e) => setNewBlogExcerpt(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Isi Konten Lengkap</label>
                      <textarea
                        rows={5}
                        required
                        placeholder="Tuliskan isi artikel lengkap..."
                        value={newBlogContent}
                        onChange={(e) => setNewBlogContent(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Publikasikan Artikel Sekarang</span>
                      </button>
                    </div>
                  </form>
                </div>

                {/* List Artikel dengan Tombol EDIT & HAPUS */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      Daftar Artikel Blog yang Terpublikasi ({blogPosts.length} Artikel)
                    </h3>
                    <span className="text-[11px] text-slate-500">Klik ikon pensil untuk mengedit teks / isi</span>
                  </div>

                  <div className="space-y-3">
                    {blogPosts.map((post) => (
                      <div
                        key={post.id}
                        className="p-3.5 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-4 hover:border-slate-300 transition-colors"
                      >
                        <div className="w-16 h-12 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden shrink-0">
                          <img
                            src={resolveAssetUrl(post.coverImage)}
                            alt={post.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 text-[11px] text-slate-400 mb-1">
                            <span className="font-semibold text-blue-700">{post.category}</span>
                            <span>·</span>
                            <span>{post.date}</span>
                            <span>·</span>
                            <span>{post.readTime}</span>
                          </div>
                          <h4 className="text-sm font-bold text-slate-900 truncate">{post.title}</h4>
                          <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{post.excerpt}</p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => setEditingBlogPost({ ...post })}
                            className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded transition-colors"
                            title="Edit artikel"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteBlogPost(post.id)}
                            className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded transition-colors"
                            title="Hapus artikel"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ======================================================== */}
            {/* TAB 3: TESTIMONIALS (EDIT + HAPUS)                       */}
            {/* ======================================================== */}
            {activeTab === 'testimonials' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Kelola Ulasan & Testimoni Pelanggan ({testimonials.length} Ulasan)
                  </h3>
                  <span className="text-[11px] text-slate-500">Klik ikon pensil untuk mengedit teks atau bintang</span>
                </div>

                <div className="space-y-3">
                  {testimonials.map((t) => (
                    <div
                      key={t.id}
                      className="p-4 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-4 hover:border-slate-300 transition-colors"
                    >
                      <TestimonialAvatar
                        src={t.avatar}
                        name={t.author}
                        sizeClass="w-11 h-11"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="font-bold text-xs text-slate-900">{t.author}</span>
                          <span className="text-[11px] text-slate-500">({t.role} · {t.workshopName}, {t.city})</span>
                          <div className="flex items-center gap-0.5">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3 h-3 ${
                                  i < t.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-xs text-slate-600 italic line-clamp-2">"{t.review}"</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => setEditingTestimonial({ ...t })}
                          className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded transition-colors"
                          title="Edit testimoni ini"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteTestimonial(t.id)}
                          className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded transition-colors"
                          title="Hapus ulasan"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ======================================================== */}
            {/* TAB 4: DOMAIN SENDIRI (CUSTOM DOMAIN INTEGRATION)        */}
            {/* ======================================================== */}
            {activeTab === 'domain' && (
              <DomainSetupGuide isEmbedded={true} />
            )}

          </div>
        </div>

      </div>

      {/* ======================================================== */}
      {/* MODAL 1: EDIT PRODUK POPUP                               */}
      {/* ======================================================== */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Edit3 className="w-5 h-5 text-blue-400" />
                <div>
                  <h3 className="text-base font-bold">Edit Informasi Produk</h3>
                  <p className="text-xs text-slate-400 font-mono">Kode SKU: {editingProduct.code}</p>
                </div>
              </div>
              <button
                onClick={() => setEditingProduct(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditedProduct} className="p-6 space-y-5">
              
              {/* Ganti Foto Produk saat Edit */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <label className="block text-xs font-bold text-slate-800 mb-2">
                  Foto Produk (Bisa Ganti / Upload Baru)
                </label>
                <div className="flex items-center gap-4">
                  <div className="w-28 h-24 rounded-lg bg-white border border-slate-200 overflow-hidden shrink-0 relative">
                    <img
                      src={resolveAssetUrl(editingProduct.image)}
                      alt={editingProduct.name}
                      className="w-full h-full object-contain"
                    />
                    {isUploadingEditImage && (
                      <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                        <span className="text-[10px] font-bold text-blue-700">HD...</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 flex-1">
                    <input
                      ref={editProductFileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleEditProductImageChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => editProductFileInputRef.current?.click()}
                      className="px-3.5 py-1.5 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Foto HD Baru</span>
                    </button>
                    <input
                      type="url"
                      placeholder="Atau tempel URL gambar HD (https://...)"
                      value={editingProduct.image.startsWith('data:') ? '' : editingProduct.image}
                      onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
                      className="w-full px-2.5 py-1 text-[11px] bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    <p className="text-[11px] text-slate-500">
                      Mendukung foto hingga Full HD (1920px) agar gambar tetap tajam.
                    </p>
                  </div>
                </div>
              </div>

              {/* Data Form Edit */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Produk</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kode SKU / Master</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.code}
                    onChange={(e) => setEditingProduct({ ...editingProduct, code: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                  >
                    <option value="MOTUL">MOTUL</option>
                    <option value="IPONE">IPONE</option>
                    <option value="LONG">LONG</option>
                    <option value="PRESTISE">PRESTISE</option>
                    <option value="KENDA">KENDA</option>
                    <option value="BOSCH">BOSCH</option>
                    <option value="WIX">WIX</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Satuan</label>
                  <select
                    value={editingProduct.unit}
                    onChange={(e) => setEditingProduct({ ...editingProduct, unit: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                  >
                    <option value="BOTOL">BOTOL</option>
                    <option value="PCS">PCS</option>
                    <option value="DUS">DUS</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kemasan Minimum</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={editingProduct.minOrder || 1}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        minOrder: Math.max(1, Number(e.target.value) || 1)
                      })
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Deskripsi Singkat</label>
                  <textarea
                    rows={3}
                    value={editingProduct.description}
                    onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                {/* SPESIFIKASI TEKNIS OEM (BISA DI-EDIT) */}
                <div className="sm:col-span-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div className="flex items-center justify-between mb-2.5">
                    <div>
                      <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <span>Spesifikasi Teknis OEM</span>
                        <span className="text-[11px] font-normal text-slate-500">(Bisa ditambah, diedit teksnya, atau dihapus)</span>
                      </label>
                      <span className="text-[11px] text-slate-400 block mt-0.5">
                        Daftar spesifikasi ini akan langsung diperbarui di halaman katalog produk publik.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingProduct({
                        ...editingProduct,
                        specs: [...(editingProduct.specs || []), '']
                      })}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2.5 py-1 rounded-md transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Poin Spek</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    {(editingProduct.specs || []).map((spec, sIdx) => (
                      <div key={sIdx} className="flex items-center gap-2">
                        <span className="text-[11px] font-mono font-bold text-slate-400 w-5 text-right">
                          {sIdx + 1}.
                        </span>
                        <input
                          type="text"
                          placeholder={`Spesifikasi teknis #${sIdx + 1}`}
                          value={spec}
                          onChange={(e) => {
                            const updated = [...(editingProduct.specs || [])];
                            updated[sIdx] = e.target.value;
                            setEditingProduct({
                              ...editingProduct,
                              specs: updated
                            });
                          }}
                          className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const updated = (editingProduct.specs || []).filter((_, i) => i !== sIdx);
                            setEditingProduct({
                              ...editingProduct,
                              specs: updated
                            });
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                          title="Hapus spesifikasi ini"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                    {(editingProduct.specs || []).length === 0 && (
                      <p className="text-xs text-slate-400 italic py-1">Belum ada poin spesifikasi. Klik tombol di atas untuk menambah.</p>
                    )}
                  </div>

                  {/* Preset Cepat saat Edit */}
                  <div className="mt-3 pt-2.5 border-t border-slate-200/80 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                    <span className="font-semibold text-slate-700">Preset Cepat:</span>
                    {[
                      'Kualitas Standar OEM',
                      'Garansi Resmi Pabrik',
                      'Lolos Uji Durabilitas',
                      'Sertifikasi SNI & ISO',
                      'Tahan Panas & Gesekan Ekstrem',
                      'Presisi Tinggi Pabrikan'
                    ].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => {
                          const currentSpecs = editingProduct.specs || [];
                          if (!currentSpecs.includes(preset)) {
                            setEditingProduct({
                              ...editingProduct,
                              specs: [...currentSpecs, preset]
                            });
                          }
                        }}
                        className="px-2 py-0.5 rounded bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-700 text-slate-600 transition-colors shadow-2xs"
                      >
                        + {preset}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold rounded-lg bg-blue-700 hover:bg-blue-800 text-white flex items-center gap-1.5 shadow-sm"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan Perubahan Produk</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: EDIT BLOG POST POPUP                            */}
      {/* ======================================================== */}
      {editingBlogPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Edit3 className="w-5 h-5 text-blue-400" />
                <h3 className="text-base font-bold">Edit Artikel Berita</h3>
              </div>
              <button
                onClick={() => setEditingBlogPost(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditedBlogPost} className="p-6 space-y-4">
              {/* Ganti Foto Cover saat Edit */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <label className="block text-xs font-bold text-slate-800 mb-2">
                  Foto Cover Artikel (Bisa Ganti / Upload Baru)
                </label>
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-full sm:w-44 aspect-[16/9] rounded-lg bg-white border border-slate-200 overflow-hidden shrink-0 relative">
                    <img
                      src={resolveAssetUrl(editingBlogPost.coverImage)}
                      alt={editingBlogPost.title}
                      className="w-full h-full object-contain"
                    />
                    {isUploadingEditBlogCover && (
                      <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                        <span className="text-[10px] font-bold text-blue-700">HD...</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 w-full">
                    <input
                      ref={editBlogFileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleEditBlogCoverChange}
                      className="hidden"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => editBlogFileInputRef.current?.click()}
                        className="px-3.5 py-1.5 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Cover HD Baru</span>
                      </button>
                    </div>
                    <input
                      type="url"
                      placeholder="Atau tempel URL gambar HD (https://...)"
                      value={editingBlogPost.coverImage.startsWith('data:') ? '' : editingBlogPost.coverImage}
                      onChange={(e) => setEditingBlogPost({ ...editingBlogPost, coverImage: e.target.value })}
                      className="w-full px-2.5 py-1 text-[11px] bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    <p className="text-[11px] text-slate-500">
                      Mendukung gambar cover hingga Full HD (1920px).
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Artikel</label>
                  <input
                    type="text"
                    required
                    value={editingBlogPost.title}
                    onChange={(e) => setEditingBlogPost({ ...editingBlogPost, title: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
                  <select
                    value={editingBlogPost.category}
                    onChange={(e) => setEditingBlogPost({ ...editingBlogPost, category: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                  >
                    <option value="Tips Bengkel">Tips Bengkel</option>
                    <option value="Produk & Spek">Produk & Spek</option>
                    <option value="Kabar Perusahaan">Kabar Perusahaan</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Ringkasan / Excerpt</label>
                <input
                  type="text"
                  value={editingBlogPost.excerpt}
                  onChange={(e) => setEditingBlogPost({ ...editingBlogPost, excerpt: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Isi Konten Lengkap</label>
                <textarea
                  rows={6}
                  required
                  value={editingBlogPost.content}
                  onChange={(e) => setEditingBlogPost({ ...editingBlogPost, content: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditingBlogPost(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold rounded-lg bg-blue-700 hover:bg-blue-800 text-white flex items-center gap-1.5 shadow-sm"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan Perubahan Artikel</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 3: EDIT TESTIMONIAL POPUP                          */}
      {/* ======================================================== */}
      {editingTestimonial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Edit3 className="w-5 h-5 text-blue-400" />
                <h3 className="text-base font-bold">Edit Ulasan Testimoni</h3>
              </div>
              <button
                onClick={() => setEditingTestimonial(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditedTestimonial} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
              {/* Foto Profil Mitra */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <label className="block text-xs font-bold text-slate-800 mb-2">
                  Foto Profil Mitra (Upload / Ganti Foto HD)
                </label>
                <div className="flex items-center gap-4">
                  <div className="relative shrink-0">
                    <TestimonialAvatar
                      src={editingTestimonial.avatar}
                      name={editingTestimonial.author}
                      sizeClass="w-16 h-16"
                    />
                    {isUploadingEditTestimonialAvatar && (
                      <div className="absolute inset-0 rounded-full bg-white/80 flex items-center justify-center">
                        <span className="text-[10px] font-bold text-blue-700">HD...</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 flex-1">
                    <input
                      ref={editTestimonialAvatarInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleEditTestimonialAvatarChange}
                      className="hidden"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => editTestimonialAvatarInputRef.current?.click()}
                        className="px-3.5 py-1.5 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Foto Profil</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingTestimonial({
                            ...editingTestimonial,
                            avatar: '/src/assets/images/bsm_workshop_owner_1790577752304.jpg'
                          })
                        }
                        className="px-2.5 py-1.5 bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-lg text-[11px] font-medium"
                      >
                        Gunakan Foto Default
                      </button>
                    </div>
                    <input
                      type="url"
                      placeholder="Atau tempel URL foto profil (https://...)"
                      value={editingTestimonial.avatar.startsWith('data:') ? '' : editingTestimonial.avatar}
                      onChange={(e) => setEditingTestimonial({ ...editingTestimonial, avatar: e.target.value })}
                      className="w-full px-2.5 py-1 text-[11px] bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={editingTestimonial.author}
                  onChange={(e) => setEditingTestimonial({ ...editingTestimonial, author: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Peran / Jabatan</label>
                  <input
                    type="text"
                    required
                    value={editingTestimonial.role}
                    onChange={(e) => setEditingTestimonial({ ...editingTestimonial, role: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kota / Daerah</label>
                  <input
                    type="text"
                    required
                    value={editingTestimonial.city}
                    onChange={(e) => setEditingTestimonial({ ...editingTestimonial, city: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Bengkel / Toko</label>
                <input
                  type="text"
                  required
                  value={editingTestimonial.workshopName}
                  onChange={(e) => setEditingTestimonial({ ...editingTestimonial, workshopName: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Rating Bintang (1 - 5)</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setEditingTestimonial({ ...editingTestimonial, rating: star })}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= editingTestimonial.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Ulasan / Pengalaman</label>
                <textarea
                  rows={4}
                  required
                  value={editingTestimonial.review}
                  onChange={(e) => setEditingTestimonial({ ...editingTestimonial, review: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={editingTestimonial.verifiedPartner}
                  onChange={(e) => setEditingTestimonial({ ...editingTestimonial, verifiedPartner: e.target.checked })}
                  className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                />
                <span>Tandai sebagai Mitra Terverifikasi PT BSM</span>
              </label>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditingTestimonial(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold rounded-lg bg-blue-700 hover:bg-blue-800 text-white flex items-center gap-1.5 shadow-sm"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan Perubahan Testimoni</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 4: UBAH KATA SANDI / PIN ADMIN POPUP               */}
      {/* ======================================================== */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <KeyRound className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold">Ubah Kata Sandi Admin CMS</h3>
              </div>
              <button
                onClick={() => {
                  setIsPasswordModalOpen(false);
                  setPasswordError(null);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdatePassword} className="p-6 space-y-4">
              {passwordError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
                  {passwordError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kata Sandi / PIN Baru (Minimal 4 Karakter)
                </label>
                <input
                  type="password"
                  required
                  placeholder="Masukkan kata sandi baru..."
                  value={newAdminPassword}
                  onChange={(e) => setNewAdminPassword(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Konfirmasi Kata Sandi Baru
                </label>
                <input
                  type="password"
                  required
                  placeholder="Ulangi kata sandi baru..."
                  value={confirmAdminPassword}
                  onChange={(e) => setConfirmAdminPassword(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono"
                />
              </div>

              <p className="text-[11px] text-slate-500 leading-relaxed">
                Setelah kata sandi diubah, siapa pun yang ingin membuka CMS Admin harus memasukkan kata sandi baru ini.
              </p>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setIsPasswordModalOpen(false);
                    setPasswordError(null);
                  }}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold rounded-lg bg-blue-700 hover:bg-blue-800 text-white flex items-center gap-1.5 shadow-sm"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan Kata Sandi Baru</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL KONFIRMASI HAPUS / RESET (IN-APP POPUP)            */}
      {/* ======================================================== */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="p-6 text-center">
              <div className="w-14 h-14 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4 text-rose-600 shadow-inner">
                <AlertTriangle className="w-7 h-7" />
              </div>

              <h3 className="text-base font-bold text-slate-900 mb-2">
                Konfirmasi Hapus Data
              </h3>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 mb-4 text-left">
                <p className="text-sm font-bold text-slate-800 break-words">
                  {deleteConfirm.name}
                </p>
                {deleteConfirm.details && (
                  <p className="text-xs text-slate-500 mt-1 font-mono">
                    {deleteConfirm.details}
                  </p>
                )}
              </div>

              <p className="text-xs text-slate-600 leading-relaxed mb-6">
                Data ini akan segera dihapus permanen dari sistem dan tidak akan tampil lagi di katalog publik. Apakah Anda yakin ingin melanjutkan?
              </p>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDeleteConfirm(null)}
                  className="px-4 py-2.5 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmAction}
                  className="px-4 py-2.5 text-xs font-bold rounded-xl bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/20 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Ya, Hapus Sekarang</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
