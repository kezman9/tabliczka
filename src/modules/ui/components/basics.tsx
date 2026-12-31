import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { MAX_STARS } from '../../mastery'
import { go } from '../state/router'
import { Icon, type IconName } from './Icon'

type Tone = 'plain' | 'op' | 'star' | 'danger'

interface BrickProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: Tone
  icon?: IconName
}

export function Brick({ tone = 'plain', icon, children, className = '', ...rest }: BrickProps) {
  return (
    <button type="button" className={`brick brick-${tone} ${className}`} {...rest}>
      {icon && <Icon name={icon} />}
      {children}
    </button>
  )
}

export function IconButton({ icon, label, ...rest }: { icon: IconName; label: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className="icon-button" aria-label={label} title={label} {...rest}>
      <Icon name={icon} size={28} />
    </button>
  )
}

/** Wyjście do Polany, wspólnej strony z grami. Tylko na ekranie startowym. */
export function PolanaLink() {
  return (
    <a href="https://kezman9.github.io/" className="icon-button" aria-label="Wróć do Polany" title="Wróć do Polany">
      <Icon name="home" size={28} />
    </a>
  )
}

const starWord = (n: number) => (n === 1 ? 'gwiazdka' : n >= 2 && n <= 4 ? 'gwiazdki' : 'gwiazdek')

export function Stars({ count }: { count: number }) {
  return (
    <span className="stars" role="img" aria-label={`${count} ${starWord(count)} z ${MAX_STARS}`}>
      {Array.from({ length: MAX_STARS }, (_, i) => (
        <svg key={i} viewBox="0 0 24 24" width="22" height="22" className={i < count ? 'star-on' : 'star-off'} aria-hidden="true">
          <path d="M12 2.500l2.900 6.100 6.600.9-4.800 4.700 1.200 6.700L12 17.700l-5.900 3.200 1.200-6.700L2.500 9.500l6.600-.9z" />
        </svg>
      ))}
    </span>
  )
}

export function ProgressBar({ percent, label }: { percent: number; label: string }) {
  return (
    <div className="bar" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
      <i style={{ width: `${percent}%` }} />
    </div>
  )
}

export function Segmented<T extends string | number>({ label, value, options, onChange }: {
  label: string
  value: T
  options: readonly { value: T; label: ReactNode }[]
  onChange: (value: T) => void
}) {
  return (
    <div role="group" aria-label={label} className="segmented">
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Switch({ label, hint, checked, onChange }: {
  label: string
  hint?: string
  checked: boolean
  onChange: (on: boolean) => void
}) {
  return (
    <label className="switch">
      <span>
        <span className="font-semibold">{label}</span>
        {hint && <span className="muted block">{hint}</span>}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  )
}

export function Card({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="card">
      {title && <h2 className="text-xl font-bold">{title}</h2>}
      {children}
    </section>
  )
}

export function Screen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="screen">
      <header className="flex items-center gap-2">
        <IconButton icon="back" label="Wróć na start" onClick={() => go('')} />
        <h1 className="text-2xl font-bold">{title}</h1>
      </header>
      {children}
    </main>
  )
}
