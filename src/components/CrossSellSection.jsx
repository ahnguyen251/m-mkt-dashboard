import { useMemo } from 'react';
import EChartBox from './EChartBox';
import { formatNumber, formatPct } from '../utils/formatters';
import { GitMerge, Users } from 'lucide-react';

export default function CrossSellSection({ crossSell, selectedProduct }) {
  if (!crossSell) return null;

  const { products, matrix, returningGroups } = crossSell;
  const totalReturning = returningGroups.reduce((s, g) => s + g.count, 0);

  const donutOption = useMemo(() => {
    return {
      tooltip: {
        trigger: 'item',
        backgroundColor: '#0f172a',
        textStyle: { color: '#f8fafc', fontSize: 12 },
        formatter: (p) => `<b>${p.name}</b><br/>Số KH: ${formatNumber(p.value)} (${p.percent}%)`,
      },
      legend: {
        bottom: 0,
        textStyle: { fontSize: 12, color: '#475569' },
      },
      series: [
        {
          name: 'Nhóm KH quay lại',
          type: 'pie',
          radius: ['50%', '75%'],
          center: ['50%', '43%'],
          itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
          label: {
            show: true,
            formatter: '{d}%',
            fontSize: 12,
            fontWeight: 700,
          },
          data: [
            {
              name: returningGroups[0]?.label || '1 sản phẩm',
              value: returningGroups[0]?.count || 0,
              itemStyle: { color: '#3b82f6' },
            },
            {
              name: returningGroups[1]?.label || 'Từ 2 sản phẩm trở lên',
              value: returningGroups[1]?.count || 0,
              itemStyle: { color: '#10b981' },
            },
          ],
        },
      ],
    };
  }, [returningGroups]);

  const rowOrder = ['MCRM', 'MLAND', 'MMAP'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: Cross-sell Matrix */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
              <GitMerge className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Ma trận khách hàng mua chéo sản phẩm</h3>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            Đường chéo thể hiện KH quay lại cùng sản phẩm; các ô ngoài đường chéo là KH mua chéo giữa 2 sản phẩm
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse rounded-xl overflow-hidden border border-slate-200">
              <thead>
                <tr className="bg-slate-50 text-xs font-bold text-slate-600 uppercase">
                  <th className="px-4 py-3 text-left border-b border-r border-slate-200">Sản phẩm</th>
                  {products.map((col) => (
                    <th key={col} className="px-4 py-3 text-center border-b border-slate-200">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rowOrder.map((rowProd) => {
                  const isHighlighted = selectedProduct === rowProd;
                  return (
                    <tr
                      key={rowProd}
                      className={`border-b last:border-b-0 border-slate-100 ${
                        isHighlighted ? 'bg-blue-50/40' : ''
                      }`}
                    >
                      <td className="px-4 py-3.5 font-bold text-slate-800 border-r border-slate-200 bg-slate-50/60">
                        {rowProd}
                      </td>
                      {products.map((colProd) => {
                        const val = matrix[rowProd]?.[colProd] ?? 0;
                        const isDiag = rowProd === colProd;
                        return (
                          <td key={colProd} className="px-4 py-3.5 text-center tabular-nums">
                            <span
                              className={`inline-flex items-center justify-center min-w-[3.25rem] px-2.5 py-1 rounded-lg text-sm font-bold ${
                                isDiag
                                  ? 'bg-blue-50 text-blue-700 border border-blue-200/70'
                                  : val > 0
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
                                    : 'text-slate-300 font-normal'
                              }`}
                            >
                              {formatNumber(val)}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-4 bg-slate-50 border border-slate-200/70 rounded-xl px-4 py-2.5 text-xs text-slate-600">
          <b className="text-slate-800">Nhận xét:</b> Tỷ lệ mua chéo còn rất thấp (chỉ có <b>7</b> KH giữa MLAND–MMAP và <b>2</b> KH giữa MCRM–MMAP), cho thấy dư địa lớn để đẩy mạnh bán chéo (cross-sell) trong hệ sinh thái.
        </div>
      </div>

      {/* Right: Returning Customers Group */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <Users className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Phân nhóm khách hàng quay lại</h3>
          </div>
          <p className="text-xs text-slate-500 mb-2">
            Tổng số KH quay lại: <b className="text-slate-800">{formatNumber(totalReturning)}</b> khách hàng
          </p>

          <EChartBox option={donutOption} className="w-full h-56" />
        </div>

        <div className="grid grid-cols-2 gap-3 mt-2">
          {returningGroups.map((g, idx) => (
            <div
              key={g.label}
              className={`rounded-xl p-3 border ${
                idx === 0
                  ? 'bg-blue-50/50 border-blue-100'
                  : 'bg-emerald-50/50 border-emerald-100'
              }`}
            >
              <div className="text-[11px] font-semibold text-slate-500">{g.label}</div>
              <div className="text-xl font-extrabold text-slate-900 tabular-nums mt-0.5">
                {formatNumber(g.count)}
              </div>
              <div className="text-[11px] font-bold text-slate-600">
                {formatPct(g.count, totalReturning, 2)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
