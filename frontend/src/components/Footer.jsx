import { ArrowRightIcon, PhoneIcon } from '@heroicons/react/24/solid'
import { BrandLogo, BrandLogoOnDark } from './BrandLogo'

export default function Footer() {
  return (
    <>
      <section className="relative overflow-hidden py-24 md:py-28">
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(135deg, #0a1628 0%, #15102e 55%, #1a0b36 100%)' }}
        />
        <div
          className="absolute inset-0 opacity-50"
          style={{
            background:
              'radial-gradient(ellipse 55% 70% at 80% 30%, rgba(140,49,255,0.35) 0%, transparent 55%)',
          }}
        />
        <div className="wm-container relative z-10 text-center">
          <div className="mb-8 flex justify-center">
            <BrandLogoOnDark className="[&>span]:!text-lg [&>svg]:!h-8 [&>svg]:!w-8" />
          </div>
          <h2 className="font-display text-3xl md:text-5xl font-bold text-white leading-tight mb-5">
            스마트 물류를
            <br />
            지금 경험하세요
          </h2>
          <p className="text-white/65 text-lg max-w-xl mx-auto mb-10 leading-relaxed">
            바우처 사업을 통해 최대 2억원 지원을 받고
            위밋모빌리티 AI 물류 플랫폼을 도입할 수 있습니다.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <a href="mailto:sales@wemeetmobility.com" className="wm-btn wm-btn-primary">
              무료 도입 상담
              <ArrowRightIcon className="h-4 w-4" />
            </a>
            <a href="tel:15330441" className="wm-btn wm-btn-ghost">
              <PhoneIcon className="h-4 w-4" />
              1533-0441
            </a>
          </div>
        </div>
      </section>

      <footer className="bg-white border-t border-[var(--wm-line)] py-14">
        <div className="wm-container">
          <div className="grid md:grid-cols-4 gap-10 mb-12">
            <div className="md:col-span-2">
              <BrandLogo className="h-7 mb-4" />
              <p className="text-[var(--wm-muted)] text-sm leading-relaxed max-w-sm">
                고객의 물류 흐름을 데이터로 진단하고,
                AI 기반 전략으로 최적화하는 공동물류 플랫폼
              </p>
            </div>
            <div>
              <h4 className="font-display font-semibold text-[var(--wm-ink)] mb-3 text-sm">서비스</h4>
              <ul className="space-y-2 text-sm text-[var(--wm-muted)]">
                <li><a href="https://wemeetmobility.com/" className="hover:text-[var(--wm-brand)]">사업 소개</a></li>
                <li><a href="https://wemeetmobility.com/" className="hover:text-[var(--wm-brand)]">LIO 플랫폼</a></li>
                <li><a href="https://wemeetmobility.com/" className="hover:text-[var(--wm-brand)]">바우처 사업</a></li>
                <li><a href="https://wemeetmobility.com/" className="hover:text-[var(--wm-brand)]">루티(ROOUTY)</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-display font-semibold text-[var(--wm-ink)] mb-3 text-sm">연락처</h4>
              <ul className="space-y-2 text-sm text-[var(--wm-muted)]">
                <li>sales@wemeetmobility.com</li>
                <li>1533-0441</li>
                <li>서울 관악구 조원로 5-14, 4-6층</li>
              </ul>
            </div>
          </div>
          <div className="pt-6 border-t border-[var(--wm-line)] flex flex-col sm:flex-row gap-2 justify-between text-xs text-[var(--wm-muted)]">
            <p>© 2026 주식회사 위밋모빌리티 · 사업자등록번호 806-87-00694 · CEO 강귀선</p>
            <p>LIO · Maritime Risk Intelligence</p>
          </div>
        </div>
      </footer>
    </>
  )
}
