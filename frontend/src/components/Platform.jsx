import { useEffect, useState, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  PauseIcon,
  PlayIcon,
  ChevronRightIcon,
} from '@heroicons/react/24/solid'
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
    title: '화물 정보를 등록합니다',
    caption: '회사 · 화물 유형 · 항로 · 납기',
  },
  {
    id: 'mri',
    label: 'MRI 분석',
    duration: 5600,
    title: '해상 리스크를 산출합니다',
    caption: 'MRI 0.273 · 정상 · 실시간 뉴스 기반',
  },
  {
    id: 'scenario',
    label: '시나리오',
    duration: 6200,
    title: '시나리오와 창고를 확인합니다',
    caption: 'A/B/C 비교 · 카카오맵 창고 추천',
  },
  {
    id: 'dispatch',
    label: '배차 연동',
    duration: 5200,
    title: '루티로 운송 지시를 넘깁니다',
    caption: '카카오맵 경로 · Routy JSON',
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

/** 대기업 리스크 모니터 톤 — 네이비 패널 + 정밀 게이지 */
function SceneMri({ progress }) {
  const mri = Math.min(0.273, progress * 0.32)
  const score = Math.round(mri * 100)
  const dims = [
    { key: 'G', label: 'Geopolitics', name: '지정학', v: 0.92, w: '13.2%' },
    { key: 'D', label: 'Disruption', name: '운항방해', v: 0.98, w: '13.2%' },
    { key: 'F', label: 'Freight', name: '운임변동', v: 0.10, w: '18.3%' },
    { key: 'V', label: 'Volume', name: '물동량', v: 0.12, w: '43.7%' },
    { key: 'P', label: 'Port', name: '항만통상', v: 0.87, w: '11.5%' },
  ]
  const r = 70
  const sw = 8
  const circ = 2 * Math.PI * r
  const arc = circ * 0.75

  return (
    <div className="h-full grid md:grid-cols-[1.05fr_1fr] bg-[#0a1628] text-white">
      <div className="p-6 md:p-8 flex flex-col border-b md:border-b-0 md:border-r border-white/10">
        <div className="flex items-start justify-between mb-6">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-white/45">
              Maritime Risk Index
            </p>
            <p className="text-xs text-white/35 mt-1">LIO Risk Monitor · Live</p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-300/90 border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            정상
          </span>
        </div>

        <div className="flex-1 flex items-center justify-center">
          <div className="relative w-[200px] h-[200px]">
            <svg viewBox="0 0 200 200" className="w-full h-full">
              <circle
                cx="100" cy="100" r={r}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth={sw}
                strokeDasharray={`${arc} ${circ}`}
                strokeLinecap="round"
                transform="rotate(135 100 100)"
              />
              <motion.circle
                cx="100" cy="100" r={r}
                fill="none"
                stroke="#07E4D7"
                strokeWidth={sw}
                strokeDasharray={`${arc} ${circ}`}
                strokeLinecap="round"
                transform="rotate(135 100 100)"
                animate={{ strokeDashoffset: arc - arc * Math.min(mri / 1, 1) }}
                transition={{ ease: 'easeOut', duration: 0.15 }}
              />
              {/* tick marks */}
              {[0, 0.33, 0.43, 0.55, 1].map((t) => {
                const ang = (135 + t * 270) * (Math.PI / 180)
                const x1 = 100 + Math.cos(ang) * (r - 14)
                const y1 = 100 + Math.sin(ang) * (r - 14)
                const x2 = 100 + Math.cos(ang) * (r - 6)
                const y2 = 100 + Math.sin(ang) * (r - 6)
                return <line key={t} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
              <span className="font-display text-[3.25rem] font-bold leading-none tracking-tight tabular-nums">
                {score}
              </span>
              <span className="text-[11px] text-white/40 mt-1 tracking-wide">MRI × 100</span>
              <span className="text-[12px] text-[#07E4D7] mt-2 font-medium tabular-nums">
                {mri.toFixed(3)}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 mt-4 text-center">
          {[
            ['임계', '0.33'],
            ['경계', '0.43'],
            ['위험', '0.55'],
            ['뉴스', '52'],
          ].map(([k, v]) => (
            <div key={k} className="border border-white/10 bg-white/[0.03] py-2">
              <div className="text-[10px] text-white/40 uppercase tracking-wider">{k}</div>
              <div className="text-sm font-semibold tabular-nums mt-0.5">{v}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="p-6 md:p-8 flex flex-col bg-[#0d1b33]">
        <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-white/45 mb-3">
          Sub-indices
        </p>
        <div className="border border-white/10 divide-y divide-white/10 mb-5">
          {dims.map((d, i) => {
            const shown = Math.min(1, Math.max(0, progress * 1.4 - i * 0.12))
            const pct = Math.round(d.v * 100 * shown)
            return (
              <div key={d.key} className="px-3 py-2.5 flex items-center gap-3">
                <span className="w-6 font-display text-xs font-bold text-[#07E4D7]">{d.key}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-white/70 truncate">{d.name}</span>
                    <span className="text-white/40 tabular-nums">{d.w}</span>
                  </div>
                  <div className="h-[3px] bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-[#07E4D7]"
                      style={{ width: `${pct}%`, transition: 'width 0.15s linear' }}
                    />
                  </div>
                </div>
                <span className="w-10 text-right text-xs font-semibold tabular-nums text-white/85">
                  {pct}
                </span>
              </div>
            )
          })}
        </div>

        <div className="mt-auto border border-white/10 bg-white/[0.03] p-4">
          <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-white/40 mb-2">
            Current Issue
          </p>
          <p className="text-sm text-white/90 leading-snug">
            홍해·수에즈 관련 지정학 리스크 모니터링 중
          </p>
          <p className="text-[11px] text-white/40 mt-2 tracking-wide">
            war · houthi · iran · red sea
          </p>
        </div>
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
            <aside className="border-b lg:border-b-0 lg:border-r border-[var(--wm-line)] p-3 md:p-4 bg-white">
              <ol className="flex lg:flex-col gap-1 overflow-x-auto">
                {SCENES.map((s, i) => (
                  <li key={s.id} className="min-w-[130px] lg:min-w-0">
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      className={`w-full text-left px-3 py-3 transition-colors ${
                        i === index
                          ? 'bg-[var(--wm-bg)] text-[var(--wm-ink)]'
                          : 'text-[var(--wm-muted)] hover:bg-[var(--wm-bg-soft)]'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className={`text-[10px] font-bold ${i === index ? 'text-[var(--wm-brand)]' : ''}`}>
                          0{i + 1}
                        </span>
                        <span className="text-sm font-semibold">{s.label}</span>
                      </div>
                      <div className="h-0.5 bg-[rgba(17,24,39,0.08)] overflow-hidden">
                        <div
                          className="h-full bg-[linear-gradient(90deg,#07E4D7,#8C31FF)] transition-[width] duration-100"
                          style={{ width: i === index ? `${progress * 100}%` : i < index ? '100%' : '0%' }}
                        />
                      </div>
                    </button>
                  </li>
                ))}
              </ol>
            </aside>

            <div className="relative bg-white flex flex-col min-h-[420px]">
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-[rgba(17,24,39,0.06)] z-10">
                <div
                  className="h-full bg-[linear-gradient(90deg,#07E4D7,#8C31FF)]"
                  style={{ width: `${((index + progress) / SCENES.length) * 100}%` }}
                />
              </div>

              <div className="px-5 pt-5 md:px-7 md:pt-6 shrink-0">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={scene.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.3 }}
                  >
                    <h3 className="font-display text-xl md:text-2xl font-bold text-[var(--wm-ink)]">
                      {scene.title}
                    </h3>
                    <p className="text-sm text-[var(--wm-muted)] mt-1">{scene.caption}</p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="flex-1 mt-2 min-h-[360px] md:min-h-[400px]">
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
