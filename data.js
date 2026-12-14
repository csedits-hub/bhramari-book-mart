/* ==========================================================
   Bhramari Book Mart — central catalogue data
   NOTE FOR THE SHOP: titles, prices and stock are sample values.
   Edit them here and every page updates automatically.
   ========================================================== */
window.BBM = window.BBM || {};

BBM.STORE = {
  name: 'Bhramari Book Mart',
  address: 'Illantila, Belthangadi 574241, D.K., Karnataka',
  phone: '+91 8296352905',
  phoneRaw: '918296352905',
  upi: '8296352905',
  email: 'bhramaribooks2025@gmail.com',
  whatsapp: 'https://wa.me/918296352905'
};

BBM.CATEGORIES = {
  novels:      { label: 'Novels (English & Kannada)', short: 'Novels',        page: 'novels-bhajana.html',     c1: '#9a3412', c2: '#c2410c', glyph: 'Aa', image: 'assets/covers/novels.svg', blurb: 'Classics and contemporary stories in two languages.' },
  bhajana:     { label: 'Bhajana Books',              short: 'Bhajana',       page: 'novels-bhajana.html',     c1: '#7c2d12', c2: '#b45309', glyph: '♫',  image: 'assets/covers/bhajana.svg', blurb: 'Devotional songs, stotras and daily prayer collections.' },
  dictionaries:{ label: 'Dictionaries',               short: 'Dictionaries',  page: 'reference-guides.html',   c1: '#1e3a5f', c2: '#2c5282', glyph: 'A–Z',image: 'assets/covers/dictionaries.svg', blurb: 'Oxford, English and Kannada dictionaries.' },
  exams:       { label: 'Competitive Exam Guides',    short: 'Exam Guides',   page: 'reference-guides.html',   c1: '#14532d', c2: '#15803d', glyph: '✓',  image: 'assets/covers/exams.svg', blurb: 'Preparation books for KAS, banking, SSC and more.' },
  colouring:   { label: 'Children’s Books & Colouring Books', short: 'Children’s Books', page: 'kids-crafts.html', c1: '#be185d', c2: '#db2777', glyph: '✎', image: 'assets/covers/colouring.svg', blurb: 'Picture books, early readers and colouring fun for children.' },
  crafts:      { label: 'Craft Books',                short: 'Crafts',        page: 'kids-crafts.html',        c1: '#a16207', c2: '#ca8a04', glyph: '✂',  image: 'assets/covers/crafts.svg', blurb: 'Paper, clay and handmade project guides.' },
  herbal:      { label: 'Herbal Medicine Books',      short: 'Herbal',        page: 'wellness-culinary.html',  c1: '#166534', c2: '#4d7c0f', glyph: '❦',  image: 'assets/covers/herbal.svg', blurb: 'Traditional plant knowledge and home remedies.' },
  food:        { label: 'Food Preparation & Cooking Books', short: 'Cooking', page: 'wellness-culinary.html', c1: '#9f1239', c2: '#be123c', glyph: '♨', image: 'assets/covers/food.svg', blurb: 'South Indian and Karnataka recipes, step by step.' },
  biographies: { label: 'Biographies & Inspirational Books', short: 'Biographies', page: 'catalog.html', c1: '#713f12', c2: '#ca8a04', glyph: '★', image: 'assets/covers/novels.svg', blurb: 'Life stories, memoirs and books that inspire.' },
  history:     { label: 'History & Military Books', short: 'History & Military', page: 'catalog.html', c1: '#374151', c2: '#78716c', glyph: '⚔', image: 'assets/covers/dictionaries.svg', blurb: 'History, military studies and historical accounts.' },
  epics:       { label: 'Epics, Mythology & Religious Scriptures', short: 'Epics & Scriptures', page: 'catalog.html', c1: '#7c2d12', c2: '#d97706', glyph: 'ॐ', image: 'assets/covers/bhajana.svg', blurb: 'Epics, mythology, sacred texts and religious scriptures.' },
  other:       { label: 'Other Books', short: 'Other Books', page: 'catalog.html', c1: '#334155', c2: '#64748b', glyph: '⋯', image: 'assets/covers/novels.svg', blurb: 'More titles that do not fit another category.' }
};

/* filters: exam = exam type, subject, age = age group, activity = craft/colour type, kind = sub-type */
BBM.BOOKS = [
  { id:'p01', cat:'biographies', title:'Swami Vivekanandara Jeevana Charitre', author:'Kannada edition', lang:'Kannada', price:180, mrp:220, stock:true, image:'assets/Book%20images/Golden%20Kannada%20Meditation%20Book%20Cover.png', desc:'A Kannada biography and inspirational read.' },
  { id:'p02', cat:'biographies', title:'The 5 AM Club', author:'Robin Sharma', lang:'English', price:299, mrp:399, stock:true, image:'assets/Book%20images/5am-club-book-2.png', desc:'A book about routines, focus and personal growth.' },
  { id:'p03', cat:'herbal', title:'Ajji’s Home Remedies', author:'Kannada edition', lang:'Kannada', price:160, mrp:200, stock:true, image:'assets/Book%20images/ajji.png', desc:'Traditional home-remedy knowledge.' },
  { id:'p04', cat:'herbal', title:'Daithota Herbal Plants Guide', author:'Kannada edition', lang:'Kannada', price:180, mrp:220, stock:true, image:'assets/Book%20images/daithota_book.jpg', desc:'A guide to traditional plants and herbal knowledge.' },
  { id:'p05', cat:'epics', title:'Kannada Devotional Classic', author:'Kannada edition', lang:'Kannada', price:150, mrp:180, stock:true, image:'assets/Book%20images/ima.webp', desc:'Kannada religious and classical text.' },
  { id:'p06', cat:'epics', title:'Mahabharata Story Collection', author:'Kannada edition', lang:'Kannada', price:220, mrp:260, stock:true, image:'assets/Book%20images/image1.png', desc:'A traditional illustrated religious story book.' },
  { id:'p07', cat:'epics', title:'Kannada Sacred Text', author:'Kannada edition', lang:'Kannada', price:180, mrp:220, stock:true, image:'assets/Book%20images/image2.jpg', desc:'A Kannada edition of a sacred text.' },
  { id:'p08', cat:'epics', title:'Kannada Classical Poetry', author:'Kannada edition', lang:'Kannada', price:160, mrp:200, stock:true, image:'assets/Book%20images/image3.jpg', desc:'Kannada literary and classical reading.' },
  { id:'p09', cat:'biographies', title:'Rich Dad Poor Dad', author:'Robert T. Kiyosaki', lang:'English', price:250, mrp:299, stock:true, image:'assets/Book%20images/image4.webp', desc:'A popular personal-finance book.' },
  { id:'p10', cat:'biographies', title:'Swami Vivekananda', author:'Kannada edition', lang:'Kannada', price:180, mrp:220, stock:true, image:'assets/Book%20images/image5.jpg', desc:'Inspirational writing and life lessons.' },
  { id:'p11', cat:'epics', title:'Mahabharata', author:'C. Rajagopalachari', lang:'English', price:250, mrp:299, stock:true, image:'assets/Book%20images/image6.webp', desc:'A retelling of the Mahabharata.' },
  { id:'p12', cat:'epics', title:'Kannada Classical Music Book', author:'Kannada edition', lang:'Kannada', price:200, mrp:240, stock:true, image:'assets/Book%20images/Kannada%20Classical%20Music%20Book%20Cover%20(2).png', desc:'Kannada classical music and devotional content.' },
  { id:'p13', cat:'epics', title:'Kannada Dharma Shastra', author:'Kannada edition', lang:'Kannada', price:250, mrp:300, stock:true, image:'assets/Book%20images/Kannada%20Dharma%20Shastra%20Book%20Cover.png', desc:'A Kannada religious and traditional text.' },
  { id:'p14', cat:'epics', title:'Mahabharata: A Vibrant Epic Battle', author:'C. Rajagopalachari', lang:'English', price:299, mrp:350, stock:true, image:'assets/Book%20images/Mahabharata_%20A%20Vibrant%20Epic%20Battle%20Cover.png', desc:'An illustrated edition of the Mahabharata.' },
  { id:'p15', cat:'biographies', title:'Autobiography of a Yogi', author:'Paramahansa Yogananda', lang:'English', price:350, mrp:399, stock:true, image:'assets/Book%20images/Paramahansa%20Yogananda%20Autobiography%20Cover.png', desc:'The spiritual autobiography of Paramahansa Yogananda.' },
  { id:'p16', cat:'epics', title:'Ramayana', author:'C. Rajagopalachari', lang:'English', price:250, mrp:299, stock:true, image:'assets/Book%20images/Ramayana_%20A%20Glowing%20Epic%20Cover.png', desc:'A retelling of the Ramayana.' },
  { id:'p17', cat:'biographies', title:'Wings of Fire', author:'A. P. J. Abdul Kalam', lang:'English', price:220, mrp:250, stock:true, image:'assets/Book%20images/Wings%20of%20Fire%20Book%20Cover.png', desc:'The autobiography of A. P. J. Abdul Kalam.' },
  { id:'p18', cat:'biographies', title:'You Can Win', author:'Shiv Khera', lang:'English', price:250, mrp:299, stock:true, image:'assets/Book%20images/You%20Can%20Win%20Book%20Cover.png', desc:'A motivational book about personal development.' },
];



/* ---------- Helpers ---------- */
BBM.DEFAULT_BOOKS = BBM.BOOKS.slice();
BBM.CUSTOM_BOOKS_KEY = 'bbm_custom_books_v1';
BBM.BOOK_OVERRIDES_KEY = 'bbm_book_overrides_v1';
BBM.HIDDEN_BOOKS_KEY = 'bbm_hidden_books_v1';
BBM.getCustomBooks = function () { try { const v = JSON.parse(localStorage.getItem(BBM.CUSTOM_BOOKS_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
BBM.getBookOverrides = function () { try { const v = JSON.parse(localStorage.getItem(BBM.BOOK_OVERRIDES_KEY) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } };
BBM.getHiddenBookIds = function () { try { const v = JSON.parse(localStorage.getItem(BBM.HIDDEN_BOOKS_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
BBM.refreshBooks = function () {
  const overrides = BBM.getBookOverrides();
  const hidden = new Set(BBM.getHiddenBookIds());
  const defaults = BBM.DEFAULT_BOOKS.filter(b => !hidden.has(b.id)).map(b => ({ ...b, ...(overrides[b.id] || {}), ownerAdded: false }));
  const defaultIds = new Set(BBM.DEFAULT_BOOKS.map(b => b.id));
  const custom = BBM.getCustomBooks().filter(b => !defaultIds.has(b.id) && !hidden.has(b.id)).map(b => ({ ...b, ownerAdded: true }));
  BBM.BOOKS = defaults.concat(custom);
};
BBM.refreshBooks();
BBM.byId = id => BBM.BOOKS.find(b => b.id === id);
BBM.inr = n => '₹' + Number(n).toLocaleString('en-IN');
BBM.cats = (...keys) => BBM.BOOKS.filter(b => keys.includes(b.cat));
