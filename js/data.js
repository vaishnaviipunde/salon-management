/* Generic multi-client salon demo data (supports ?brand=Custom+Salon+Name in URL) */
window.SALON_DEMO = (function () {
  const qs = new URLSearchParams(location.search);
  const rawBrand = (qs.get('brand') || '').trim();
  const BRAND = rawBrand || 'Atelier Hair Studio';
  if (rawBrand) sessionStorage.setItem('demo_brand', rawBrand);
  const ACTIVE_BRAND = sessionStorage.getItem('demo_brand') || BRAND;

  const LENGTHS = [
    { id: 'short', label: 'Short / Men' },
    { id: 'shoulder', label: 'Shoulder' },
    { id: 'midback', label: 'Mid-Back' },
    { id: 'waist', label: 'Waist' }
  ];

  const BRANCHES = [
    { id: 'kp', name: 'Koregaon Park', tag: 'Flagship',
      address: 'Lane 7, Koregaon Park, Pune 411001',
      open: '10:00', close: '20:30', hours: '10:00 AM – 8:30 PM daily',
      phone: '+91 98200 00001', wa: '919820000001',
      map: 'https://www.google.com/maps/search/?api=1&query=Koregaon+Park+Pune' },
    { id: 'baner', name: 'Baner', tag: '',
      address: 'High Street, Baner Road, Pune 411045',
      open: '10:00', close: '21:30', hours: '10:00 AM – 9:30 PM daily',
      phone: '+91 98200 00002', wa: '919820000002',
      map: 'https://www.google.com/maps/search/?api=1&query=Baner+High+Street+Pune' }
  ];

  const TEAM = [
    { id: 'aarav', name: 'Aarav Kulkarni', role: 'Creative Director & Master Colorist', branch: 'kp', founder: true },
    { id: 'riya', name: 'Riya Sharma', role: 'Senior Balayage & Styling Specialist', branch: 'kp', founder: true },
    { id: 'kabir', name: 'Kabir Mehta', role: 'Keratin & Hair Repair Expert', branch: 'kp' },
    { id: 'dev', name: 'Dev Patel', role: "Men's Precision Cuts & Grooming", branch: 'kp' },
    { id: 'meera', name: 'Meera Deshmukh', role: 'Senior Colorist & Bridal Styling', branch: 'baner', founder: true },
    { id: 'rohan', name: 'Rohan Nair', role: 'Hair Spa, Botox & Nanoplastia Specialist', branch: 'baner' },
    { id: 'ananya', name: 'Ananya Joshi', role: 'Precision Cuts & Blow-Dry', branch: 'baner' }
  ];

  const CATEGORIES = [
    { id: 'cut', name: 'Haircuts & Styling' },
    { id: 'color', name: 'Color & Balayage' },
    { id: 'treat', name: 'Treatments & Spa' },
    { id: 'groom', name: 'Grooming, Skin & Nails' }
  ];

  const SERVICES = [
    { id: 'sig-cut', cat: 'cut', name: 'Signature Haircut & Blow-Dry', mins: 60, price: [799, 999, 1199, 1399], popular: true },
    { id: 'men-cut', cat: 'cut', name: "Men's Precision Haircut / Fade", mins: 45, flat: 499, popular: true },
    { id: 'wash-bd', cat: 'cut', name: 'Wash & Luxe Blow-Dry', mins: 45, price: [599, 799, 999, 1199] },
    { id: 'root', cat: 'color', name: 'Root Touch-Up', mins: 60, price: [1299, 1499, 1699, 1999] },
    { id: 'global', cat: 'color', name: 'Global Hair Color', mins: 90, price: [1299, 2799, 3699, 4599] },
    { id: 'hilite', cat: 'color', name: 'Highlights / Babylights', mins: 120, price: [2499, 3999, 5299, 6499] },
    { id: 'balayage', cat: 'color', name: 'Signature Balayage / Airtouch', mins: 150, price: [3999, 5499, 6999, 8499], popular: true },
    { id: 'spa', cat: 'treat', name: 'Nourishing Hair Spa', mins: 60, price: [1199, 1499, 1899, 2299], popular: true },
    { id: 'keratin', cat: 'treat', name: 'Keratin / Hair Botox', mins: 150, price: [3499, 4999, 6999, 8999] },
    { id: 'nano', cat: 'treat', name: 'Smoothening / Nanoplastia', mins: 180, price: [3499, 5299, 7499, 9499] },
    { id: 'beard', cat: 'groom', name: 'Beard Trim & Detox', mins: 30, flat: 299 },
    { id: 'thread', cat: 'groom', name: 'Threading & Brow Shaping', mins: 15, flat: 129 },
    { id: 'mani', cat: 'groom', name: 'Manicure Ritual', mins: 60, flat: 699 },
    { id: 'pedi', cat: 'groom', name: 'Pedicure Ritual', mins: 60, flat: 899 },
    { id: 'facial', cat: 'groom', name: 'Glow Facial / Clean-Up', mins: 60, flat: 1299 }
  ];

  const lengthIndex = id => Math.max(0, LENGTHS.findIndex(l => l.id === id));
  const priceOf = (s, lenId) => s.flat != null ? s.flat : s.price[lengthIndex(lenId)];
  const inr = n => '₹' + Number(n).toLocaleString('en-IN');
  const priceLabel = (s, lenId) => (s.from ? 'from ' : '') + inr(priceOf(s, lenId)) + (s.from ? '+' : '');
  const durLabel = m => m >= 60 ? (Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + (m % 60) + 'm' : '')) : m + 'm';

  return { BRAND: ACTIVE_BRAND, LENGTHS, BRANCHES, TEAM, CATEGORIES, SERVICES, priceOf, priceLabel, inr, durLabel,
    PINS: { '1111': 'Owner', '2222': 'Reception', '3333': 'Stylist' } };
})();
