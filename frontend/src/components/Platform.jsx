import { useEffect, useState, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  PauseIcon,
  PlayIcon,
  ChevronRightIcon,
  CheckIcon,
} from '@heroicons/react/24/solid'
import {
  ChartBarIcon,
  ShieldCheckIcon,
  SignalIcon,
  NewspaperIcon,
} from '@heroicons/react/24/outline'
import PlatformInteractive from './PlatformInteractive'
import KakaoMap from './KakaoMap'

/** 시연용 NLIC 실좌표 (부산권) — 카카오맵 마커 */
const DEMO_WAREHOUSES = [
  {
    name: '(주)지에스네트웍스 부산지점',
    address: '부산 강서구 미음국제2로 58',
    lat: 35.1491215122664,
    lng: 128.871216985809,
    bonded: true,
    cold_chain: true,
    distance_km: 4.2,
    duration_min: 12,
  },
  {
    name: '(주)삼성냉장물류센터',
    address: '부산 강서구 미음국제2로 28',
    lat: 35.1481139721111,
    lng: 128.874894487357,
    bonded: true,
    cold_chain: false,
    distance_km: 4.6,
    duration_min: 14,
  },
  {
    name: '씨제이대한통운(주)',
    address: '부산 강서구 녹산산단178로 13-16',
    lat: 35.0873942990206,
    lng: 128.838762142636,
    bonded: true,
    cold_chain: false,
    distance_km: 8.1,
    duration_min: 22,
  },
  {
    name: '(주)위더스메디',
    address: '부산 남구 신선로 217-12',
    lat: 35.1115459192348,
    lng: 129.088349877384,
    bonded: true,
    cold_chain: false,
    distance_km: 12.4,
    duration_min: 28,
  },
  {
    name: '부산 신항 ODCY',
    address: '부산 강서구 신항남로',
    lat: 35.0775,
    lng: 128.8322,
    bonded: false,
    cold_chain: false,
    distance_km: 3.1,
    duration_min: 9,
  },
]

const SCENES = [
  {
    id: 'input',
    label: '화주 입력',
    duration: 4800,
    title: '화물 정보 입력',
    caption: '회사 · 화물 유형 · 항로 · 납기를 등록합니다',
  },
  {
    id: 'mri',
    label: 'MRI 분석',
    duration: 6400,
    title: null, // SceneMri가 자체 헤더 사용
    caption: null,
  },
  {
    id: 'scenario',
    label: '시나리오',
    duration: 6200,
    title: '시나리오 · 창고 추천',
    caption: '보관 비용 비교와 카카오맵 위치를 확인합니다',
  },
  {
    id: 'dispatch',
    label: '배차 연동',
    duration: 5200,
    title: '루티 배차 연동',
    caption: '운송 지시 JSON을 생성해 배차로 넘깁니다',
  },
]

function SceneInput({ progress }) {
  return (
    <div className="h-full flex flex-col p-5 md:p-7">
      <p className="text-[11px] font-semibold tracking-wider uppercase text-[var(--wm-muted)] mb-4">
        Step 1 · Shipment
      </p>
      <div className="grid grid-cols-2 gap-3 flex-1 content-start">
        {[
          ['회사명', '(주)테스트기업'],
          ['화물', '냉장화물'],
          ['CBM', '15'],
          ['항로', '부산 → 로테르담'],
          ['출발일', '2026-08-02'],
          ['납기', '14일'],
        ].map(([label, value], i) => {
          const show = progress > 0.08 + i * 0.1
          return (
            <div key={label} className="space-y-1.5">
              <div className="text-[11px] text-[var(--wm-muted)]">{label}</div>
              <div className="h-10 border border-[var(--wm-line)] bg-[var(--wm-bg)] px-3 flex items-center text-sm text-[var(--wm-ink)] overflow-hidden">
                <motion.span
                  initial={false}
                  animate={{ opacity: show ? 1 : 0, y: show ? 0 : 6 }}
                  transition={{ duration: 0.35 }}
                >
                  {show ? value : ''}
                </motion.span>
              </div>
            </div>
          )
        })}
      </div>
      <motion.div
        className="mt-5 h-11 text-white text-sm font-semibold flex items-center justify-center"
        style={{ background: 'linear-gradient(120deg, #07e4d7, #6d3ef0 55%, #8c31ff)' }}
        animate={{ opacity: progress > 0.75 ? 1 : 0.35 }}
      >
        리스크 분석 시작
      </motion.div>
    </div>
  )
}

function barColor(pct) {
  if (pct >= 55) return '#EF4444'
  if (pct >= 33) return '#F59E0B'
  return '#94A3B8'
}

function ScoreDonut({ score, grade }) {
  const r = 52
  const sw = 7
  const c = 2 * Math.PI * r
  const color = score >= 55 ? '#EF4444' : score >= 33 ? '#F59E0B' : '#10B981'
  const offset = c * (1 - Math.min(score, 100) / 100)

  return (
    <div className="relative w-[132px] h-[132px] mx-auto">
      <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
        <circle cx="70" cy="70" r={r} fill="none" stroke="#F1F5F9" strokeWidth={sw} />
        <circle
          cx="70" cy="70" r={r}
          fill="none"
          stroke={color}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.35s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center rotate-0">
        <span className="font-display text-[2rem] font-bold tabular-nums leading-none text-slate-900">
          {score}
        </span>
        <span className="text-[11px] text-slate-400 mt-1">/ 100</span>
        <span className="text-[11px] font-semibold mt-1" style={{ color }}>{grade}</span>
      </div>
    </div>
  )
}

/** Stripe/Datadog 톤 시연 MRI 패널 */
function SceneMri({ progress }) {
  const mri = 0.273
  const score = 27
  const grade = '정상'
  const dims = [
    { name: '지정학', v: 0.50 },
    { name: '운항방해', v: 0.44 },
    { name: '항만통상', v: 0.13 },
    { name: '운임변동', v: 0.03 },
    { name: '물동량', v: 0.03 },
  ]
  const news = [
    { src: 'gCaptain', title: 'Supertanker U-Turns Before Houthi Chokepoint' },
    { src: 'gCaptain', title: 'Houthis Fire On Saudi Red Sea Oil Sites' },
    { src: 'Splash247', title: 'Red Sea diversion pressure on Asia–Europe' },
  ]
  const shownScore = Math.round(score * Math.min(1, progress * 1.2))

  const kpis = [
    { label: 'MRI 지수', value: mri.toFixed(3), hint: 'Composite index', Icon: SignalIcon, accent: '#0F766E' },
    { label: '리스크 점수', value: `${score}점`, hint: 'MRI × 100', Icon: ChartBarIcon, accent: '#334155' },
    { label: '등급', value: grade, hint: '양호', Icon: ShieldCheckIcon, accent: '#10B981' },
    { label: '분석 뉴스', value: '52건', hint: 'Realtime feed', Icon: NewspaperIcon, accent: '#6366F1' },
  ]

  return (
    <div className="h-full overflow-auto bg-[#F8FAFC] p-4 md:p-5">
      {/* Header — 수치 중복 없음 */}
      <div className="mb-4">
        <h3 className="font-display text-lg md:text-xl font-bold text-slate-900">
          해상 리스크 분석 (MRI)
        </h3>
        <p className="text-sm text-slate-500 mt-0.5">
          실시간 뉴스 기반 분석 결과
        </p>
      </div>

      {/* 4 KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mb-3">
        {kpis.map((k, i) => (
          <div
            key={k.label}
            className="rounded-xl border border-slate-200/80 bg-white px-3 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
            style={{ opacity: progress > 0.05 + i * 0.05 ? 1 : 0.4 }}
          >
            <div className="flex items-center gap-1.5 mb-2">
              <span
                className="inline-flex h-6 w-6 items-center justify-center rounded-md"
                style={{ background: `${k.accent}14`, color: k.accent }}
              >
                <k.Icon className="h-3.5 w-3.5" strokeWidth={1.8} />
              </span>
              <span className="text-[11px] font-medium text-slate-500">{k.label}</span>
            </div>
            <div className="font-display text-xl font-bold tabular-nums text-slate-900 leading-none">
              {k.value}
            </div>
            <div className="text-[10px] text-slate-400 mt-1">{k.hint}</div>
          </div>
        ))}
      </div>

      {/* Main analysis card: gauge + bars */}
      <div className="rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] mb-3">
        <div className="grid md:grid-cols-[180px_1fr]">
          <div className="flex flex-col items-center justify-center px-4 py-5 border-b md:border-b-0 md:border-r border-slate-100">
            <p className="text-[11px] font-semibold text-slate-500 mb-3 self-start w-full">종합 점수</p>
            <ScoreDonut score={shownScore} grade={grade} />
          </div>
          <div className="px-4 py-5">
            <p className="text-[11px] font-semibold text-slate-500 mb-3">세부 리스크 (Sub-index)</p>
            <div className="space-y-3">
              {dims.map((d, i) => {
                const reveal = Math.min(1, Math.max(0, progress * 1.4 - i * 0.1))
                const pct = Math.round(d.v * 100 * reveal)
                return (
                  <div key={d.name} className="flex items-center gap-3">
                    <span className="w-[72px] shrink-0 text-[13px] text-slate-600">{d.name}</span>
                    <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-[width] duration-150"
                        style={{ width: `${pct}%`, background: barColor(Math.round(d.v * 100)) }}
                      />
                    </div>
                    <span className="w-7 text-right text-[12px] font-semibold tabular-nums text-slate-700">
                      {pct}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* News — independent section */}
      <div className="rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
          <p className="text-[13px] font-semibold text-slate-800">관련 주요 뉴스</p>
          <span className="text-[11px] text-slate-400">{news.length}건</span>
        </div>
        <ul className="divide-y divide-slate-100">
          {news.map((n, i) => (
            <li
              key={n.title}
              className="flex items-start gap-2.5 px-4 py-2.5"
              style={{ opacity: progress > 0.35 + i * 0.12 ? 1 : 0.35 }}
            >
              <span className="shrink-0 mt-0.5 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                {n.src}
              </span>
              <span className="text-[13px] text-slate-700 leading-snug line-clamp-1">{n.title}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function ScenarioPanel({ progress, selectedWH, onSelectWH }) {
  const active = progress > 0.55 ? 2 : progress > 0.3 ? 1 : 0
  const options = [
    { id: 'A', title: '즉시 출항', cost: '₩4.2M', note: '지연 리스크 높음' },
    { id: 'B', title: '단기 보관', cost: '₩3.1M', note: '7일 보세창고' },
    { id: 'C', title: '공동물류', cost: '₩2.4M', note: 'LCL 통합 · 권장' },
  ]

  useEffect(() => {
    const next = Math.min(DEMO_WAREHOUSES.length - 1, Math.floor(progress * DEMO_WAREHOUSES.length))
    if (next !== selectedWH) onSelectWH(next)
  }, [progress, selectedWH, onSelectWH])

  return (
    <div className="h-full flex flex-col p-4 md:p-5 overflow-auto">
      <p className="text-[11px] font-semibold tracking-wider uppercase text-[var(--wm-muted)] mb-3">
        Scenario Compare
      </p>
      <div className="space-y-2 mb-4">
        {options.map((o, i) => (
          <div
            key={o.id}
            className={`flex items-center gap-3 border px-3 py-2.5 transition-colors ${
              active === i
                ? 'border-[var(--wm-brand)] bg-[rgba(109,62,240,0.06)]'
                : 'border-[var(--wm-line)] bg-white'
            }`}
          >
            <span className="font-display text-base font-bold text-[var(--wm-ink)] w-6">{o.id}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[var(--wm-ink)]">{o.title}</p>
              <p className="text-[11px] text-[var(--wm-muted)]">{o.note}</p>
            </div>
            <span className="font-display text-sm font-bold text-[var(--wm-ink)] tabular-nums">{o.cost}</span>
          </div>
        ))}
      </div>
      <p className="text-[11px] font-semibold tracking-wider uppercase text-[var(--wm-muted)] mb-2">
        Recommended · Kakao Map
      </p>
      <div className="space-y-1.5">
        {DEMO_WAREHOUSES.slice(0, 4).map((w, i) => (
          <button
            key={w.name}
            type="button"
            onClick={() => onSelectWH(i)}
            className={`w-full text-left px-3 py-2 border text-xs transition-colors ${
              selectedWH === i
                ? 'border-[var(--wm-brand)] bg-[rgba(109,62,240,0.05)] text-[var(--wm-ink)]'
                : 'border-[var(--wm-line)] text-[var(--wm-muted)]'
            }`}
          >
            <span className="font-semibold">{i + 1}. {w.name}</span>
            <span className="block text-[10px] mt-0.5 opacity-70">
              {w.distance_km}km · {w.duration_min}분
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

function DispatchPanel({ progress }) {
  return (
    <div className="h-full flex flex-col bg-[#0b1220] text-emerald-300/90 p-4 md:p-5 font-mono text-[11px] leading-relaxed">
      <p className="text-white/35 mb-3">// routy.dispatch.json</p>
      <motion.pre
        className="whitespace-pre-wrap flex-1"
        animate={{ opacity: progress > 0.15 ? 1 : 0.3 }}
      >
{`{
  "from": "부산 신항 CY",
  "to": "${DEMO_WAREHOUSES[0].name}",
  "lat": ${DEMO_WAREHOUSES[0].lat.toFixed(5)},
  "lng": ${DEMO_WAREHOUSES[0].lng.toFixed(5)},
  "cargo": "냉장 · 15 CBM",
  "mode": "shared_logistics",
  "map": "kakao_mobility",
  "status": "${progress > 0.65 ? 'READY' : 'GENERATING'}"
}`}
      </motion.pre>
      <p className="text-white/40 text-[10px] mt-2">
        지도에서 출발지·추천 창고 마커를 확인합니다.
      </p>
    </div>
  )
}

export default function Platform() {
  const [index, setIndex] = useState(0)
  const [progress, setProgress] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [tryIt, setTryIt] = useState(false)
  const [selectedWH, setSelectedWH] = useState(0)
  const rafRef = useRef(null)
  const startRef = useRef(0)
  const scene = SCENES[index]
  const showMap = scene.id === 'scenario' || scene.id === 'dispatch'

  useEffect(() => {
    if (!playing || tryIt) return undefined

    startRef.current = performance.now() - progress * scene.duration

    const tick = (now) => {
      const p = Math.min(1, (now - startRef.current) / scene.duration)
      setProgress(p)
      if (p >= 1) {
        setIndex((i) => (i + 1) % SCENES.length)
        setProgress(0)
        startRef.current = performance.now()
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [playing, index, scene.duration, tryIt])

  const goTo = (i) => {
    setIndex(i)
    setProgress(0)
    setPlaying(true)
  }

  return (
    <section id="platform" className="bg-[var(--wm-bg)] py-24 md:py-28">
      <div className="wm-container">
        <div className="max-w-2xl mb-10">
          <p className="wm-eyebrow mb-4">Platform Walkthrough</p>
          <h2 className="font-display text-3xl md:text-[2.75rem] font-bold text-[var(--wm-ink)] mb-4 leading-[1.15]">
            플랫폼이 일하는
            <br />
            방식을 그대로
          </h2>
          <p className="text-[var(--wm-muted)] text-lg leading-relaxed">
            입력부터 배차까지 자동 재생됩니다.
            시나리오·배차 단계에서는 카카오맵으로 실제 창고 위치를 보여 줍니다.
          </p>
        </div>

        <div className="overflow-hidden border border-[var(--wm-line)] bg-white shadow-[0_28px_80px_rgba(10,22,40,0.1)]">
          <div className="flex items-center gap-3 border-b border-[var(--wm-line)] bg-[var(--wm-bg-soft)] px-4 py-3">
            <div className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
            </div>
            <div className="flex-1 text-center text-[11px] text-[var(--wm-muted)] font-medium tracking-wide">
              LIO Risk · Live Walkthrough
            </div>
            <button
              type="button"
              onClick={() => setPlaying((v) => !v)}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--wm-ink-soft)] hover:text-[var(--wm-ink)]"
              aria-label={playing ? '일시정지' : '재생'}
            >
              {playing ? <PauseIcon className="h-3.5 w-3.5" /> : <PlayIcon className="h-3.5 w-3.5" />}
              {playing ? 'Pause' : 'Play'}
            </button>
          </div>

          <div className="grid lg:grid-cols-[200px_1fr] min-h-[460px]">
            <aside className="border-b lg:border-b-0 lg:border-r border-slate-200 p-3 md:p-4 bg-slate-50/80">
              <ol className="flex lg:flex-col gap-1 overflow-x-auto">
                {SCENES.map((s, i) => {
                  const active = i === index
                  const done = i < index
                  return (
                    <li key={s.id} className="min-w-[120px] lg:min-w-0">
                      <button
                        type="button"
                        onClick={() => goTo(i)}
                        className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors ${
                          active
                            ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200'
                            : 'text-slate-500 hover:bg-white/70 hover:text-slate-800'
                        }`}
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                            done
                              ? 'bg-emerald-500 text-white'
                              : active
                                ? 'bg-slate-900 text-white'
                                : 'bg-slate-200 text-slate-500'
                          }`}
                        >
                          {done ? <CheckIcon className="h-3.5 w-3.5" /> : i + 1}
                        </span>
                        <span className="text-sm font-semibold">{s.label}</span>
                      </button>
                    </li>
                  )
                })}
              </ol>
              <div className="hidden lg:block mt-4 px-1">
                <div className="h-1 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-slate-800 transition-[width] duration-200"
                    style={{ width: `${((index + progress) / SCENES.length) * 100}%` }}
                  />
                </div>
              </div>
            </aside>

            <div className="relative bg-white flex flex-col min-h-[420px]">
              {scene.title && (
                <div className="px-5 pt-5 md:px-7 md:pt-6 shrink-0">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={scene.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.3 }}
                    >
                      <h3 className="font-display text-xl md:text-2xl font-bold text-slate-900">
                        {scene.title}
                      </h3>
                      {scene.caption && (
                        <p className="text-sm text-slate-500 mt-1">{scene.caption}</p>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              )}

              <div className={`flex-1 min-h-[360px] md:min-h-[420px] ${scene.title ? 'mt-2' : ''}`}>
                {!showMap && (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={scene.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="h-full"
                    >
                      {scene.id === 'input' && <SceneInput progress={progress} />}
                      {scene.id === 'mri' && <SceneMri progress={progress} />}
                    </motion.div>
                  </AnimatePresence>
                )}

                {/* 시나리오↔배차: 맵 유지. 비활성 시에도 크기 유지해 카카오 타일 초기화 */}
                <div
                  className={`h-full grid md:grid-cols-2 ${
                    showMap ? 'relative' : 'absolute left-[-10000px] top-0 w-full opacity-0 pointer-events-none'
                  }`}
                  style={showMap ? undefined : { height: 400 }}
                  aria-hidden={!showMap}
                >
                  <div className="border-r border-[var(--wm-line)] min-h-[280px] bg-white">
                    {scene.id === 'scenario' && (
                      <ScenarioPanel
                        progress={progress}
                        selectedWH={selectedWH}
                        onSelectWH={setSelectedWH}
                      />
                    )}
                    {scene.id === 'dispatch' && <DispatchPanel progress={progress} />}
                  </div>
                  <div className="min-h-[280px] h-full relative">
                    <KakaoMap
                      warehouses={DEMO_WAREHOUSES}
                      selectedIndex={selectedWH}
                      onSelect={setSelectedWH}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-[var(--wm-muted)]">
            실제 API·카카오맵과 연동된 입력 화면으로 바로 검증할 수 있습니다.
          </p>
          <button
            type="button"
            onClick={() => setTryIt((v) => !v)}
            className="wm-btn wm-btn-outline !min-h-11"
          >
            {tryIt ? '워크스루로 돌아가기' : '직접 체험하기'}
            <ChevronRightIcon className={`h-4 w-4 transition-transform ${tryIt ? 'rotate-90' : ''}`} />
          </button>
        </div>

        {tryIt && (
          <div className="mt-10 border-t border-[var(--wm-line)] pt-10">
            <PlatformInteractive embedded />
          </div>
        )}
      </div>
    </section>
  )
}

