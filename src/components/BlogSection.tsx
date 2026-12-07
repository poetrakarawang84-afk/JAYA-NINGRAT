import React, { useState, useEffect, useRef } from 'react';
import { BlogPost } from '../types';
import { Bell, BellRing, Clock, ArrowRight, X, Eye, ZoomIn, ZoomOut, RotateCcw, Move } from 'lucide-react';
import { resolveAssetUrl } from '../utils/assetResolver';

interface BlogSectionProps {
  posts: BlogPost[];
  onTriggerNotification: (title: string, body: string) => void;
}

export const BlogSection: React.FC<BlogSectionProps> = ({ posts, onTriggerNotification }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [activePost, setActivePost] = useState<BlogPost | null>(null);
  const [zoomedPost, setZoomedPost] = useState<BlogPost | null>(null);
  const [scale, setScale] = useState<number>(1);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const touchStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const [isSubscribed, setIsSubscribed] = useState<boolean>(() => {
    return localStorage.getItem('bsm_push_subscribed') === 'true';
  });

  const postsRef = useRef(posts);
  postsRef.current = posts;

  const openPostModal = (post: BlogPost) => {
    setActivePost(post);
    window.history.pushState(
      { ...(window.history.state || { view: 'blog' }), blogPostId: post.id },
      '',
      window.location.hash || '#blog'
    );
  };

  const closePostModal = () => {
    if (window.history.state?.blogPostId) {
      window.history.back();
    } else {
      setActivePost(null);
    }
  };

  const openZoomModal = (post: BlogPost) => {
    setZoomedPost(post);
    window.history.pushState(
      { ...(window.history.state || { view: 'blog' }), blogZoomId: post.id },
      '',
      window.location.hash || '#blog'
    );
  };

  const closeZoomModal = () => {
    if (window.history.state?.blogZoomId) {
      window.history.back();
    } else {
      setZoomedPost(null);
    }
  };

  useEffect(() => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
    setIsDragging(false);
  }, [zoomedPost]);

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const postId = event.state?.blogPostId as string | undefined;
      const zoomId = event.state?.blogZoomId as string | undefined;
      setActivePost(postId ? postsRef.current.find((p) => p.id === postId) || null : null);
      setZoomedPost(zoomId ? postsRef.current.find((p) => p.id === zoomId) || null : null);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (zoomedPost) {
          closeZoomModal();
        } else if (activePost) {
          closePostModal();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [zoomedPost, activePost]);

  const handleZoomIn = () => setScale((prev) => Math.min(prev + 0.35, 4));
  const handleZoomOut = () => {
    setScale((prev) => {
      const next = Math.max(prev - 0.35, 0.8);
      if (next <= 1) setPosition({ x: 0, y: 0 });
      return next;
    });
  };
  const handleResetZoom = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (e.deltaY < 0) {
      setScale((prev) => Math.min(prev + 0.25, 4));
    } else {
      setScale((prev) => {
        const next = Math.max(prev - 0.25, 0.8);
        if (next <= 1) setPosition({ x: 0, y: 0 });
        return next;
      });
    }
  };
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPosition({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };
  const handleMouseUp = () => setIsDragging(false);
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      const touch = e.touches[0];
      setIsDragging(true);
      touchStartRef.current = { x: touch.clientX - position.x, y: touch.clientY - position.y };
    }
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length !== 1) return;
    const touch = e.touches[0];
    setPosition({ x: touch.clientX - touchStartRef.current.x, y: touch.clientY - touchStartRef.current.y });
  };
  const handleTouchEnd = () => setIsDragging(false);
  const handleDoubleClick = () => {
    if (scale > 1) {
      handleResetZoom();
    } else {
      setScale(2);
      setPosition({ x: 0, y: 0 });
    }
  };

  const categories = ['Semua', 'Tips Bengkel', 'Produk & Spek', 'Kabar Perusahaan'];

  const filteredPosts = posts.filter(
    (p) => selectedCategory === 'Semua' || p.category === selectedCategory
  );

  const handleToggleSubscribe = () => {
    if (!isSubscribed) {
      if ('Notification' in window && Notification.permission !== 'granted') {
        Notification.requestPermission().then((permission) => {
          if (permission === 'granted') {
            setIsSubscribed(true);
            localStorage.setItem('bsm_push_subscribed', 'true');
            onTriggerNotification(
              'Notifikasi BSM Aktif!',
              'Terima kasih telah berlangganan info rilis suku cadang dan artikel bengkel PT BSM.'
            );
          }
        }).catch(() => {
          setIsSubscribed(true);
          localStorage.setItem('bsm_push_subscribed', 'true');
          onTriggerNotification(
            'Notifikasi Berhasil Diaktifkan',
            'Anda akan menerima notifikasi setiap ada artikel atau promo grosir baru.'
          );
        });
      } else {
        setIsSubscribed(true);
        localStorage.setItem('bsm_push_subscribed', 'true');
        onTriggerNotification(
          'Notifikasi Berhasil Diaktifkan',
          'Anda akan menerima notifikasi setiap ada artikel atau promo grosir baru.'
        );
      }
    } else {
      setIsSubscribed(false);
      localStorage.setItem('bsm_push_subscribed', 'false');
      onTriggerNotification('Notifikasi Dinonaktifkan', 'Langganan notifikasi artikel telah dihentikan.');
    }
  };

  return (
    <section id="blog" className="py-20 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Push Notification Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-10 gap-6">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-2">
              Wawasan & Berita Terbaru Perusahaan
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Kabar Industri Otomotif & Edukasi Bengkel
            </h2>
            <p className="text-slate-600 text-sm mt-2 max-w-2xl">
              Artikel berkala mengenai teknologi pelumas, tips perawatan motor matic, standarisasi suku cadang, dan pembaruan logistik PT BSM.
            </p>
          </div>

          {/* Push Notification Box */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between gap-4 max-w-md shadow-sm">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-lg ${isSubscribed ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-700'}`}>
                {isSubscribed ? <BellRing className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
              </div>
              <div className="text-xs">
                <p className="font-bold text-slate-900">
                  {isSubscribed ? 'Notifikasi Aktif' : 'Notifikasi Artikel'}
                </p>
                <p className="text-slate-500">
                  {isSubscribed ? 'Mendapat update artikel terbaru' : 'Dapatkan update instan artikel & promo'}
                </p>
              </div>
            </div>
            <button
              onClick={handleToggleSubscribe}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                isSubscribed
                  ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  : 'bg-blue-700 text-white hover:bg-blue-800'
              }`}
            >
              {isSubscribed ? 'Matikan' : 'Aktifkan'}
            </button>
          </div>
        </div>

        {/* Categories */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-200/70 rounded-lg overflow-x-auto mb-8 max-w-fit">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-white text-slate-900 shadow-sm font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Blog Post Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredPosts.map((post) => (
            <article
              key={post.id}
              className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col hover:border-slate-300 transition-all hover:shadow-sm group"
            >
              <div
                onClick={() => openZoomModal(post)}
                title="Klik untuk memperbesar gambar HD artikel"
                className="relative aspect-[16/9] bg-slate-100 overflow-hidden cursor-pointer group/img"
              >
                <img
                  src={resolveAssetUrl(post.coverImage)}
                  alt={post.title}
                  referrerPolicy="no-referrer"
                  decoding="async"
                  className="w-full h-full object-cover object-center group-hover/img:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-slate-950/25 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/90 backdrop-blur-sm text-white text-xs font-semibold shadow-lg">
                    <ZoomIn className="w-3.5 h-3.5 text-blue-400" />
                    <span>Klik Perbesar HD</span>
                  </span>
                </div>
                <span className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-sm text-white text-[11px] font-medium px-2 py-0.5 rounded">
                  {post.category}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {post.readTime}
                    </span>
                    <span>·</span>
                    <span>{post.date}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1 font-mono">
                      <Eye className="w-3 h-3" />
                      {post.views}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 mb-2.5 leading-snug line-clamp-2">
                    {post.title}
                  </h3>

                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed mb-4">
                    {post.excerpt}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-500 font-medium">{post.author}</span>
                  <button
                    onClick={() => openPostModal(post)}
                    className="text-xs font-semibold text-blue-700 hover:text-blue-800 flex items-center gap-1 hover:underline"
                  >
                    <span>Baca Selengkapnya</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Read Article Modal */}
      {activePost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[85vh] border border-slate-200 shadow-xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white">
              <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded">
                {activePost.category}
              </span>
              <button
                onClick={closePostModal}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {activePost.title}
              </h2>

              <div className="flex items-center gap-3 text-xs text-slate-500 pb-4 border-b border-slate-200">
                <span>Penulis: <strong>{activePost.author}</strong></span>
                <span>·</span>
                <span>{activePost.date}</span>
                <span>·</span>
                <span>{activePost.readTime}</span>
              </div>

              <div
                onClick={() => openZoomModal(activePost)}
                title="Klik untuk memperbesar gambar artikel resolusi HD penuh"
                className="relative rounded-xl overflow-hidden bg-slate-50 border border-slate-200 cursor-pointer group flex items-center justify-center max-h-[420px]"
              >
                <img
                  src={resolveAssetUrl(activePost.coverImage)}
                  alt={activePost.title}
                  referrerPolicy="no-referrer"
                  decoding="async"
                  className="w-full max-h-[420px] object-contain group-hover:scale-[1.02] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-slate-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/90 text-white text-xs font-semibold shadow-lg">
                    <ZoomIn className="w-3.5 h-3.5 text-blue-400" />
                    <span>Klik Perbesar Gambar HD</span>
                  </span>
                </div>
              </div>

              <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line space-y-3">
                {activePost.content}
              </div>

              <div className="pt-4 border-t border-slate-200 flex flex-wrap gap-1.5">
                {activePost.tags.map((t, i) => (
                  <span key={i} className="text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                    #{t}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                onClick={closePostModal}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-700 text-white hover:bg-blue-800"
              >
                Tutup Artikel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox HD Zoom & Pan untuk Gambar Artikel */}
      {zoomedPost && (
        <div
          onClick={closeZoomModal}
          className="fixed inset-0 z-[60] flex items-center justify-center p-2 sm:p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-150 select-none"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl w-full bg-slate-900 rounded-2xl border border-slate-700/80 shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200 cursor-default"
          >
            <div className="p-3.5 sm:px-6 bg-slate-950/95 border-b border-slate-800 flex items-center justify-between gap-3 text-white z-20">
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-[11px] font-bold text-blue-400 bg-blue-950/80 border border-blue-800/80 px-2 py-0.5 rounded shrink-0">
                  {zoomedPost.category}
                </span>
                <h3 className="text-sm sm:text-base font-bold text-white line-clamp-1">
                  {zoomedPost.title}
                </h3>
              </div>
              <button
                onClick={closeZoomModal}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
                title="Tutup (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="absolute top-16 sm:top-20 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 sm:gap-1.5 px-3 py-1.5 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-full shadow-2xl text-white">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={scale <= 0.8}
                className="p-1.5 hover:bg-slate-800 disabled:opacity-30 rounded-full text-slate-300 hover:text-white transition-colors"
                title="Perkecil Zoom (-)"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="font-mono text-xs font-bold px-1.5 min-w-[46px] text-center text-blue-400 select-none">
                {Math.round(scale * 100)}%
              </span>
              <button
                type="button"
                onClick={handleZoomIn}
                disabled={scale >= 4}
                className="p-1.5 hover:bg-slate-800 disabled:opacity-30 rounded-full text-slate-300 hover:text-white transition-colors"
                title="Perbesar Zoom (+)"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <div className="w-px h-4 bg-slate-700 mx-1" />
              <button
                type="button"
                onClick={handleResetZoom}
                className="p-1.5 hover:bg-slate-800 rounded-full text-slate-300 hover:text-white transition-colors"
                title="Reset Ukuran (100%)"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <div className="hidden sm:flex items-center gap-1 text-[11px] text-slate-400 pl-1 border-l border-slate-700 ml-1">
                <Move className="w-3 h-3 text-slate-400" />
                <span>Klik & geser gambar · Scroll untuk zoom</span>
              </div>
            </div>

            <div
              onWheel={handleWheel}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onDoubleClick={handleDoubleClick}
              className={`relative bg-slate-950 flex items-center justify-center p-4 min-h-[360px] h-[65vh] sm:h-[70vh] overflow-hidden select-none ${
                isDragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              <img
                src={resolveAssetUrl(zoomedPost.coverImage)}
                alt={zoomedPost.title}
                referrerPolicy="no-referrer"
                draggable={false}
                decoding="async"
                style={{
                  transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                  transition: isDragging ? 'none' : 'transform 0.15s ease-out'
                }}
                className="max-h-full max-w-full w-auto h-auto object-contain pointer-events-none select-none rounded-lg shadow-2xl origin-center"
              />
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 pointer-events-none opacity-80 sm:opacity-90">
                <span className="text-[11px] bg-slate-900/80 backdrop-blur-sm text-slate-300 px-3 py-1 rounded-full border border-slate-700/60 shadow">
                  {scale > 1 ? '🔍 Gambar diperbesar · Geser untuk menjelajah' : '💡 Klik 2x atau gunakan tombol di atas untuk zoom & geser'}
                </span>
              </div>
            </div>

            <div className="p-3 sm:px-6 bg-slate-950/95 border-t border-slate-800 flex items-center justify-end gap-2.5 z-20">
              <button
                onClick={closeZoomModal}
                className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
