import { useEffect, useRef } from 'react'
import { ArrowRightIcon } from '@heroicons/react/24/solid'
import { gsap } from 'gsap'
import { BrandLogoOnDark } from './BrandLogo'

export default function Hero() {
  const rootRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.hero-bg', { scale: 1.06 }, { scale: 1, duration: 2.2, ease: 'power2.out' })
      gsap.from('.hero-anim', {
        y: 20,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'all',
      })
    }, rootRef)
    return () => ctx.revert()
  }, [])

  return (
    <section id="top" ref={rootRef} className="relative min-h-[100svh] flex items-center overflow-hidden bg-[var(--wm-navy)]">
      <div className="absolute inset-0">
        <img
          src="/hero.jpg"
          alt="Maritime logistics"
          className="hero-bg absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(8,14,32,0.9) 0%, rgba(10,22,40,0.72) 48%, rgba(10,22,40,0.4) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 55% 50% at 75% 45%, rgba(140,49,255,0.22) 0%, transparent 60%)',
          }}
        />
      </div>

      <div className="relative z-10 wm-container w-full pt-28 pb-20">
        <div className="max-w-3xl">
          <div className="hero-anim mb-8">
            <BrandLogoOnDark className="[&>span]:!text-lg md:[&>span]:!text-xl [&>svg]:!h-9 [&>svg]:!w-9" />
          </div>

          <p className="hero-anim mb-5 font-display text-[11px] font-bold tracking-[0.22em] uppercase text-[#a5f3fc]">
            LIO · Maritime Risk Platform
          </p>

          <h1 className="hero-anim font-display text-white text-[2.75rem] sm:text-5xl md:text-6xl lg:text-[4.5rem] font-bold leading-[1.08] mb-6">
            해상 리스크를 읽고,
            <br />
            <span className="text-gradient">공동물류로 이어갑니다</span>
          </h1>

          <p className="hero-anim text-white/75 text-base md:text-lg leading-relaxed max-w-xl mb-10">
            위밋모빌리티 LIO 기반 MRI로 호르무즈·홍해 등 돌발 변수를 수치화하고,
            창고·ODCY 시나리오와 루티(ROOUTY) 배차까지 한 흐름으로 연결하는
            해상 공급망 리스크 대응 플랫폼입니다.
          </p>

          <div className="hero-anim flex flex-wrap gap-3">
            <a href="#platform" className="wm-btn wm-btn-primary">
              플랫폼 보기
              <ArrowRightIcon className="h-4 w-4" />
            </a>
            <a href="#live" className="wm-btn wm-btn-ghost">
              실시간 MRI
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
