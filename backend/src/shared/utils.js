const { getFirestore, Timestamp } = require('../infrastructure/database');
const { COLLECTIONS, BUSINESS_ID_PREFIX } = require('./constants');

const generateBusinessId = async (prefix) => {
  const db = getFirestore();
  const year = new Date().getFullYear();
  const counterKey = `${prefix}-${year}`;
  const counterRef = db.collection(COLLECTIONS.ID_COUNTERS).doc(counterKey);

  const newValue = await db.runTransaction(async (transaction) => {
    const counterDoc = await transaction.get(counterRef);

    let currentValue = 0;
    if (counterDoc.exists) {
      currentValue = counterDoc.data().currentValue || 0;
    }

    const nextValue = currentValue + 1;

    transaction.set(
      counterRef,
      {
        businessId: counterKey,
        counterType: prefix,
        currentValue: nextValue,
        updatedAt: Timestamp.now(),
      },
      { merge: true }
    );

    return nextValue;
  });

  const paddedNumber = String(newValue).padStart(6, '0');
  return `${prefix}-${year}-${paddedNumber}`;
};

const parsePaginationParams = (query) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 20));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
};

const sanitizeString = (str) => {
  if (typeof str !== 'string') return str;
  return str.trim().replace(/\s+/g, ' ');
};

const sanitizePhone = (phone) => {
  if (!phone) return phone;
  let cleaned = phone.replace(/[^\d+]/g, '');
  if (!cleaned.startsWith('+')) {
    if (cleaned.startsWith('91') && cleaned.length === 12) {
      cleaned = `+${cleaned}`;
    } else if (cleaned.length === 10) {
      cleaned = `+91${cleaned}`;
    }
  }
  return cleaned;
};

const generateSlug = (text) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
};

const maskSensitiveData = (data, fieldsToMask = []) => {
  const masked = { ...data };
  for (const field of fieldsToMask) {
    if (masked[field]) {
      const value = String(masked[field]);
      if (value.length > 4) {
        masked[field] = `${'*'.repeat(value.length - 4)}${value.slice(-4)}`;
      } else {
        masked[field] = '****';
      }
    }
  }
  return masked;
};

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

const calculatePercentage = (value, percentage) => {
  return Math.round((value * percentage) / 100 * 100) / 100;
};

const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const isValidPhone = (phone) => {
  const phoneRegex = /^\+91[6-9]\d{9}$/;
  return phoneRegex.test(phone);
};

const isValidIFSC = (ifsc) => {
  const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
  return ifscRegex.test(ifsc);
};

const getDateString = (date) => {
  const d = date instanceof Date ? date : new Date(date);
  return d.toISOString().split('T')[0];
};

const getDayOfWeek = (dateStr) => {
  const days = [
    'sunday',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
  ];
  const date = new Date(dateStr);
  return days[date.getDay()];
};

const isWeekend = (dateStr) => {
  const day = new Date(dateStr).getDay();
  return day === 0 || day === 6;
};

const addMinutes = (timeStr, minutes) => {
  const [hours, mins] = timeStr.split(':').map(Number);
  const totalMinutes = hours * 60 + mins + minutes;
  const newHours = Math.floor(totalMinutes / 60) % 24;
  const newMins = totalMinutes % 60;
  return `${String(newHours).padStart(2, '0')}:${String(newMins).padStart(2, '0')}`;
};

const timeToMinutes = (timeStr) => {
  const [hours, mins] = timeStr.split(':').map(Number);
  return hours * 60 + mins;
};

const minutesToTime = (minutes) => {
  const hours = Math.floor(minutes / 60) % 24;
  const mins = minutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
};

module.exports = {
  generateBusinessId,
  parsePaginationParams,
  sanitizeString,
  sanitizePhone,
  generateSlug,
  maskSensitiveData,
  formatCurrency,
  calculatePercentage,
  isValidEmail,
  isValidPhone,
  isValidIFSC,
  getDateString,
  getDayOfWeek,
  isWeekend,
  addMinutes,
  timeToMinutes,
  minutesToTime,
};
