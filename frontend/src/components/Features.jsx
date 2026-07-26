const stories = [
  {
    id: 'mri',
    eyebrow: 'Risk Intelligence',
    title: '해상 리스크를\n수치로 읽습니다',
    desc: '뉴스·운임·물동량을 합쳐 MRI 5차원(G·D·F·V·P)으로 산출하고, 정상부터 위험까지 등급을 판정합니다. 호르무즈·홍해 같은 돌발 변수도 같은 기준으로 추적합니다.',
    media: { type: 'image', src: '/shipping.jpg', alt: '컨테이너선과 해상 물류' },
  },
  {
    id: 'warehouse',
    eyebrow: 'Shared Logistics',
    title: '리스크 다음엔\n공동물류 실행',
    desc: '등급에 맞춰 창고·ODCY와 A/B/C 보관 시나리오를 제시합니다. 거리 기반 추천은 MRI와 무관하게 모든 화주가 바로 이용할 수 있습니다.',
    media: { type: 'image', src: '/warehouse.jpg', alt: '물류 창고 내부' },
    reverse: true,
  },
  {
    id: 'routy',
    eyebrow: 'Dispatch',
    title: '배차까지\n한 흐름으로',
    desc: '선택한 시나리오를 루티(ROOUTY) 운송 지시로 넘깁니다. 감지에서 실행까지 위밋모빌리티 LIO 위에 연결된 하나의 운영 흐름입니다.',
    media: { type: 'video', src: '/truck.mp4', alt: '트럭 운송' },
  },
]

export default function Features() {
  return (
    <section id="features" className="bg-white">
      {stories.map((s, i) => (
        <article
          key={s.id}
          className={`border-t border-[var(--wm-line)] ${i === stories.length - 1 ? 'border-b' : ''}`}
        >
          <div
            className={`wm-container grid lg:grid-cols-2 gap-10 lg:gap-16 items-center py-16 md:py-24 ${
              s.reverse ? 'lg:[&>*:first-child]:order-2' : ''
            }`}
          >
            <div className="max-w-xl">
              <p className="wm-eyebrow mb-4">{s.eyebrow}</p>
              <h2 className="font-display text-3xl md:text-[2.6rem] font-bold text-[var(--wm-ink)] leading-[1.15] mb-5 whitespace-pre-line">
                {s.title}
              </h2>
              <p className="text-[var(--wm-muted)] text-base md:text-lg leading-relaxed">{s.desc}</p>
            </div>

            <div className="relative overflow-hidden rounded-sm aspect-[16/11] bg-[var(--wm-bg-soft)]">
              {s.media.type === 'video' ? (
                <video
                  className="absolute inset-0 h-full w-full object-cover"
                  src={s.media.src}
                  autoPlay
                  muted
                  loop
                  playsInline
                  aria-label={s.media.alt}
                />
              ) : (
                <img
                  src={s.media.src}
                  alt={s.media.alt}
                  className="absolute inset-0 h-full w-full object-cover"
                  loading="lazy"
                />
              )}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(180deg, transparent 55%, rgba(10,22,40,0.28) 100%)',
                }}
              />
            </div>
          </div>
        </article>
      ))}
    </section>
  )
}
