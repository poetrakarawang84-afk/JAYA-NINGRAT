import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Product, ProductCategory, BlogPost, Testimonial } from '../types';
import { INITIAL_PRODUCTS, INITIAL_BLOG_POSTS, INITIAL_TESTIMONIALS } from '../data/initialData';

const VALID_CATEGORIES: ProductCategory[] = [
  'MOTUL',
  'IPONE',
  'LONG',
  'PRESTISE',
  'KENDA',
  'BOSCH',
  'WIX'
];
const VALID_UNITS: Product['unit'][] = ['BOTOL', 'PCS', 'DUS'];
const VALID_BLOG_CATEGORIES: BlogPost['category'][] = [
  'Tips Bengkel',
  'Produk & Spek',
  'Kabar Perusahaan',
  'Distribusi'
];

function sanitizeDocId(rawId: string, prefix: string): string {
  const cleaned = rawId.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 120);
  return cleaned || `${prefix}-${Date.now()}`;
}

function sanitizeProductPayload(product: Product, userUid: string, isCreate: boolean) {
  const category = VALID_CATEGORIES.includes(product.category) ? product.category : 'MOTUL';
  const unit = VALID_UNITS.includes(product.unit) ? product.unit : 'PCS';
  const specs = Array.isArray(product.specs)
    ? product.specs
        .map((s) => String(s).trim().slice(0, 200))
        .filter((s) => s.length > 0)
        .slice(0, 15)
    : ['Standar Mutu OEM Resmi'];

  const base = {
    code: String(product.code || 'SKU-BSM').trim().toUpperCase().slice(0, 64),
    name: String(product.name || 'Produk PT BSM').trim().slice(0, 200),
    category,
    unit,
    price: Number.isFinite(Number(product.price)) ? Math.max(0, Number(product.price)) : 0,
    stock: Number.isFinite(Number(product.stock)) ? Math.max(0, Number(product.stock)) : 0,
    minOrder: Number.isFinite(Number(product.minOrder)) ? Math.max(1, Number(product.minOrder)) : 1,
    description: String(product.description || '').trim().slice(0, 2000),
    specs,
    image: String(product.image || '/src/assets/images/bsm_product_oil_1790577728878.jpg').slice(0, 600000),
    isPopular: Boolean(product.isPopular),
    updatedAt: serverTimestamp()
  };

  if (isCreate) {
    return {
      id: sanitizeDocId(product.id, 'prod'),
      ...base,
      createdBy: userUid.slice(0, 128),
      createdAt: serverTimestamp()
    };
  }
  return base;
}

function sanitizeBlogPayload(post: BlogPost, userUid: string, isCreate: boolean) {
  const category = VALID_BLOG_CATEGORIES.includes(post.category) ? post.category : 'Tips Bengkel';
  const tags = Array.isArray(post.tags)
    ? post.tags
        .map((t) => String(t).trim().slice(0, 60))
        .filter((t) => t.length > 0)
        .slice(0, 10)
    : ['Otomotif'];

  const base = {
    slug: String(post.slug || 'artikel-bsm').trim().slice(0, 160) || 'artikel-bsm',
    title: String(post.title || 'Artikel PT BSM').trim().slice(0, 250),
    excerpt: String(post.excerpt || '').trim().slice(0, 600),
    content: String(post.content || 'Konten artikel PT BSM.').trim().slice(0, 20000),
    category,
    author: String(post.author || 'Tim Editorial PT BSM').trim().slice(0, 120),
    date: String(post.date || new Date().toLocaleDateString('id-ID')).trim().slice(0, 60),
    readTime: String(post.readTime || '3 menit baca').trim().slice(0, 40),
    coverImage: String(post.coverImage || '/src/assets/images/bsm_hero_warehouse_1790577715463.jpg').slice(0, 600000),
    tags,
    views: Number.isFinite(Number(post.views)) ? Math.max(0, Number(post.views)) : 0,
    updatedAt: serverTimestamp()
  };

  if (isCreate) {
    return {
      id: sanitizeDocId(post.id, 'post'),
      ...base,
      createdBy: userUid.slice(0, 128),
      createdAt: serverTimestamp()
    };
  }
  return base;
}

function sanitizeTestimonialPayload(testi: Testimonial, userUid: string, isCreate: boolean) {
  const tags = Array.isArray(testi.tags)
    ? testi.tags
        .map((t) => String(t).trim().slice(0, 60))
        .filter((t) => t.length > 0)
        .slice(0, 10)
    : [];

  const rating = Number.isFinite(Number(testi.rating))
    ? Math.min(5, Math.max(1, Number(testi.rating)))
    : 5;

  const base = {
    author: String(testi.author || 'Mitra Bengkel').trim().slice(0, 120),
    role: String(testi.role || 'Owner Bengkel').trim().slice(0, 120),
    workshopName: String(testi.workshopName || 'Bengkel Mitra').trim().slice(0, 160),
    city: String(testi.city || 'Indonesia').trim().slice(0, 100),
    rating,
    review: String(testi.review || '').trim().slice(0, 2000),
    avatar: String(testi.avatar || '/src/assets/images/bsm_workshop_owner_1790577752304.jpg').slice(0, 600000),
    verifiedPartner: Boolean(testi.verifiedPartner),
    date: String(testi.date || new Date().toLocaleDateString('id-ID')).trim().slice(0, 60),
    tags,
    updatedAt: serverTimestamp()
  };

  if (isCreate) {
    return {
      id: sanitizeDocId(testi.id, 'testi'),
      ...base,
      authorUid: userUid.slice(0, 128),
      createdAt: serverTimestamp()
    };
  }
  return base;
}

// =========================================================================
// REAL-TIME SUBSCRIPTIONS
// =========================================================================

export function subscribeProducts(
  onData: (products: Product[], isFromCloud: boolean) => void,
  onError?: (err: Error) => void
) {
  const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onData([], false);
        return;
      }
      const list: Product[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: data.id || d.id,
          code: data.code || '',
          name: data.name || '',
          category: data.category || 'MOTUL',
          unit: data.unit || 'PCS',
          price: Number(data.price || 0),
          stock: Number(data.stock || 0),
          minOrder: Number(data.minOrder || 1),
          description: data.description || '',
          specs: Array.isArray(data.specs) ? data.specs : [],
          image: data.image || '/src/assets/images/bsm_product_oil_1790577728878.jpg',
          isPopular: Boolean(data.isPopular)
        };
      });
      onData(list, true);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'products');
      } catch (e) {
        if (onError && e instanceof Error) onError(e);
      }
    }
  );
}

export function subscribeBlogPosts(
  onData: (posts: BlogPost[], isFromCloud: boolean) => void,
  onError?: (err: Error) => void
) {
  const q = query(collection(db, 'blogPosts'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onData([], false);
        return;
      }
      const list: BlogPost[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: data.id || d.id,
          slug: data.slug || '',
          title: data.title || '',
          excerpt: data.excerpt || '',
          content: data.content || '',
          category: data.category || 'Tips Bengkel',
          author: data.author || 'Tim Editorial PT BSM',
          date: data.date || '',
          readTime: data.readTime || '3 menit baca',
          coverImage: data.coverImage || '/src/assets/images/bsm_hero_warehouse_1790577715463.jpg',
          tags: Array.isArray(data.tags) ? data.tags : [],
          views: Number(data.views || 0)
        };
      });
      onData(list, true);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'blogPosts');
      } catch (e) {
        if (onError && e instanceof Error) onError(e);
      }
    }
  );
}

export function subscribeTestimonials(
  onData: (testimonials: Testimonial[], isFromCloud: boolean) => void,
  onError?: (err: Error) => void
) {
  const q = query(collection(db, 'testimonials'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onData([], false);
        return;
      }
      const list: Testimonial[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: data.id || d.id,
          author: data.author || '',
          role: data.role || '',
          workshopName: data.workshopName || '',
          city: data.city || '',
          rating: Number(data.rating || 5),
          review: data.review || '',
          avatar: data.avatar || '/src/assets/images/bsm_workshop_owner_1790577752304.jpg',
          verifiedPartner: Boolean(data.verifiedPartner),
          date: data.date || '',
          tags: Array.isArray(data.tags) ? data.tags : []
        };
      });
      onData(list, true);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'testimonials');
      } catch (e) {
        if (onError && e instanceof Error) onError(e);
      }
    }
  );
}

// =========================================================================
// FIRESTORE CRUD MUTATIONS
// =========================================================================

export async function createProductInFirestore(product: Product, userUid: string) {
  const docId = sanitizeDocId(product.id, 'prod');
  const payload = sanitizeProductPayload({ ...product, id: docId }, userUid, true);
  try {
    await setDoc(doc(db, 'products', docId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `products/${docId}`);
  }
}

export async function updateProductInFirestore(product: Product, userUid: string) {
  const docId = sanitizeDocId(product.id, 'prod');
  const payload = sanitizeProductPayload(product, userUid, false);
  try {
    await updateDoc(doc(db, 'products', docId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `products/${docId}`);
  }
}

export async function deleteProductInFirestore(productId: string) {
  const docId = sanitizeDocId(productId, 'prod');
  try {
    await deleteDoc(doc(db, 'products', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${docId}`);
  }
}

export async function createBlogPostInFirestore(post: BlogPost, userUid: string) {
  const docId = sanitizeDocId(post.id, 'post');
  const payload = sanitizeBlogPayload({ ...post, id: docId }, userUid, true);
  try {
    await setDoc(doc(db, 'blogPosts', docId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `blogPosts/${docId}`);
  }
}

export async function updateBlogPostInFirestore(post: BlogPost, userUid: string) {
  const docId = sanitizeDocId(post.id, 'post');
  const payload = sanitizeBlogPayload(post, userUid, false);
  try {
    await updateDoc(doc(db, 'blogPosts', docId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `blogPosts/${docId}`);
  }
}

export async function deleteBlogPostInFirestore(postId: string) {
  const docId = sanitizeDocId(postId, 'post');
  try {
    await deleteDoc(doc(db, 'blogPosts', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `blogPosts/${docId}`);
  }
}

export async function createTestimonialInFirestore(testi: Testimonial, userUid: string) {
  const docId = sanitizeDocId(testi.id, 'testi');
  const payload = sanitizeTestimonialPayload({ ...testi, id: docId }, userUid, true);
  try {
    await setDoc(doc(db, 'testimonials', docId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `testimonials/${docId}`);
  }
}

export async function updateTestimonialInFirestore(testi: Testimonial, userUid: string) {
  const docId = sanitizeDocId(testi.id, 'testi');
  const payload = sanitizeTestimonialPayload(testi, userUid, false);
  try {
    await updateDoc(doc(db, 'testimonials', docId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `testimonials/${docId}`);
  }
}

export async function deleteTestimonialInFirestore(testiId: string) {
  const docId = sanitizeDocId(testiId, 'testi');
  try {
    await deleteDoc(doc(db, 'testimonials', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `testimonials/${docId}`);
  }
}

/**
 * Seeds Firestore with initial data (and migrates any local custom items if Firestore is still empty)
 */
export async function seedCloudCollectionsIfEmpty(
  userUid: string,
  localProductsFallback: Product[],
  localBlogsFallback: BlogPost[],
  localTestimonialsFallback: Testimonial[]
) {
  try {
    const [prodSnap, blogSnap, testiSnap] = await Promise.all([
      getDocs(collection(db, 'products')),
      getDocs(collection(db, 'blogPosts')),
      getDocs(collection(db, 'testimonials'))
    ]);

    const batch = writeBatch(db);
    let hasOperations = false;

    if (prodSnap.empty) {
      const sourceProducts = localProductsFallback.length > 0 ? localProductsFallback : INITIAL_PRODUCTS;
      sourceProducts.forEach((p) => {
        const docId = sanitizeDocId(p.id, 'prod');
        batch.set(doc(db, 'products', docId), sanitizeProductPayload({ ...p, id: docId }, userUid, true));
        hasOperations = true;
      });
    }

    if (blogSnap.empty) {
      const sourceBlogs = localBlogsFallback.length > 0 ? localBlogsFallback : INITIAL_BLOG_POSTS;
      sourceBlogs.forEach((b) => {
        const docId = sanitizeDocId(b.id, 'post');
        batch.set(doc(db, 'blogPosts', docId), sanitizeBlogPayload({ ...b, id: docId }, userUid, true));
        hasOperations = true;
      });
    }

    if (testiSnap.empty) {
      const sourceTestimonials = localTestimonialsFallback.length > 0 ? localTestimonialsFallback : INITIAL_TESTIMONIALS;
      sourceTestimonials.forEach((t) => {
        const docId = sanitizeDocId(t.id, 'testi');
        batch.set(doc(db, 'testimonials', docId), sanitizeTestimonialPayload({ ...t, id: docId }, userUid, true));
        hasOperations = true;
      });
    }

    if (hasOperations) {
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products/blogPosts/testimonials');
  }
}

export async function syncMissingLocalItemsToCloud(
  userUid: string,
  localProducts: Product[],
  localBlogs: BlogPost[],
  localTestimonials: Testimonial[]
) {
  try {
    const [prodSnap, blogSnap, testiSnap] = await Promise.all([
      getDocs(collection(db, 'products')),
      getDocs(collection(db, 'blogPosts')),
      getDocs(collection(db, 'testimonials'))
    ]);

    const existingProductIds = new Set(prodSnap.docs.map((d) => d.id));
    const existingBlogIds = new Set(blogSnap.docs.map((d) => d.id));
    const existingTestiIds = new Set(testiSnap.docs.map((d) => d.id));

    const batch = writeBatch(db);
    let hasOperations = false;

    localProducts.forEach((p) => {
      const docId = sanitizeDocId(p.id, 'prod');
      if (!existingProductIds.has(docId)) {
        batch.set(doc(db, 'products', docId), sanitizeProductPayload({ ...p, id: docId }, userUid, true));
        hasOperations = true;
      }
    });

    localBlogs.forEach((b) => {
      const docId = sanitizeDocId(b.id, 'post');
      if (!existingBlogIds.has(docId)) {
        batch.set(doc(db, 'blogPosts', docId), sanitizeBlogPayload({ ...b, id: docId }, userUid, true));
        hasOperations = true;
      }
    });

    localTestimonials.forEach((t) => {
      const docId = sanitizeDocId(t.id, 'testi');
      if (!existingTestiIds.has(docId)) {
        batch.set(doc(db, 'testimonials', docId), sanitizeTestimonialPayload({ ...t, id: docId }, userUid, true));
        hasOperations = true;
      }
    });

    if (hasOperations) {
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'syncMissingLocalItems');
  }
}

export async function resetAllCloudCollectionsToDefault(userUid: string) {
  try {
    const [prodSnap, blogSnap, testiSnap] = await Promise.all([
      getDocs(collection(db, 'products')),
      getDocs(collection(db, 'blogPosts')),
      getDocs(collection(db, 'testimonials'))
    ]);

    const batch = writeBatch(db);
    prodSnap.docs.forEach((d) => batch.delete(d.ref));
    blogSnap.docs.forEach((d) => batch.delete(d.ref));
    testiSnap.docs.forEach((d) => batch.delete(d.ref));

    INITIAL_PRODUCTS.forEach((p) => {
      const docId = sanitizeDocId(p.id, 'prod');
      batch.set(doc(db, 'products', docId), sanitizeProductPayload({ ...p, id: docId }, userUid, true));
    });
    INITIAL_BLOG_POSTS.forEach((b) => {
      const docId = sanitizeDocId(b.id, 'post');
      batch.set(doc(db, 'blogPosts', docId), sanitizeBlogPayload({ ...b, id: docId }, userUid, true));
    });
    INITIAL_TESTIMONIALS.forEach((t) => {
      const docId = sanitizeDocId(t.id, 'testi');
      batch.set(doc(db, 'testimonials', docId), sanitizeTestimonialPayload({ ...t, id: docId }, userUid, true));
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'resetDefaults');
  }
}
