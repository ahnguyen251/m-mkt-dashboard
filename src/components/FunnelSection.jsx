import { useState, useMemo } from 'react';
import EChartBox from './EChartBox';
import { FUNNEL_STAGES, formatNumber, formatPct } from '../utils/formatters';
import { ArrowDown, Info } from 'lucide-react';

export default function FunnelSection({ data, title = 'Biểu đồ Phễu Chuyển Đổi (Marketing Funnel)', subtitle }) {
  const [scaleMode, setScaleMode] = useState('balanced'); // 'balanced' | 'proportional'

  const activeStages = useMemo(() => {
    return FUNNEL_STAGES.map((stage, idx) => {
      const value = data[stage.key] || 0;
      const prevStage = idx > 0 ? FUNNEL_STAGES[idx - 1] : null;
      const prevValue = prevStage ? data[prevStage.key] || 0 : null;
      const topValue = data[FUNNEL_STAGES[0].key] || 0;
      return {
        ...stage,
        value,
        prevLabel: prevStage?.short,
        stepCR: prevValue !== null ? formatPct(value, prevValue) : '100%',
        topCR: formatPct(value, topValue),
        hasData: value > 0,
      };
    });
  }, [data]);

  const hasAnyData = activeStages.some((s) => s.value > 0);

  const chartOption = useMemo(() => {
    if (!hasAnyData) return null;

    const nonZeroCount = activeStages.filter((s) => s.value > 0).length;
    const visualWidths = [100, 78, 58, 38, 22];

    const seriesData = activeStages.map((s, idx) => ({
      name: s.short,
      value: scaleMode === 'balanced' ? (s.value > 0 ? visualWidths[idx] : 6) : s.value,
      rawValue: s.value,
      stepCR: s.stepCR,
      topCR: s.topCR,
      itemStyle: {
        color: s.value > 0 ? s.color : '#e2e8f0',
        borderWidth: 2,
        borderColor: '#ffffff',
      },
    }));

    return {
      tooltip: {
        trigger: 'item',
        backgroundColor: '#0f172a',
        borderColor: '#1e293b',
        textStyle: { color: '#f8fafc', fontSize: 13 },
        formatter: (params) => {
          const d = params.data;
          return `
            <div style="padding:4px 6px;">
              <div style="font-weight:700;margin-bottom:4px;">${d.name}</div>
              <div>Số lượng: <b>${formatNumber(d.rawValue)}</b></div>
              <div>Tỷ lệ so với bước trước: <b>${d.stepCR}</b></div>
              <div>Tỷ lệ so với đầu phễu: <b>${d.topCR}</b></div>
            </div>
          `;
        },
      },
      series: [
        {
          name: 'Phễu MKT',
          type: 'funnel',
          left: '6%',
          top: 16,
          bottom: 16,
          width: '62%',
          min: 0,
          max: scaleMode === 'balanced' ? 100 : Math.max(...activeStages.map((s) => s.value), 1),
          minSize: scaleMode === 'balanced' ? '14%' : '4%',
          maxSize: '100%',
          sort: 'none',
          gap: 4,
          label: {
            show: true,
            position: 'right',
            formatter: (params) => {
              const d = params.data;
              return `{name|${d.name}}\n{val|${formatNumber(d.rawValue)}}  {pct|(${d.topCR})}`;
            },
            rich: {
              name: {
                fontSize: 12,
                fontWeight: 600,
                color: '#334155',
                lineHeight: 18,
              },
              val: {
                fontSize: 13,
                fontWeight: 700,
                color: '#0f172a',
              },
              pct: {
                fontSize: 12,
                color: '#64748b',
              },
            },
          },
          labelLine: {
            length: 18,
            lineStyle: { width: 1, type: 'solid', color: '#cbd5e1' },
          },
          emphasis: {
            label: { fontSize: 14 },
          },
          data: seriesData,
        },
      ],
      _nonZeroCount: nonZeroCount,
    };
  }, [activeStages, scaleMode, hasAnyData]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        <div className="inline-flex rounded-lg bg-slate-100 p-0.5 self-start shrink-0">
          <button
            type="button"
            onClick={() => setScaleMode('balanced')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap transition ${
              scaleMode === 'balanced'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Cân đối hiển thị
          </button>
          <button
            type="button"
            onClick={() => setScaleMode('proportional')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap transition ${
              scaleMode === 'proportional'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tỷ lệ thực tế
          </button>
        </div>
      </div>

      {!hasAnyData ? (
        <div className="h-72 flex flex-col items-center justify-center text-slate-400 bg-slate-50/60 rounded-xl border border-dashed border-slate-200">
          <Info className="w-8 h-8 mb-2 text-slate-300" />
          <p className="text-sm font-medium text-slate-500">Chưa có dữ liệu phễu trong giai đoạn đã chọn</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7">
            <EChartBox option={chartOption} className="w-full h-80" />
          </div>
          <div className="lg:col-span-5 space-y-2.5">
            {activeStages.map((stage, idx) => (
              <div key={stage.key}>
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-slate-200 transition">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: stage.value > 0 ? stage.color : '#cbd5e1' }}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-800 truncate">{stage.label}</div>
                      <div className="text-[11px] text-slate-500">
                        {idx === 0 ? 'Đầu phễu (100%)' : `${stage.topCR} so với đầu phễu`}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-3">
                    <div className="text-sm font-bold text-slate-900 tabular-nums">
                      {formatNumber(stage.value)}
                    </div>
                    {idx > 0 && (
                      <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                        <ArrowDown className="w-3 h-3" />
                        CR: {stage.stepCR}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
