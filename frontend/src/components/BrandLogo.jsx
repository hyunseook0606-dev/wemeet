import { useId } from 'react'

/** Official wordmark for light backgrounds */
export function BrandLogo({ className = 'h-7', invert = false }) {
  return (
    <img
      src="/logo.svg"
      alt="Wemeet Mobility"
      className={className}
      style={invert ? { filter: 'brightness(0) invert(1)' } : undefined}
    />
  )
}

/** Dark-surface brand: keeps teal→purple mark + white wordmark */
export function BrandLogoOnDark({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <BrandMark size={28} />
      <span className="font-display text-[15px] font-semibold tracking-tight text-white">
        Wemeet Mobility
      </span>
    </span>
  )
}

export function BrandMark({ size = 32, className = '' }) {
  const uid = useId().replace(/:/g, '')
  const id = `wmGrad-${uid}`
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden
      className={className}
    >
      <path d="M16 32C24.8366 32 32 24.8366 32 16C32 7.16344 24.8366 0 16 0C7.16344 0 0 7.16344 0 16C0 24.8366 7.16344 32 16 32Z" fill={`url(#${id})`} />
      <path d="M25.9276 12.4752L20.0755 22.7811C20.0755 22.7811 20.0228 22.8913 19.8983 22.8913C19.7642 22.8913 19.7067 22.7763 19.7067 22.7763L13.8019 12.48C13.481 11.9101 13.6582 11.1678 14.2233 10.8613C14.98 10.4495 15.6457 11.0194 15.8037 11.2924L19.8695 18.4854L23.9354 11.2924C24.3377 10.5261 25.2476 10.7033 25.5158 10.8613C26.0665 11.187 26.2533 11.9149 25.9372 12.48L25.9276 12.4752ZM14.6687 16.9146C14.4005 16.7566 14.0892 16.7135 13.7923 16.7949C13.4954 16.8763 13.2464 17.0727 13.0883 17.3456L12.4275 18.471L8.06948 11.2971C7.91623 11.0242 7.28409 10.4447 6.48912 10.8661C5.92402 11.1678 5.75161 11.9197 6.06769 12.4848L12.2742 22.7811C12.2742 22.7811 12.3317 22.8865 12.4658 22.8865C12.5903 22.8865 12.643 22.7859 12.643 22.7859L15.0806 18.5285C15.4014 17.9634 15.2099 17.2403 14.6591 16.9098L14.6687 16.9146Z" fill="white" />
      <defs>
        <linearGradient id={id} x1="16" y1="-2.55" x2="16" y2="49.8" gradientUnits="userSpaceOnUse">
          <stop stopColor="#07E4D7" />
          <stop offset="0.62" stopColor="#8C31FF" />
        </linearGradient>
      </defs>
    </svg>
  )
}
