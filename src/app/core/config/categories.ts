/**
 * The shop's categories with their photos, used on the home and Collections pages.
 * `category` must match the name in the database table "categories".
 * Photos: Unsplash, free to use (https://unsplash.com/license). `fallback` shows when there is no internet.
 */
const photo = (id: string, crop = '') => `https://images.unsplash.com/photo-${id}?w=900${crop}&q=80&auto=format`;

export interface ShopCategory {
  title: string; category: string; image: string; fallback: string; focus: string; text: string;
}

export const CATEGORIES: ShopCategory[] = [
  { title: 'Sarees', category: 'Saree', image: photo('1727430228383-aa1fb59db8bf'), fallback: '/assets/images/traditional.webp', focus: '55% 45%',
    text: 'Silk and gold for weddings, festivals and family evenings.' },
  { title: 'Lehengas', category: 'Lehenga', image: photo('1767955694884-d4bf352c23c2'), fallback: '/assets/images/traditional.webp', focus: '50% 15%',
    text: 'Full skirts and hand embroidery for the big days.' },
  { title: 'Kurtis', category: 'Kurti', image: photo('1741847639057-b51a25d42892'), fallback: '/assets/images/classy.webp', focus: '45% 20%',
    text: 'Soft cotton prints you can wear every day.' },
  { title: 'Western', category: 'Western', image: photo('1704775991613-4379ee34ad26'), fallback: '/assets/images/JeansTops.jpg', focus: '55% 20%',
    text: 'Dresses, gowns and co-ords for going out.' },
  { title: 'Jumpsuits', category: 'Jumpsuit', image: photo('1764764860028-fd5bee169217'), fallback: '/assets/images/Dresses.jpg', focus: '58% 30%',
    text: 'One piece, fully dressed. From desk to dinner.' },
  { title: 'Accessories', category: 'Accessories', image: photo('1761125056706-fbef48fb74b8', '&h=1200&fit=crop&crop=bottom'), fallback: '/assets/images/classy.webp', focus: '45% 60%',
    text: 'Bags and jewellery that finish the outfit.' },
];

export interface Occasion {
  title: string; text: string; category: string; image: string; fallback: string; focus: string;
}

/** "What are you dressing for?" on the home page. Each one shows products of its category. */
export const OCCASIONS: Occasion[] = [
  { title: 'A wedding', category: 'Lehenga', image: photo('1746372283841-dbb3838f9935'), fallback: '/assets/images/traditional.webp', focus: '50% 35%',
    text: 'Embroidered lehengas that hold their own next to the bride.' },
  { title: 'A festival', category: 'Saree', image: photo('1679006831648-7c9ea12e5807'), fallback: '/assets/images/traditional.webp', focus: '50% 25%',
    text: 'Silk sarees in colours made for lights and sweets.' },
  { title: 'An evening out', category: 'Western', image: photo('1562349486-3355f0c8cefa'), fallback: '/assets/images/Dresses.jpg', focus: '50% 40%',
    text: 'Gowns and dresses for dinner, parties and dancing.' },
  { title: 'A holiday', category: 'Jumpsuit', image: photo('1768982596726-c01dd8a8af32'), fallback: '/assets/images/JeansTops.jpg', focus: '50% 45%',
    text: 'Jumpsuits you can pack, wear and forget about.' },
  { title: 'An ordinary day', category: 'Kurti', image: photo('1764928947261-f5687e0faa4a'), fallback: '/assets/images/classy.webp', focus: '55% 45%',
    text: 'Soft cotton kurtis from morning chai to evening walk.' },
];
