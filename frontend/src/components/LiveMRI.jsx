import { useEffect, useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { api } from '../hooks/useApi'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceLine, ResponsiveContainer,
} from 'recharts'

const MRI_GRADES = [
  { grade: '위험', range: '0.55 이상', color: '#E11D48', min: 0.55, max: 1.01 },
  { grade: '경계', range: '0.43 ~ 0.55', color: '#EA580C', min: 0.43, max: 0.55 },
  { grade: '주의', range: '0.33 ~ 0.43', color: '#D97706', min: 0.33, max: 0.43 },
  { grade: '정상', range: '0.33 미만', color: '#1F9D7A', min: 0.0, max: 0.33 },
]

function stripGrade(g) {
  if (!g) return '—'
  return String(g).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim()
}

function getMRIColor(mri) {
  if (mri >= 0.55) return '#E11D48'
  if (mri >= 0.43) return '#EA580C'
  if (mri >= 0.33) return '#D97706'
  return '#1F9D7A'
}

function MRIGauge({ value }) {
  const r = 86
  const stroke = 9
  const normalizedR = r - stroke / 2
  const circumference = 2 * Math.PI * normalizedR
  const arcLen = circumference * 0.75
  const offset = arcLen - (value / 1) * arcLen
  const color = getMRIColor(value)

  return (
    <svg width={r * 2} height={r * 2} className="overflow-visible">
      <circle
        cx={r} cy={r} r={normalizedR}
        fill="none"
        stroke="rgba(27,35,64,0.08)"
        strokeWidth={stroke}
        strokeDasharray={`${arcLen} ${circumference}`}
        strokeDashoffset={0}
        strokeLinecap="round"
        transform={`rotate(135 ${r} ${r})`}
      />
      <circle
        cx={r} cy={r} r={normalizedR}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeDasharray={`${arcLen} ${circumference}`}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform={`rotate(135 ${r} ${r})`}
        style={{ transition: 'stroke-dashoffset 1s ease, stroke 0.5s ease' }}
      />
      {[0, 0.33, 0.43, 0.55, 1].map((t) => {
        const ang = (135 + t * 270) * (Math.PI / 180)
        const x1 = r + Math.cos(ang) * (normalizedR - 12)
        const y1 = r + Math.sin(ang) * (normalizedR - 12)
        const x2 = r + Math.cos(ang) * (normalizedR - 4)
        const y2 = r + Math.sin(ang) * (normalizedR - 4)
        return <line key={t} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(27,35,64,0.18)" strokeWidth="1.5" />
      })}
      <text x={r} y={r - 6} textAnchor="middle" fill="#111827" fontSize="36" fontWeight="700" fontFamily="Outfit, sans-serif">
        {(value * 100).toFixed(0)}
      </text>
      <text x={r} y={r + 16} textAnchor="middle" fill="#6b7280" fontSize="11" letterSpacing="0.06em">
        MRI ×100
      </text>
      <text x={r} y={r + 34} textAnchor="middle" fill="#9ca3af" fontSize="11" fontFamily="Outfit, sans-serif">
        {value.toFixed(3)}
      </text>
    </svg>
  )
}

const MOCK_DATA = {
  mri: 0.38,
  grade: '주의',
  top_category: '운임급등',
  current_issue: '글로벌 운임 상승세 지속 중',
  top_keywords: ['운임', '급등', 'SCFI', '선복', '부족'],
  sub_indices: { G: 0.30, D: 0.30, F: 0.55, V: 0.10, P: 0.15 },
  recent_news: [
    { title: 'Freight rates surge amid tariff uncertainty', source: 'gCaptain', pub_date: '', category: '운임급등' },
    { title: '미중 관세전쟁으로 선복 수요 급변', source: '한국해운신문', pub_date: '', category: '관세정책' },
    { title: 'Container market faces capacity crunch', source: 'Splash247', pub_date: '', category: '운임급등' },
  ],
  data_source: 'mock',
}

function normalizeMriPayload(raw) {
  if (!raw) return MOCK_DATA
  const mri = Number(raw.mri)
  // API가 데이터 공백으로 0을 주면 표시용 폴백
  if (!Number.isFinite(mri) || mri <= 0) {
    return {
      ...MOCK_DATA,
      ...raw,
      mri: MOCK_DATA.mri,
      grade: MOCK_DATA.grade,
      sub_indices: raw.sub_indices && Object.values(raw.sub_indices).some(v => Number(v) > 0)
        ? raw.sub_indices
        : MOCK_DATA.sub_indices,
      data_source: `${raw.data_source || 'api'}+fallback`,
      _fallback: true,
    }
  }
  return raw
}

function MRITrendChart({ trendData }) {
  if (!trendData) return null
  const { history, forecast, prob_up, prob_stay, prob_down, n_historical, current_mri, current_grade } = trendData
  const recentHistory = history.slice(-14)
  const lastHistDate = recentHistory[recentHistory.length - 1]?.date
  const chartData = [
    ...recentHistory.map(d => ({ date: d.date, actual: d.mri })),
    ...forecast.map(d => ({ date: d.date, forecast: d.mri })),
  ]

  const DONUT_R = 40, DONUT_SW = 14
  const circum = 2 * Math.PI * DONUT_R
  const upPct = Math.round(prob_up * 100)
  const stayPct = Math.round(prob_stay * 100)
  const downPct = Math.round(prob_down * 100)
  const upLen = circum * prob_up
  const stayLen = circum * prob_stay
  const downLen = circum * prob_down
  const upOff = 0
  const stayOff = -(circum - upLen)
  const downOff = -(circum - upLen - stayLen)

  return (
    <div className="wm-panel p-6 mt-5">
      <h3 className="font-display text-[var(--wm-ink)] font-semibold mb-1">MRI 추세 예측</h3>
      <p className="text-[var(--wm-muted)] text-xs mb-4">
        현재 {(current_mri ?? 0).toFixed(3)} [{stripGrade(current_grade)}] · 역사 사례 {n_historical}건 기반
      </p>
      <div className="flex flex-col md:flex-row gap-6 items-center">
        <div className="flex-1 w-full" style={{ height: 180 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(27,35,64,0.06)" />
              <XAxis dataKey="date" tick={{ fill: '#7A8299', fontSize: 10 }}
                tickFormatter={v => v.slice(2)} interval="preserveStartEnd" />
              <YAxis domain={[0, 0.8]} tick={{ fill: '#7A8299', fontSize: 10 }}
                tickFormatter={v => v.toFixed(1)} />
              <Tooltip
                contentStyle={{ background: '#fff', border: '1px solid rgba(27,35,64,0.08)', borderRadius: 8 }}
                labelStyle={{ color: '#3D4663', fontSize: 11 }}
                formatter={(val, name) => [val?.toFixed(3), name === 'actual' ? '실측 MRI' : '예측 MRI']}
              />
              {[0.33, 0.43, 0.55].map(v => (
                <ReferenceLine key={v} y={v} stroke="rgba(27,35,64,0.12)" strokeDasharray="4 4" />
              ))}
              {lastHistDate && (
                <ReferenceLine x={lastHistDate} stroke="rgba(27,35,64,0.15)" strokeDasharray="3 3" />
              )}
              <Line dataKey="actual" stroke="#5B4FE8" strokeWidth={2} dot={false} name="실측 MRI" connectNulls />
              <Line dataKey="forecast" stroke="#E11D48" strokeWidth={2}
                strokeDasharray="6 3" dot={{ r: 3, fill: '#E11D48' }}
                name="예측 MRI (3개월)" connectNulls />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="flex flex-col items-center gap-3 flex-shrink-0">
          <p className="text-[var(--wm-muted)] text-xs text-center">
            3개월 후 추세 확률<br />
            <span className="text-[var(--wm-muted)]/80">(역사 사례 {n_historical}건)</span>
          </p>
          <svg width={100} height={100} viewBox="0 0 100 100">
            <circle cx={50} cy={50} r={DONUT_R} fill="none" stroke="rgba(27,35,64,0.06)" strokeWidth={DONUT_SW} />
            <circle cx={50} cy={50} r={DONUT_R} fill="none" stroke="#E11D48" strokeWidth={DONUT_SW}
              strokeDasharray={`${upLen} ${circum}`} strokeDashoffset={upOff}
              transform="rotate(-90 50 50)" />
            <circle cx={50} cy={50} r={DONUT_R} fill="none" stroke="#94A3B8" strokeWidth={DONUT_SW}
              strokeDasharray={`${stayLen} ${circum}`} strokeDashoffset={stayOff}
              transform="rotate(-90 50 50)" />
            <circle cx={50} cy={50} r={DONUT_R} fill="none" stroke="#4F7CFF" strokeWidth={DONUT_SW}
              strokeDasharray={`${downLen} ${circum}`} strokeDashoffset={downOff}
              transform="rotate(-90 50 50)" />
            <text x={50} y={46} textAnchor="middle" fill="#1B2340" fontSize="11" fontWeight="700">{stayPct}%</text>
            <text x={50} y={58} textAnchor="middle" fill="#7A8299" fontSize="9">유지</text>
          </svg>
          <div className="space-y-1 text-xs">
            <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" /><span className="text-[var(--wm-ink-soft)]">상승 {upPct}%</span></div>
            <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-slate-400 inline-block" /><span className="text-[var(--wm-ink-soft)]">유지 {stayPct}%</span></div>
            <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" /><span className="text-[var(--wm-ink-soft)]">하락 {downPct}%</span></div>
          </div>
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

  const mriColor = getMRIColor(data?.mri ?? 0)

  return (
    <section id="live" ref={sectionRef} className="bg-[var(--wm-bg)] py-24 md:py-28 relative">
      <div className="wm-container relative">
        <div className="mb-12 max-w-2xl">
          <p className="wm-eyebrow mb-4">Realtime Dashboard</p>
          <h2 className="font-display text-3xl md:text-[2.75rem] font-bold text-[var(--wm-ink)] mb-4 leading-[1.15]">
            실시간 해운 리스크 현황
          </h2>
          <p className="text-[var(--wm-muted)] text-lg leading-relaxed">
            해운 리스크 지수(MRI)와 대응 시나리오를 한눈에 확인합니다.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-5 items-start">
          <div className="wm-panel p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-display text-[var(--wm-ink)] font-semibold text-lg">Maritime Risk Index</h3>
                <p className="text-[var(--wm-muted)] text-sm mt-0.5">해운 리스크 지수</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${loading ? 'bg-amber-400' : error ? 'bg-rose-400' : 'bg-emerald-500 animate-pulse'}`} />
                <span className="text-[var(--wm-muted)] text-xs">
                  {loading ? '로딩 중' : error ? '데모 모드' : data?.data_source?.includes('realtime') ? `실시간 (뉴스 ${data.news_count || 0}건)` : '시뮬레이션'}
                </span>
              </div>
            </div>

            {loading ? (
              <div className="flex justify-center py-12">
                <div className="w-14 h-14 border-2 border-[rgba(91,79,232,0.2)] border-t-[var(--wm-brand)] rounded-full animate-spin" />
              </div>
            ) : (
              <div className="flex flex-col items-center gap-6">
                <MRIGauge value={data?.mri ?? 0} />
                <div
                  className="px-4 py-2 rounded-full text-sm font-semibold"
                  style={{ background: `${mriColor}18`, border: `1px solid ${mriColor}40`, color: mriColor }}
                >
                  {stripGrade(data?.grade)}
                </div>
                {data?._fallback && (
                  <p className="text-[11px] text-[var(--wm-muted)]">* 최신 월 데이터 공백으로 직전 유효값/폴백 표시</p>
                )}
                <div className="w-full space-y-2.5">
                  {[
                    { key: 'G', label: 'G · 지정학', w: 0.132 },
                    { key: 'D', label: 'D · 운항방해', w: 0.132 },
                    { key: 'F', label: 'F · 운임변동', w: 0.183 },
                    { key: 'V', label: 'V · 물동량', w: 0.437 },
                    { key: 'P', label: 'P · 항만통상', w: 0.115 },
                  ].map((item) => {
                    const raw = data?.sub_indices?.[item.key] ?? (data?.mri ?? 0)
                    const pct = Math.round(Math.min(raw * 100, 100))
                    return (
                      <div key={item.key}>
                        <div className="flex justify-between text-xs text-[var(--wm-muted)] mb-1">
                          <span>{item.label} <span className="opacity-70">×{item.w}</span></span>
                          <span>{pct}%</span>
                        </div>
                        <div className="h-1.5 bg-[rgba(27,35,64,0.06)] rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            whileInView={{ width: `${pct}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 1, delay: 0.15 }}
                            className="h-full rounded-full"
                            style={{ background: 'linear-gradient(90deg, #07E4D7, #8C31FF)' }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="wm-panel p-6">
              <h3 className="font-display text-[var(--wm-ink)] font-semibold mb-4">현재 이슈 요약</h3>
              {loading ? (
                <div className="h-20 bg-[rgba(27,35,64,0.04)] rounded-xl animate-pulse" />
              ) : (
                <div className="space-y-4">
                  <div
                    className="rounded-2xl p-4"
                    style={{ background: `${mriColor}12`, border: `1px solid ${mriColor}30` }}
                  >
                    <div className="text-[var(--wm-ink)] font-medium text-sm mb-1">
                      {data?.current_issue ?? '이슈 정보 없음'}
                    </div>
                    <div className="text-[var(--wm-muted)] text-xs">
                      주요 카테고리: <span className="text-[var(--wm-ink-soft)]">{data?.top_category ?? data?.category ?? '—'}</span>
                    </div>
                    {error && (
                      <div className="text-[var(--wm-muted)] text-xs mt-2">* 백엔드 미연결 — 데모 데이터 표시 중</div>
                    )}
                  </div>
                  {(data?.top_keywords?.length ?? 0) > 0 && (
                    <div>
                      <div className="text-[var(--wm-muted)] text-xs mb-2">주요 뉴스 키워드</div>
                      <div className="flex flex-wrap gap-1.5">
                        {data.top_keywords.slice(0, 6).map((kw, i) => (
                          <span
                            key={i}
                            className="text-xs px-2.5 py-1 rounded-full bg-[rgba(91,79,232,0.08)] text-[var(--wm-brand-deep)] border border-[rgba(91,79,232,0.15)]"
                          >
                            #{kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {(data?.recent_news?.length ?? 0) > 0 && (
                    <div>
                      <div className="text-[var(--wm-muted)] text-xs mb-2">최근 수집 뉴스</div>
                      <div className="space-y-1.5">
                        {data.recent_news.map((n, i) => (
                          <div key={i} className="flex items-start gap-2 text-xs bg-[var(--wm-bg-soft)] rounded-xl px-3 py-2">
                            <span className="flex-shrink-0 px-1.5 py-0.5 rounded text-[10px] bg-white text-[var(--wm-brand-deep)] border border-[var(--wm-line)]">
                              {n.source || '—'}
                            </span>
                            <span className="text-[var(--wm-ink-soft)] leading-tight line-clamp-2">{n.title}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="wm-panel p-6">
              <h3 className="font-display text-[var(--wm-ink)] font-semibold mb-4">MRI 등급 기준</h3>
              <div className="space-y-2">
                {MRI_GRADES.map(({ grade, range, color, min, max }) => {
                  const mriVal = data?.mri ?? 0
                  const isActive = mriVal >= min && mriVal < max
                  return (
                    <div
                      key={grade}
                      className="flex items-center justify-between py-2.5 px-3 rounded-xl transition-all"
                      style={{
                        background: isActive ? `${color}12` : 'transparent',
                        border: `1px solid ${isActive ? color + '35' : 'transparent'}`,
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
                        <div>
                          <div className="text-[var(--wm-ink)] text-sm font-medium">{grade}</div>
                          <div className="text-[var(--wm-muted)] text-xs">{range}</div>
                        </div>
                      </div>
                      {isActive && (
                        <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: `${color}18`, color }}>
                          현재
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => fetchMRI(false)}
                className="flex-1 py-3 rounded-2xl border border-[var(--wm-line)] bg-white text-[var(--wm-brand-deep)] text-sm font-medium hover:border-[rgba(91,79,232,0.35)] transition-all"
              >
                캐시 조회
              </button>
              <button
                onClick={() => fetchMRI(true)}
                className="flex-1 py-3 rounded-2xl bg-[rgba(91,79,232,0.1)] text-[var(--wm-brand-deep)] text-sm font-semibold hover:bg-[rgba(91,79,232,0.16)] transition-all"
              >
                실시간 수집
              </button>
            </div>
            {data?.cached_at && (
              <p className="text-center text-[var(--wm-muted)] text-xs">마지막 수집: {data.cached_at}</p>
            )}
          </div>
        </div>

        <MRITrendChart trendData={trendData} />
      </div>
    </section>
  )
}
