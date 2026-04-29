import { format, formatDistanceToNow } from 'date-fns';

export const formatDate = (date) => format(new Date(date), 'dd MMM yyyy');
export const formatRelative = (date) => formatDistanceToNow(new Date(date), { addSuffix: true });
export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 0 }).format(amount);

export const getImageUrl = (url) => {
  if (!url) return '/placeholder.jpg';
  if (url.startsWith('http')) return url;
  return url;
};

export const truncate = (str, n = 120) =>
  str && str.length > n ? str.slice(0, n).trimEnd() + '…' : str;

export const slugToTitle = (slug) =>
  slug?.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) || '';

export const buildFormData = (obj) => {
  const fd = new FormData();
  Object.entries(obj).forEach(([k, v]) => {
    if (v === undefined || v === null) return;
    if (Array.isArray(v)) {
      v.forEach(item => {
        if (item instanceof File) fd.append(k, item);
        else fd.append(k, typeof item === 'object' ? JSON.stringify(item) : item);
      });
    } else if (v instanceof File) {
      fd.append(k, v);
    } else if (typeof v === 'object') {
      fd.append(k, JSON.stringify(v));
    } else {
      fd.append(k, v);
    }
  });
  return fd;
};

export const getOpenStatus = (openingHours) => {
  if (!openingHours || !openingHours.length) return { isOpen: false, label: 'Hours unknown' };
  const now = new Date();
  const dayNames = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const today = dayNames[now.getDay()];
  const todayHours = openingHours.find(h => h.day === today);
  if (!todayHours || !todayHours.isOpen) return { isOpen: false, label: 'Closed today' };
  const [openH, openM] = todayHours.openTime.split(':').map(Number);
  const [closeH, closeM] = todayHours.closeTime.split(':').map(Number);
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const openMins = openH * 60 + openM;
  const closeMins = closeH * 60 + closeM;
  const isOpen = nowMins >= openMins && nowMins <= closeMins;
  return {
    isOpen,
    label: isOpen ? `Open · Closes ${todayHours.closeTime}` : `Closed · Opens ${todayHours.openTime}`
  };
};

export const validateFile = (file, maxMB = 3) => {
  const maxBytes = maxMB * 1024 * 1024;
  if (file.size > maxBytes) return `File must be under ${maxMB}MB`;
  if (!['image/jpeg','image/jpg','image/png','image/webp'].includes(file.type)) return 'Only JPEG, PNG, WebP allowed';
  return null;
};