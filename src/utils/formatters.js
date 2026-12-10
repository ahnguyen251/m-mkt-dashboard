export const PRODUCT_ORDER = [
  'MLAND',
  'MMAP',
  'MCRM',
  'M3D',
  'MChat',
  'MValue',
  'MPush',
  'MAtlas',
];

export const PRODUCT_META = {
  Total: {
    name: 'Tất cả sản phẩm',
    shortName: 'Tổng hợp',
    color: '#2563eb',
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    description: 'Tổng hợp chỉ số phễu & doanh thu toàn hệ sinh thái MeeyLand',
  },
  MLAND: {
    name: 'Meey Land (MLAND)',
    shortName: 'MLAND',
    color: '#2563eb',
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    description: 'Cổng thông tin bất động sản trực tuyến',
    hasDAU: true,
  },
  MMAP: {
    name: 'Meey Map (MMAP)',
    shortName: 'MMAP',
    color: '#0ea5e9',
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    description: 'Nền tảng tra cứu quy hoạch bất động sản',
    hasDAU: true,
  },
  MCRM: {
    name: 'Meey CRM (MCRM)',
    shortName: 'MCRM',
    color: '#8b5cf6',
    badge: 'bg-violet-50 text-violet-700 border-violet-200',
    description: 'Quản lý khách hàng & giỏ hàng môi giới BĐS',
    hasDAU: true,
  },
  M3D: {
    name: 'Meey 3D (M3D)',
    shortName: 'M3D',
    color: '#10b981',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    description: 'Giải pháp tham quan & mô hình 3D BĐS',
    hasDAU: false,
  },
  MChat: {
    name: 'Meey Chat (MChat)',
    shortName: 'MChat',
    color: '#f59e0b',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    description: 'Kênh kết nối & trao đổi trực tuyến',
    hasDAU: true,
  },
  MValue: {
    name: 'Meey Value (MValue)',
    shortName: 'MValue',
    color: '#ec4899',
    badge: 'bg-pink-50 text-pink-700 border-pink-200',
    description: 'Định giá bất động sản trực tuyến',
    hasDAU: false,
  },
  MPush: {
    name: 'Meey Push (MPush)',
    shortName: 'MPush',
    color: '#64748b',
    badge: 'bg-slate-100 text-slate-600 border-slate-200',
    description: 'Chưa ghi nhận dữ liệu phát sinh trong kỳ',
    hasDAU: false,
  },
  MAtlas: {
    name: 'Meey Atlas (MAtlas)',
    shortName: 'MAtlas',
    color: '#94a3b8',
    badge: 'bg-slate-100 text-slate-600 border-slate-200',
    description: 'Chưa ghi nhận dữ liệu phát sinh trong kỳ',
    hasDAU: false,
  },
};

export const FUNNEL_STAGES = [
  { key: 'visitors', label: 'Truy cập (kể cả vãng lai)', short: 'Traffic / Visitors', color: '#3b82f6' },
  { key: 'mau', label: 'User MeeyID (MAU)', short: 'MAU (MeeyID)', color: '#0ea5e9' },
  { key: 'registered', label: 'User đăng ký tài khoản', short: 'Đăng ký TK', color: '#8b5cf6' },
  { key: 'paying', label: 'KH trả tiền (>= 1 lần)', short: 'KH trả tiền', color: '#f59e0b' },
  { key: 'returning', label: 'KH quay lại', short: 'KH quay lại', color: '#10b981' },
];

export function formatNumber(val) {
  if (val === null || val === undefined || isNaN(val)) return '0';
  return new Intl.NumberFormat('vi-VN').format(Math.round(val));
}

export function formatCompact(val) {
  if (val === null || val === undefined || isNaN(val)) return '0';
  if (Math.abs(val) >= 1_000_000) return `${(val / 1_000_000).toFixed(2)}M`;
  if (Math.abs(val) >= 1_000) return `${(val / 1_000).toFixed(1)}K`;
  return formatNumber(val);
}

export function formatVND(val, compact = false) {
  if (val === null || val === undefined || isNaN(val)) return '0 ₫';
  if (compact) {
    if (Math.abs(val) >= 1_000_000_000) return `${(val / 1_000_000_000).toFixed(2)} tỷ`;
    if (Math.abs(val) >= 1_000_000) return `${(val / 1_000_000).toFixed(1)} tr`;
    if (Math.abs(val) >= 1_000) return `${(val / 1_000).toFixed(0)}k`;
    return `${formatNumber(val)} ₫`;
  }
  return `${formatNumber(val)} ₫`;
}

export function formatMonth(ym) {
  if (!ym || !ym.includes('-')) return ym;
  const [y, m] = ym.split('-');
  return `T${parseInt(m, 10)}/${y}`;
}

export function formatPct(part, whole, decimals = 2) {
  if (!whole || whole <= 0 || !part) return '0%';
  return `${((part / whole) * 100).toFixed(decimals)}%`;
}

export function calcGrowth(curr, prev) {
  if (!prev || prev === 0) return null;
  return ((curr - prev) / prev) * 100;
}

export function aggregateMonths(seriesByMonth, selectedMonths) {
  const agg = {
    visitors: 0,
    mau: 0,
    registered: 0,
    paying: 0,
    returning: 0,
    revenue: 0,
  };
  for (const m of selectedMonths) {
    const row = seriesByMonth[m];
    if (!row) continue;
    agg.visitors += row.visitors || 0;
    agg.mau += row.mau || 0;
    agg.registered += row.registered || 0;
    agg.paying += row.paying || 0;
    agg.returning += row.returning || 0;
    agg.revenue += row.revenue || 0;
  }
  return agg;
}
