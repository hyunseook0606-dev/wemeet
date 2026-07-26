import { motion } from 'framer-motion'

const partners = [
  'CJ대한통운', 'LX판토스', '한국해양수산개발원', '부산항만공사',
  '루티(ROOUTY)', '카카오모빌리티', 'ShipGo', 'LinGo',
]

const timeline = [
  { year: '2018', event: '위밋모빌리티 창립' },
  { year: '2021', event: '루티(ROOUTY) 출시' },
  { year: '2024', event: '물류 AI 플랫폼 고도화' },
  { year: '2025', event: '소화물통합물류협동조합' },
  { year: '2026', event: '해상 리스크 공동물류' },
]

export default function Stats() {
  return (
    <>
      <section className="bg-white py-20 md:py-24 border-y border-[var(--wm-line)]">
        <div className="wm-container">
          <p className="wm-eyebrow mb-4">Timeline</p>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-[var(--wm-ink)] mb-12">
            성장의 발자취
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-px bg-[var(--wm-line)] border border-[var(--wm-line)]">
            {timeline.map((t) => (
              <div key={t.year} className="bg-white p-6 md:p-8">
                <div className="font-display text-gradient font-bold text-lg mb-2">{t.year}</div>
                <div className="text-[var(--wm-muted)] text-sm leading-snug">{t.event}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="partners" className="py-20 md:py-24 overflow-hidden bg-[var(--wm-bg)]">
        <div className="wm-container mb-10">
          <p className="wm-eyebrow mb-4">Partners</p>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-[var(--wm-ink)]">
            함께하는 파트너
          </h2>
        </div>
        <div className="relative">
          <div className="absolute left-0 top-0 bottom-0 w-24 z-10"
            style={{ background: 'linear-gradient(to right, var(--wm-bg), transparent)' }} />
          <div className="absolute right-0 top-0 bottom-0 w-24 z-10"
            style={{ background: 'linear-gradient(to left, var(--wm-bg), transparent)' }} />
          <motion.div
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
            className="flex gap-10 whitespace-nowrap px-6 items-center"
          >
            {[...partners, ...partners].map((p, i) => (
              <span
                key={`${p}-${i}`}
                className="text-[var(--wm-ink)]/55 text-lg md:text-xl font-display font-semibold tracking-tight"
              >
                {p}
              </span>
            ))}
          </motion.div>
        </div>
      </section>
    </>
  )
}
