// Photos used as low-opacity backgrounds instead of emoji/icon glyphs.
// Files live in /public/images (source: Unsplash).
export const serviceImage = (name = '') => {
  const n = name.toLowerCase();
  if (n.includes('jenggot') || n.includes('beard') || n.includes('cukur')) {
    return '/images/service-beard.jpg';
  }
  if (n.includes('color') || n.includes('warna') || n.includes('cat')) {
    return '/images/service-coloring.jpg';
  }
  if (n.includes('wash') || n.includes('cuci') || n.includes('keramas')) {
    return '/images/tools.jpg';
  }
  if (n.includes('styl') || n.includes('gaya')) {
    return '/images/service-styling.jpg';
  }
  if (n.includes('potong') || n.includes('cut') || n.includes('haircut')) {
    return '/images/service-haircut.jpg';
  }
  return '/images/shop-interior.jpg';
};

export const formatPrice = (price) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(Number(price) || 0);
