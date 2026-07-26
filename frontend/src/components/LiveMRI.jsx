import { useEffect, useState, useRef } from 'react'
import { api } from '../hooks/useApi'
import {
  ArrowPathIcon,
  SignalIcon,
  NewspaperIcon,
  ChartBarSquareIcon,
} from '@heroicons/react/24/outline'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceLine, ResponsiveContainer, BarChart, Bar, Cell,
} from 'recharts'

const MRI_GRADES = [
  { grade: '위험', range: '≥ 0.55', color: '#DC2626', min: 0.55, max: 1.01 },
  { grade: '경계', range: '0.43 – 0.55', color: '#EA580C', min: 0.43, max: 0.55 },
  { grade: '주의', range: '0.33 – 0.43', color: '#D97706', min: 0.33, max: 0.43 },
  { grade: '정상', range: '< 0.33', color: '#059669', min: 0.0, max: 0.33 },
]

const DIMS = [
  { key: 'G', name: '지정학', en: 'Geopolitics', w: 0.132 },
  { key: 'D', name: '운항방해', en: 'Disruption', w: 0.132 },
  { key: 'F', name: '운임변동', en: 'Freight', w: 0.183 },
  { key: 'V', name: '물동량', en: 'Volume', w: 0.437 },
  { key: 'P', name: '항만통상', en: 'Port', w: 0.115 },
]

function stripGrade(g) {
  if (!g) return '—'
  return String(g).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim()
}

function getMRIColor(mri) {
  if (mri >= 0.55) return '#DC2626'
  if (mri >= 0.43) return '#EA580C'
  if (mri >= 0.33) return '#D97706'
  return '#059669'
}

const MOCK_DATA = {
  mri: 0.273,
  grade: '정상',
  top_category: '지정학',
  current_issue: '홍해·수에즈 관련 지정학 리스크 모니터링 중',
  top_keywords: ['war', 'houthi', 'iran', 'red sea'],
  sub_indices: { G: 0.92, D: 0.98, F: 0.10, V: 0.12, P: 0.87 },
  recent_news: [
    { title: 'Saudi Arabia-Bound Supertanker U-Turns Before Houthi Chokepoint', source: 'gCaptain', category: '지정학' },
    { title: 'Iraq To Sign Agreement With Syria On Building Of Oil Pipelines', source: 'gCaptain', category: '지정학' },
    { title: 'Houthis Fire On Saudi Red Sea Oil Sites', source: 'gCaptain', category: '운항방해' },
  ],
  news_count: 52,
  data_source: 'mock',
}

function normalizeMriPayload(raw) {
  if (!raw) return MOCK_DATA
  const mri = Number(raw.mri)
  if (!Number.isFinite(mri) || mri <= 0) {
    return {
      ...MOCK_DATA,
      ...raw,
      mri: MOCK_DATA.mri,
      grade: MOCK_DATA.grade,
      sub_indices: raw.sub_indices && Object.values(raw.sub_indices).some((v) => Number(v) > 0)
        ? raw.sub_indices
        : MOCK_DATA.sub_indices,
      data_source: `${raw.data_source || 'api'}+fallback`,
      _fallback: true,
    }
  }
  return raw
}

function RiskScale({ value }) {
  const pct = Math.min(100, Math.max(0, value * 100))
  return (
    <div className="w-full">
      <div className="relative h-2 bg-[#EEF2F6] border border-[#E5E7EB]">
        <div
          className="absolute inset-y-0 left-0"
          style={{
            width: '100%',
            background:
              'linear-gradient(90deg, #059669 0%, #059669 33%, #D97706 33%, #D97706 43%, #EA580C 43%, #EA580C 55%, #DC2626 55%, #DC2626 100%)',
            opacity: 0.22,
          }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-0.5 h-4 bg-[#111827]"
          style={{ left: `calc(${pct}% - 1px)` }}
        />
      </div>
      <div className="flex justify-between mt-1.5 text-[10px] text-[#9CA3AF] tabular-nums">
        <span>0</span>
        <span>0.33</span>
        <span>0.43</span>
        <span>0.55</span>
        <span>1.0</span>
      </div>
    </div>
  )
}

function MRITrendChart({ trendData }) {
  if (!trendData) return null
  const { history, forecast, prob_up, prob_stay, prob_down, n_historical, current_mri, current_grade } = trendData
  const recentHistory = history.slice(-14)
  const lastHistDate = recentHistory[recentHistory.length - 1]?.date
  const chartData = [
    ...recentHistory.map((d) => ({ date: d.date, actual: d.mri })),
    ...forecast.map((d) => ({ date: d.date, forecast: d.mri })),
  ]
  const upPct = Math.round(prob_up * 100)
  const stayPct = Math.round(prob_stay * 100)
  const downPct = Math.round(prob_down * 100)

  return (
    <div className="border border-[#E5E7EB] bg-white mt-4">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#E5E7EB] bg-[#F8FAFC]">
        <div className="flex items-center gap-2">
          <ChartBarSquareIcon className="h-4 w-4 text-[#6B7280]" />
          <h3 className="text-sm font-semibold text-[#111827]">MRI Trend & Outlook</h3>
        </div>
        <p className="text-[11px] text-[#6B7280] tabular-nums">
          현재 {(current_mri ?? 0).toFixed(3)} · {stripGrade(current_grade)} · n={n_historical}
        </p>
      </div>
      <div className="grid lg:grid-cols-[1fr_200px] gap-0">
        <div className="p-4 border-b lg:border-b-0 lg:border-r border-[#E5E7EB]" style={{ height: 220 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F6" />
              <XAxis dataKey="date" tick={{ fill: '#9CA3AF', fontSize: 10 }}
                tickFormatter={(v) => v.slice(2)} interval="preserveStartEnd" />
              <YAxis domain={[0, 0.8]} tick={{ fill: '#9CA3AF', fontSize: 10 }}
                tickFormatter={(v) => v.toFixed(1)} />
              <Tooltip
                contentStyle={{ background: '#fff', border: '1px solid #E5E7EB', borderRadius: 0, fontSize: 12 }}
                formatter={(val, name) => [val?.toFixed(3), name === 'actual' ? '실측' : '예측']}
              />
              {[0.33, 0.43, 0.55].map((v) => (
                <ReferenceLine key={v} y={v} stroke="#E5E7EB" strokeDasharray="4 4" />
              ))}
              {lastHistDate && (
                <ReferenceLine x={lastHistDate} stroke="#D1D5DB" strokeDasharray="3 3" />
              )}
              <Line dataKey="actual" stroke="#0F766E" strokeWidth={2} dot={false} connectNulls />
              <Line dataKey="forecast" stroke="#DC2626" strokeWidth={2}
                strokeDasharray="5 3" dot={{ r: 2.5, fill: '#DC2626' }} connectNulls />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="p-4 flex flex-col justify-center gap-3">
          <p className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider">3M Probability</p>
          {[
            { label: '상승', pct: upPct, color: '#DC2626' },
            { label: '유지', pct: stayPct, color: '#6B7280' },
            { label: '하락', pct: downPct, color: '#2563EB' },
          ].map((row) => (
            <div key={row.label}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-[#374151]">{row.label}</span>
                <span className="font-semibold tabular-nums text-[#111827]">{row.pct}%</span>
              </div>
              <div className="h-1.5 bg-[#EEF2F6]">
                <div className="h-full" style={{ width: `${row.pct}%`, background: row.color }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function LiveMRI() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [trendData, setTrendData] = useState(null)
  const sectionRef = useRef(null)

  const fetchMRI = async (force = false) => {
    setLoading(true)
    try {
      const res = await api.get(`/mri${force ? '?refresh=true' : ''}`, { timeout: 90000 })
      setData(normalizeMriPayload(res.data))
      setError(false)
    } catch {
      setData(MOCK_DATA)
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  const fetchTrend = async () => {
    try {
      const res = await api.get('/mri/trend', { timeout: 120000 })
      const td = res.data
      if (td && Number(td.current_mri) <= 0 && data?.mri > 0) {
        setTrendData({ ...td, current_mri: data.mri, current_grade: data.grade })
      } else {
        setTrendData(td)
      }
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    fetchMRI()
    fetchTrend()
    const id = setInterval(() => { fetchMRI(); fetchTrend() }, 3600000)
    return () => clearInterval(id)
  }, [])

  const mri = data?.mri ?? 0
  const mriColor = getMRIColor(mri)
  const grade = stripGrade(data?.grade)
  const barData = DIMS.map((d) => ({
    ...d,
    value: Math.round(Math.min((data?.sub_indices?.[d.key] ?? 0) * 100, 100)),
  }))

  return (
    <section id="live" ref={sectionRef} className="bg-[#F3F4F6] py-24 md:py-28">
      <div className="wm-container">
        <div className="mb-8 max-w-2xl">
          <p className="wm-eyebrow mb-4">Risk Intelligence</p>
          <h2 className="font-display text-3xl md:text-[2.75rem] font-bold text-[var(--wm-ink)] mb-3 leading-[1.15]">
            실시간 해운 리스크 현황
          </h2>
          <p className="text-[var(--wm-muted)] text-lg leading-relaxed">
            MRI 스코어카드로 등급·차원·뉴스 신호를 한 화면에서 읽습니다.
          </p>
        </div>

        {/* Terminal chrome */}
        <div className="border border-[#D1D5DB] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-[#E5E7EB] bg-[#F8FAFC]">
            <div className="flex items-center gap-3 min-w-0">
              <SignalIcon className="h-4 w-4 text-[#0F766E] shrink-0" />
              <span className="text-sm font-semibold text-[#111827]">LIO · MRI Scorecard</span>
              <span className="hidden sm:inline text-[#D1D5DB]">|</span>
              <span className="text-[11px] text-[#6B7280] truncate">
                {loading ? 'Loading…' : error ? 'Demo mode' : `Live · news ${data?.news_count ?? 0}`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fetchMRI(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#374151] border border-[#D1D5DB] bg-white hover:bg-[#F9FAFB]"
              >
                캐시 조회
              </button>
              <button
                type="button"
                onClick={() => fetchMRI(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-white bg-[#0F766E] hover:bg-[#0D9488]"
              >
                <ArrowPathIcon className="h-3.5 w-3.5" />
                실시간 수집
              </button>
            </div>
          </div>

          {/* KPI strip */}
          <div className="grid grid-cols-2 md:grid-cols-5 border-b border-[#E5E7EB]">
            {[
              { label: 'MRI', value: loading ? '—' : mri.toFixed(3), sub: 'Index' },
              { label: 'Score', value: loading ? '—' : Math.round(mri * 100), sub: '×100' },
              { label: 'Grade', value: loading ? '—' : grade, sub: 'Status', color: mriColor },
              { label: 'Category', value: loading ? '—' : (data?.top_category ?? '—'), sub: 'Top signal' },
              { label: 'Updated', value: data?.cached_at ? String(data.cached_at).slice(0, 16) : '—', sub: 'KST' },
            ].map((k, i) => (
              <div
                key={k.label}
                className={`px-4 py-3 ${i < 4 ? 'border-r border-[#E5E7EB]' : ''} ${i >= 2 ? 'border-t md:border-t-0 border-[#E5E7EB]' : ''}`}
              >
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF]">{k.label}</div>
                <div
                  className="font-display text-xl font-bold tabular-nums mt-0.5 truncate"
                  style={{ color: k.color || '#111827' }}
                >
                  {k.value}
                </div>
                <div className="text-[11px] text-[#9CA3AF]">{k.sub}</div>
              </div>
            ))}
          </div>

          {/* Main scorecards */}
          <div className="grid lg:grid-cols-[240px_1fr_220px]">
            {/* Summary */}
            <div className="p-5 border-b lg:border-b-0 lg:border-r border-[#E5E7EB]">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF] mb-4">Summary</p>
              {loading ? (
                <div className="h-28 bg-[#F3F4F6] animate-pulse" />
              ) : (
                <>
                  <div className="flex items-end gap-2 mb-1">
                    <span className="font-display text-5xl font-bold tabular-nums leading-none text-[#111827]">
                      {Math.round(mri * 100)}
                    </span>
                    <span className="text-sm text-[#6B7280] pb-1">/ 100</span>
                  </div>
                  <p className="text-sm font-semibold mb-4" style={{ color: mriColor }}>{grade}</p>
                  <RiskScale value={mri} />
                  <p className="text-[11px] text-[#6B7280] mt-4 leading-relaxed">
                    {data?.current_issue ?? '이슈 정보 없음'}
                  </p>
                  {data?._fallback && (
                    <p className="text-[10px] text-[#9CA3AF] mt-2">* 직전 유효값/폴백 표시</p>
                  )}
                </>
              )}
            </div>

            {/* Dimension bars */}
            <div className="p-5 border-b lg:border-b-0 lg:border-r border-[#E5E7EB]">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF] mb-3">
                By Sub-index
              </p>
              <div style={{ height: 200 }}>
                {loading ? (
                  <div className="h-full bg-[#F3F4F6] animate-pulse" />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={barData} layout="vertical" margin={{ top: 0, right: 24, left: 8, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#EEF2F6" />
                      <XAxis type="number" domain={[0, 100]} tick={{ fill: '#9CA3AF', fontSize: 10 }} />
                      <YAxis
                        type="category"
                        dataKey="key"
                        width={28}
                        tick={{ fill: '#374151', fontSize: 12, fontWeight: 600 }}
                      />
                      <Tooltip
                        cursor={{ fill: '#F8FAFC' }}
                        contentStyle={{ border: '1px solid #E5E7EB', borderRadius: 0, fontSize: 12 }}
                        formatter={(val, _n, props) => [`${val}`, props.payload.name]}
                      />
                      <Bar dataKey="value" barSize={14} radius={0}>
                        {barData.map((entry) => (
                          <Cell
                            key={entry.key}
                            fill={entry.value >= 55 ? '#DC2626' : entry.value >= 33 ? '#D97706' : '#0F766E'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
              <div className="mt-2 grid grid-cols-5 gap-1">
                {DIMS.map((d) => (
                  <div key={d.key} className="text-center">
                    <div className="text-[10px] text-[#9CA3AF]">×{d.w}</div>
                    <div className="text-[11px] text-[#6B7280] truncate">{d.name}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Grade legend */}
            <div className="p-5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF] mb-3">
                Grade Threshold
              </p>
              <div className="space-y-1">
                {MRI_GRADES.map(({ grade: g, range, color, min, max }) => {
                  const active = mri >= min && mri < max
                  return (
                    <div
                      key={g}
                      className={`flex items-center justify-between px-2.5 py-2 border ${
                        active ? 'border-[#111827] bg-[#F8FAFC]' : 'border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2" style={{ background: color }} />
                        <div>
                          <div className="text-sm font-medium text-[#111827]">{g}</div>
                          <div className="text-[10px] text-[#9CA3AF] tabular-nums">{range}</div>
                        </div>
                      </div>
                      {active && (
                        <span className="text-[10px] font-bold uppercase tracking-wide text-[#111827]">Now</span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* News grid */}
          <div className="border-t border-[#E5E7EB]">
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-[#E5E7EB] bg-[#F8FAFC]">
              <NewspaperIcon className="h-4 w-4 text-[#6B7280]" />
              <h3 className="text-sm font-semibold text-[#111827]">News Feed</h3>
              {(data?.top_keywords?.length ?? 0) > 0 && (
                <span className="ml-auto text-[11px] text-[#6B7280] truncate max-w-[50%]">
                  {data.top_keywords.slice(0, 5).join(' · ')}
                </span>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E5E7EB] text-[11px] uppercase tracking-wider text-[#9CA3AF]">
                    <th className="px-4 py-2 font-semibold w-[110px]">Source</th>
                    <th className="px-4 py-2 font-semibold">Headline</th>
                    <th className="px-4 py-2 font-semibold w-[100px]">Category</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-8 text-center text-[#9CA3AF]">Loading…</td>
                    </tr>
                  ) : (data?.recent_news?.length ?? 0) === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-8 text-center text-[#9CA3AF]">수집된 뉴스 없음</td>
                    </tr>
                  ) : (
                    data.recent_news.map((n, i) => (
                      <tr key={i} className="border-b border-[#F3F4F6] hover:bg-[#F8FAFC]">
                        <td className="px-4 py-2.5 text-[12px] font-medium text-[#0F766E] whitespace-nowrap">
                          {n.source || '—'}
                        </td>
                        <td className="px-4 py-2.5 text-[#111827] leading-snug">{n.title}</td>
                        <td className="px-4 py-2.5 text-[12px] text-[#6B7280] whitespace-nowrap">
                          {n.category || data?.top_category || '—'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <MRITrendChart trendData={trendData} />
      </div>
    </section>
  )
}
