import { Users, UserCheck, UserPlus, CreditCard, RefreshCw, Banknote } from 'lucide-react';
import { formatNumber, formatVND, formatPct } from '../utils/formatters';

export default function KpiCards({ data, ordersInfo }) {
  const arpu = data.paying > 0 ? data.revenue / data.paying : 0;

  const cards = [
    {
      label: 'Tổng truy cập (Vãng lai)',
      value: formatNumber(data.visitors),
      subValue: 'Tổng lượt truy cập',
      badge: 'Đầu phễu',
      badgeColor: 'bg-blue-50 text-blue-700',
      icon: Users,
      iconBg: 'bg-blue-500/10 text-blue-600',
    },
    {
      label: 'User MeeyID (MAU)',
      value: formatNumber(data.mau),
      subValue: 'Người dùng có MeeyID',
      badge: `CR: ${formatPct(data.mau, data.visitors)} từ Visitor`,
      badgeColor: 'bg-sky-50 text-sky-700',
      icon: UserCheck,
      iconBg: 'bg-sky-500/10 text-sky-600',
    },
    {
      label: 'Đăng ký tài khoản',
      value: formatNumber(data.registered),
      subValue: 'Tài khoản đăng ký mới',
      badge: `CR: ${formatPct(data.registered, data.mau)} từ MAU`,
      badgeColor: 'bg-violet-50 text-violet-700',
      icon: UserPlus,
      iconBg: 'bg-violet-500/10 text-violet-600',
    },
    {
      label: 'KH trả tiền (>= 1 lần)',
      value: formatNumber(data.paying),
      subValue: ordersInfo ? `${formatNumber(ordersInfo.orders)} đơn · ${formatNumber(ordersInfo.packages)} gói` : 'Khách hàng trả phí',
      badge: `CR: ${formatPct(data.paying, data.registered)} từ ĐK`,
      badgeColor: 'bg-amber-50 text-amber-700',
      icon: CreditCard,
      iconBg: 'bg-amber-500/10 text-amber-600',
    },
    {
      label: 'KH quay lại',
      value: formatNumber(data.returning),
      subValue: 'Mua lại / duy trì',
      badge: `Retention: ${formatPct(data.returning, data.paying)}`,
      badgeColor: 'bg-emerald-50 text-emerald-700',
      icon: RefreshCw,
      iconBg: 'bg-emerald-500/10 text-emerald-600',
    },
    {
      label: 'Doanh thu sản phẩm',
      value: formatVND(data.revenue, false),
      subValue: 'Tổng doanh thu ghi nhận',
      badge: arpu > 0 ? `ARPU: ${formatVND(arpu, false)}` : 'Chưa phát sinh DT',
      badgeColor: 'bg-indigo-50 text-indigo-700',
      icon: Banknote,
      iconBg: 'bg-indigo-500/10 text-indigo-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <div
            key={c.label}
            className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 flex flex-col justify-between hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-semibold text-slate-500 leading-snug">{c.label}</span>
              <div className={`p-2 rounded-xl shrink-0 ${c.iconBg}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <div className="my-2.5">
              <div className="text-xl font-extrabold text-slate-900 tracking-tight tabular-nums break-words">
                {c.value}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 truncate" title={c.subValue}>
                {c.subValue}
              </div>
            </div>
            <div>
              <span className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md ${c.badgeColor}`}>
                {c.badge}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
