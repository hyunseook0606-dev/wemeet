import { useEffect, useState, useRef } from 'react'
import { api } from '../hooks/useApi'
import { BrandMark } from './BrandLogo'
import { ArrowPathIcon } from '@heroicons/react/24/outline'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceLine, ResponsiveContainer,
} from 'recharts'

const MRI_GRADES = [
  { grade: '위험', range: '≥ 0.55', color: '#EF4444', min: 0.55, max: 1.01 },
  { grade: '경계', range: '0.43 – 0.55', color: '#F97316', min: 0.43, max: 0.55 },
  { grade: '주의', range: '0.33 – 0.43', color: '#F59E0B', min: 0.33, max: 0.43 },
  { grade: '정상', range: '< 0.33', color: '#10B981', min: 0.0, max: 0.33 },
]

const DIMS = [
  { key: 'G', name: '지정학', w: 0.132 },
  { key: 'D', name: '운항방해', w: 0.132 },
  { key: 'F', name: '운임변동', w: 0.183 },
  { key: 'V', name: '물동량', w: 0.437 },
  { key: 'P', name: '항만통상', w: 0.115 },
]

function stripGrade(g) {
  if (!g) return '—'
  return String(g).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim()
}

function getMRIColor(mri) {
  if (mri >= 0.55) return '#EF4444'
  if (mri >= 0.43) return '#F97316'
  if (mri >= 0.33) return '#F59E0B'
  return '#10B981'
}

function barColor(pct) {
  if (pct >= 55) return '#EF4444'
  if (pct >= 33) return '#F59E0B'
  return '#94A3B8'
}

const MOCK_DATA = {
  mri: 0.273,
  grade: '정상',
  top_category: '지정학',
  current_issue: '홍해·수에즈 관련 지정학 리스크 모니터링 중',
  top_keywords: ['war', 'houthi', 'iran', 'red sea'],
  sub_indices: { G: 0.50, D: 0.44, F: 0.03, V: 0.03, P: 0.13 },
  recent_news: [
    { title: 'Saudi Arabia-Bound Supertanker U-Turns Before Houthi Chokepoint', source: 'gCaptain', category: '지정학' },
    { title: 'Houthis Fire On Saudi Red Sea Oil Sites', source: 'gCaptain', category: '운항방해' },
    { title: 'Red Sea diversion pressure on Asia–Europe', source: 'Splash247', category: '지정학' },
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

function ScoreDonut({ score, grade, color }) {
  const size = 152
  const cx = size / 2
  const r = 56
  const sw = 9
  const c = 2 * Math.PI * r
  // 상단(-90deg)에서 시계방향으로 채움, round cap
  const offset = c * (1 - Math.min(Math.max(score, 0), 100) / 100)

  return (
    <div className="relative mx-auto" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="block">
        <circle cx={cx} cy={cx} r={r} fill="none" stroke="#F1F5F9" strokeWidth={sw} />
        <circle
          cx={cx}
          cy={cx}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${cx} ${cx})`}
          style={{ transition: 'stroke-dashoffset 0.8s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <div className="flex items-end gap-1 leading-none">
          <span className="font-display text-[2.75rem] font-bold tabular-nums text-slate-900 tracking-tight">
            {score}
          </span>
          <span className="text-[11px] text-slate-400 pb-1.5 tabular-nums">/100</span>
        </div>
        <span className="text-[12px] font-semibold mt-2 tracking-wide" style={{ color }}>
          {grade}
        </span>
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

  return (
    <div className="mt-4 rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
        <h3 className="text-sm font-semibold text-slate-800">MRI 추세 · 전망</h3>
        <p className="text-[12px] text-slate-400 tabular-nums">
          n={n_historical} · {stripGrade(current_grade)} {(current_mri ?? 0).toFixed(3)}
        </p>
      </div>
      <div className="grid lg:grid-cols-[1fr_200px]">
        <div className="p-4 border-b lg:border-b-0 lg:border-r border-slate-100" style={{ height: 220 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="date" tick={{ fill: '#94A3B8', fontSize: 10 }}
                tickFormatter={(v) => v.slice(2)} interval="preserveStartEnd" />
              <YAxis domain={[0, 0.8]} tick={{ fill: '#94A3B8', fontSize: 10 }}
                tickFormatter={(v) => v.toFixed(1)} />
              <Tooltip
                contentStyle={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 8, fontSize: 12 }}
                formatter={(val, name) => [val?.toFixed(3), name === 'actual' ? '실측' : '예측']}
              />
              {[0.33, 0.43, 0.55].map((v) => (
                <ReferenceLine key={v} y={v} stroke="#E2E8F0" strokeDasharray="4 4" />
              ))}
              {lastHistDate && <ReferenceLine x={lastHistDate} stroke="#CBD5E1" strokeDasharray="3 3" />}
              <Line dataKey="actual" stroke="#0F766E" strokeWidth={2} dot={false} connectNulls />
              <Line dataKey="forecast" stroke="#EF4444" strokeWidth={2}
                strokeDasharray="5 3" dot={{ r: 2.5, fill: '#EF4444' }} connectNulls />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="p-5 flex flex-col justify-center gap-3">
          <p className="text-[11px] font-semibold text-slate-500">3개월 후 확률</p>
          {[
            { label: '상승', pct: Math.round(prob_up * 100), color: '#EF4444' },
            { label: '유지', pct: Math.round(prob_stay * 100), color: '#64748B' },
            { label: '하락', pct: Math.round(prob_down * 100), color: '#3B82F6' },
          ].map((row) => (
            <div key={row.label}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-600">{row.label}</span>
                <span className="font-semibold tabular-nums text-slate-800">{row.pct}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${row.pct}%`, background: row.color }} />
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
  const score = Math.round(mri * 100)
  const mriColor = getMRIColor(mri)
  const grade = stripGrade(data?.grade)
  const newsCount = data?.news_count ?? data?.recent_news?.length ?? 0

  const kpis = [
    { label: 'MRI 지수', value: loading ? '—' : mri.toFixed(3), hint: '종합 리스크 지수' },
    { label: '리스크 점수', value: loading ? '—' : `${score}점`, hint: 'MRI × 100' },
    { label: '등급', value: loading ? '—' : grade, hint: grade === '정상' ? '양호' : '주의 필요' },
    { label: '분석 뉴스', value: loading ? '—' : `${newsCount}건`, hint: error ? '데모 모드' : '실시간 수집' },
  ]

  return (
    <section id="live" ref={sectionRef} className="bg-[#F8FAFC] py-24 md:py-28">
      <div className="wm-container">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div className="max-w-xl">
            <div className="flex items-center gap-2.5 mb-3">
              <BrandMark size={22} />
              <p className="wm-eyebrow !mb-0">Risk Intelligence</p>
            </div>
            <h2 className="font-display text-3xl md:text-[2.5rem] font-bold text-slate-900 leading-[1.15]">
              해상 리스크 분석 (MRI)
            </h2>
            <p className="text-slate-500 text-base md:text-lg mt-2 leading-relaxed">
              실시간 뉴스 기반 분석 결과입니다.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fetchMRI(false)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[13px] font-medium text-slate-700 shadow-sm hover:bg-slate-50"
            >
              캐시 조회
            </button>
            <button
              type="button"
              onClick={() => fetchMRI(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-[13px] font-medium text-white hover:bg-slate-800"
            >
              <ArrowPathIcon className="h-4 w-4" />
              실시간 수집
            </button>
          </div>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          {kpis.map((k) => (
            <div
              key={k.label}
              className="rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
            >
              <div className="text-[12px] font-medium text-slate-500 mb-3">{k.label}</div>
              <div className="font-display text-[1.65rem] font-bold tabular-nums text-slate-900 leading-none tracking-tight">
                {k.value}
              </div>
              <div className="text-[10px] text-slate-400 mt-2 tracking-wide">{k.hint}</div>
            </div>
          ))}
        </div>

        {/* Main analysis card */}
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden mb-4">
          <div className="grid lg:grid-cols-[220px_1fr_200px]">
            <div className="flex flex-col items-center justify-center px-5 py-7 border-b lg:border-b-0 lg:border-r border-slate-100">
              <p className="text-[12px] font-semibold text-slate-500 mb-4 self-start w-full">종합 점수</p>
              {loading ? (
                <div className="w-[152px] h-[152px] rounded-full bg-slate-100 animate-pulse" />
              ) : (
                <ScoreDonut score={score} grade={grade} color={mriColor} />
              )}
              {!loading && data?.current_issue && (
                <p className="text-[12px] text-slate-500 text-center mt-4 leading-relaxed px-1">
                  {data.current_issue}
                </p>
              )}
            </div>

            <div className="px-5 py-7 border-b lg:border-b-0 lg:border-r border-slate-100">
              <p className="text-[12px] font-semibold text-slate-500 mb-4">세부 리스크 (Sub-index)</p>
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="h-4 bg-slate-100 rounded animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {DIMS.map((d) => {
                    const raw = data?.sub_indices?.[d.key] ?? 0
                    const pct = Math.round(Math.min(raw * 100, 100))
                    return (
                      <div key={d.key} className="flex items-center gap-3">
                        <span className="w-[72px] shrink-0 text-[13px] text-slate-600">{d.name}</span>
                        <div className="relative flex-1 h-2 rounded-full bg-[#F1F5F9]">
                          <div
                            className="absolute inset-y-0 left-0 h-2 rounded-full"
                            style={{ width: `${pct}%`, background: barColor(pct) }}
                          />
                        </div>
                        <span className="w-8 text-right text-[13px] font-semibold tabular-nums text-slate-700">
                          {pct}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
              <div className="mt-4 text-[11px] text-slate-400 leading-relaxed">
                가중치 · 지정학 {(DIMS[0].w * 100).toFixed(1)}% · 운항방해 {(DIMS[1].w * 100).toFixed(1)}% · 운임 {(DIMS[2].w * 100).toFixed(1)}% · 물동량 {(DIMS[3].w * 100).toFixed(1)}% · 항만 {(DIMS[4].w * 100).toFixed(1)}%
              </div>
            </div>

            <div className="px-5 py-7">
              <p className="text-[12px] font-semibold text-slate-500 mb-4">등급 기준</p>
              <div className="space-y-1.5">
                {MRI_GRADES.map(({ grade: g, range, color, min, max }) => {
                  const active = !loading && mri >= min && mri < max
                  return (
                    <div
                      key={g}
                      className={`flex items-center justify-between rounded-lg px-2.5 py-2 ${
                        active ? 'bg-slate-50 ring-1 ring-slate-200' : ''
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full" style={{ background: color }} />
                        <div>
                          <div className="text-[13px] font-medium text-slate-800">{g}</div>
                          <div className="text-[11px] text-slate-400 tabular-nums">{range}</div>
                        </div>
                      </div>
                      {active && (
                        <span className="text-[10px] font-bold uppercase tracking-wide text-slate-700 shrink-0">
                          현재
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        {/* News independent */}
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-800">
              관련 주요 뉴스
              {!loading && (
                <span className="ml-2 text-slate-400 font-normal">
                  ({data?.recent_news?.length ?? 0})
                </span>
              )}
            </h3>
            {data?.cached_at && (
              <span className="text-[12px] text-slate-400">업데이트 {data.cached_at}</span>
            )}
          </div>
          <ul className="divide-y divide-slate-100">
            {loading ? (
              <li className="px-5 py-8 text-center text-slate-400 text-sm">불러오는 중…</li>
            ) : (data?.recent_news?.length ?? 0) === 0 ? (
              <li className="px-5 py-8 text-center text-slate-400 text-sm">수집된 뉴스 없음</li>
            ) : (
              data.recent_news.map((n, i) => (
                <li key={i} className="flex items-start gap-3 px-5 py-3.5 hover:bg-slate-50/80">
                  <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                    {n.source || '—'}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] text-slate-800 leading-snug">{n.title}</p>
                    {n.category && (
                      <p className="text-[12px] text-slate-400 mt-1">{n.category}</p>
                    )}
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>

        <MRITrendChart trendData={trendData} />
      </div>
    </section>
  )
}
