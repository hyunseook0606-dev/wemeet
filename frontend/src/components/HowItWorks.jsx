const steps = [
  {
    step: '01',
    title: '화주 정보 입력',
    desc: '화물·항로·납기·긴급 여부를 등록합니다.',
  },
  {
    step: '02',
    title: 'MRI 리스크 산출',
    desc: '뉴스·운임·기상을 합쳐 5차원 지수를 만듭니다.',
  },
  {
    step: '03',
    title: '시나리오·창고',
    desc: '유사사례와 A/B/C 비용, 창고·ODCY를 제시합니다.',
  },
  {
    step: '04',
    title: '루티 배차 연동',
    desc: '운송 지시를 생성해 현장 배차로 넘깁니다.',
  },
]

export default function HowItWorks() {
  return (
    <section id="howitworks" className="relative overflow-hidden py-24 md:py-32">
      <div className="absolute inset-0">
        <img src="/hero.jpg" alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-[rgba(8,14,32,0.82)]" />
      </div>

      <div className="wm-container relative z-10">
        <div className="max-w-2xl mb-14">
          <p className="mb-4 font-display text-[11px] font-bold tracking-[0.22em] uppercase text-[#a5f3fc]">
            Process
          </p>
          <h2 className="font-display text-3xl md:text-[2.75rem] font-bold text-white leading-[1.15] mb-4">
            감지에서 배차까지
            <br />
            네 단계
          </h2>
          <p className="text-white/65 text-lg leading-relaxed">
            플랫폼이 맥락을 정리하고, 화주가 최종 결정합니다.
          </p>
        </div>

        <ol className="grid md:grid-cols-2 xl:grid-cols-4 gap-px bg-white/10 border border-white/10">
          {steps.map((s) => (
            <li key={s.step} className="bg-[rgba(10,22,40,0.55)] backdrop-blur-sm p-7 md:p-8">
              <span className="font-display text-sm font-bold text-[#07E4D7]">{s.step}</span>
              <h3 className="font-display text-xl font-semibold text-white mt-8 mb-3">{s.title}</h3>
              <p className="text-white/60 text-sm leading-relaxed">{s.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
