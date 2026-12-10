import { formatMonth, formatNumber, formatVND, formatPct } from '../utils/formatters';

export default function MonthlyDetailTable({ seriesByMonth, months, selectedMonths, productLabel }) {
  const selectedSet = new Set(selectedMonths);
  const visibleMonths = months.filter((m) => selectedSet.has(m));

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100">
        <h3 className="text-base font-bold text-slate-900">Chi tiết theo tháng — {productLabel}</h3>
        <p className="text-xs text-slate-500">Số liệu từng bước phễu, tỷ lệ chuyển đổi và doanh thu theo tháng</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50/80 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200/70">
            <tr>
              <th className="px-5 py-3">Tháng</th>
              <th className="px-4 py-3 text-right">Truy cập</th>
              <th className="px-4 py-3 text-right">MAU (MeeyID)</th>
              <th className="px-4 py-3 text-right">Đăng ký TK</th>
              <th className="px-4 py-3 text-right">KH trả tiền</th>
              <th className="px-4 py-3 text-right">KH quay lại</th>
              <th className="px-4 py-3 text-right">CR (Paid/Reg)</th>
              <th className="px-4 py-3 text-right">Doanh thu</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visibleMonths.map((m) => {
              const r = seriesByMonth[m] || {};
              return (
                <tr key={m} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-5 py-3 font-semibold text-slate-800 whitespace-nowrap">{formatMonth(m)}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-700">{formatNumber(r.visitors || 0)}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                    {r.mau > 0 ? formatNumber(r.mau) : <span className="text-slate-300">—</span>}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                    {r.registered > 0 ? formatNumber(r.registered) : <span className="text-slate-300">—</span>}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                    {r.paying > 0 ? formatNumber(r.paying) : <span className="text-slate-300">—</span>}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                    {r.returning > 0 ? formatNumber(r.returning) : <span className="text-slate-300">—</span>}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {r.paying > 0 && r.registered > 0 ? (
                      <span className="inline-block px-2 py-0.5 rounded bg-amber-50 text-amber-700 text-xs font-semibold">
                        {formatPct(r.paying, r.registered)}
                      </span>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-bold tabular-nums text-slate-900">
                    {r.revenue > 0 ? formatVND(r.revenue) : <span className="text-slate-300 font-normal">—</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
