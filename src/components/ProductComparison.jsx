import { useMemo } from 'react';
import EChartBox from './EChartBox';
import {
  PRODUCT_ORDER,
  PRODUCT_META,
  aggregateMonths,
  formatNumber,
  formatCompact,
  formatVND,
  formatPct,
} from '../utils/formatters';
import { ChevronRight } from 'lucide-react';

export default function ProductComparison({
  productsData,
  selectedMonths,
  onSelectProduct,
  showCharts = true,
  showTable = true,
}) {
  const rows = useMemo(() => {
    return PRODUCT_ORDER.map((key) => {
      const agg = aggregateMonths(productsData[key] || {}, selectedMonths);
      return {
        key,
        meta: PRODUCT_META[key],
        ...agg,
      };
    });
  }, [productsData, selectedMonths]);

  const totalRevenue = useMemo(() => rows.reduce((s, r) => s + r.revenue, 0), [rows]);

  const revenueOption = useMemo(() => {
    const revRows = rows.filter((r) => r.revenue > 0);
    return {
      tooltip: {
        trigger: 'item',
        backgroundColor: '#0f172a',
        textStyle: { color: '#f8fafc', fontSize: 12 },
        formatter: (p) => `<b>${p.name}</b><br/>Doanh thu: ${formatVND(p.value)}<br/>Tỷ trọng: ${p.percent}%`,
      },
      legend: {
        bottom: 0,
        textStyle: { fontSize: 12, color: '#475569' },
      },
      series: [
        {
          name: 'Doanh thu',
          type: 'pie',
          radius: ['48%', '74%'],
          center: ['50%', '44%'],
          avoidLabelOverlap: true,
          itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
          label: {
            show: true,
            formatter: '{b}\n{d}%',
            fontSize: 11,
            fontWeight: 600,
          },
          data: revRows.map((r) => ({
            name: r.key,
            value: r.revenue,
            itemStyle: { color: r.meta.color },
          })),
        },
      ],
    };
  }, [rows]);

  const trafficBarOption = useMemo(() => {
    const active = rows.filter((r) => r.visitors > 0 || r.registered > 0);
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: '#0f172a',
        textStyle: { color: '#f8fafc', fontSize: 12 },
      },
      legend: {
        bottom: 0,
        textStyle: { fontSize: 12, color: '#475569' },
      },
      grid: { top: 34, left: 16, right: 16, bottom: 42, containLabel: true },
      xAxis: {
        type: 'category',
        data: active.map((r) => r.key),
        axisLabel: { color: '#475569', fontWeight: 600 },
        axisLine: { lineStyle: { color: '#e2e8f0' } },
      },
      yAxis: {
        type: 'log',
        min: 1,
        name: 'Số lượng (Log)',
        nameTextStyle: { color: '#94a3b8', fontSize: 11 },
        axisLabel: {
          color: '#64748b',
          formatter: (v) => formatCompact(v),
        },
        splitLine: { lineStyle: { color: '#f1f5f9' } },
      },
      series: [
        {
          name: 'Truy cập',
          type: 'bar',
          data: active.map((r) => r.visitors || null),
          itemStyle: { color: '#3b82f6', borderRadius: [4, 4, 0, 0] },
        },
        {
          name: 'MAU (MeeyID)',
          type: 'bar',
          data: active.map((r) => r.mau || null),
          itemStyle: { color: '#0ea5e9', borderRadius: [4, 4, 0, 0] },
        },
        {
          name: 'Đăng ký TK',
          type: 'bar',
          data: active.map((r) => r.registered || null),
          itemStyle: { color: '#8b5cf6', borderRadius: [4, 4, 0, 0] },
        },
        {
          name: 'KH trả tiền',
          type: 'bar',
          data: active.map((r) => r.paying || null),
          itemStyle: { color: '#f59e0b', borderRadius: [4, 4, 0, 0] },
        },
      ],
    };
  }, [rows]);

  return (
    <div className="space-y-6">
      {/* Charts row */}
      {showCharts && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5">
            <div className="mb-3">
              <h3 className="text-base font-bold text-slate-900">So sánh quy mô Phễu giữa các sản phẩm</h3>
              <p className="text-xs text-slate-500">Thang Logarit giúp quan sát đồng thời sản phẩm lớn (MMAP, MLAND) và sản phẩm ngách</p>
            </div>
            <EChartBox option={trafficBarOption} className="w-full h-72" />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5">
            <div className="mb-3">
              <h3 className="text-base font-bold text-slate-900">Cơ cấu Doanh thu theo sản phẩm</h3>
              <p className="text-xs text-slate-500">Tổng doanh thu kỳ chọn: <b className="text-slate-700">{formatVND(totalRevenue)}</b></p>
            </div>
            {totalRevenue > 0 ? (
              <EChartBox option={revenueOption} className="w-full h-72" />
            ) : (
              <div className="h-72 flex items-center justify-center text-sm text-slate-400">
                Không có doanh thu phát sinh trong giai đoạn này
              </div>
            )}
          </div>
        </div>
      )}

      {/* Product breakdown table */}
      {showTable && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">Bảng tổng hợp chỉ số tất cả sản phẩm</h3>
            <p className="text-xs text-slate-500">Nhấn vào từng dòng sản phẩm để xem chi tiết biểu đồ phễu & xu hướng riêng</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50/80 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200/70">
              <tr>
                <th className="px-5 py-3">Sản phẩm</th>
                <th className="px-4 py-3 text-right">Truy cập</th>
                <th className="px-4 py-3 text-right">MAU (MeeyID)</th>
                <th className="px-4 py-3 text-right">Đăng ký TK</th>
                <th className="px-4 py-3 text-right">KH trả tiền</th>
                <th className="px-4 py-3 text-right">KH quay lại</th>
                <th className="px-4 py-3 text-right">CR (Paid/Reg)</th>
                <th className="px-4 py-3 text-right">Doanh thu</th>
                <th className="px-4 py-3 text-right">Tỷ trọng DT</th>
                <th className="px-3 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => {
                const isInactive = r.visitors === 0 && r.mau === 0 && r.registered === 0 && r.revenue === 0;
                return (
                  <tr
                    key={r.key}
                    onClick={() => onSelectProduct(r.key)}
                    className={`cursor-pointer transition-colors hover:bg-blue-50/40 ${
                      isInactive ? 'opacity-55' : ''
                    }`}
                  >
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: r.meta.color }}
                        />
                        <div>
                          <div className="font-bold text-slate-900">{r.key}</div>
                          <div className="text-[11px] text-slate-500">{r.meta.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right font-medium tabular-nums text-slate-800">
                      {formatNumber(r.visitors)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-medium tabular-nums text-slate-800">
                      {r.mau > 0 ? formatNumber(r.mau) : <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-4 py-3.5 text-right font-medium tabular-nums text-slate-800">
                      {r.registered > 0 ? formatNumber(r.registered) : <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-4 py-3.5 text-right font-medium tabular-nums text-slate-800">
                      {r.paying > 0 ? formatNumber(r.paying) : <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-4 py-3.5 text-right font-medium tabular-nums text-slate-800">
                      {r.returning > 0 ? formatNumber(r.returning) : <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums">
                      {r.paying > 0 && r.registered > 0 ? (
                        <span className="inline-block px-2 py-0.5 rounded bg-amber-50 text-amber-700 text-xs font-semibold">
                          {formatPct(r.paying, r.registered)}
                        </span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold tabular-nums text-slate-900">
                      {r.revenue > 0 ? formatVND(r.revenue, true) : <span className="text-slate-300 font-normal">—</span>}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-slate-600 text-xs font-semibold">
                      {r.revenue > 0 ? formatPct(r.revenue, totalRevenue, 1) : '—'}
                    </td>
                    <td className="px-3 py-3.5 text-right text-slate-400">
                      <ChevronRight className="w-4 h-4 inline" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </div>
      )}
    </div>
  );
}
