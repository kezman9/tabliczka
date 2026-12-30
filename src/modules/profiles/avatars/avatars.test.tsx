import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { AVATARS } from '../catalog'
import { Avatar } from './index'

describe('awatary', () => {
  it('jest co najmniej 30 różnych rysunków i nazw', () => {
    const art = AVATARS.map((a) => renderToStaticMarkup(<Avatar id={a.id} decorative />))
    expect(new Set(art).size).toBe(AVATARS.length)
    expect(new Set(AVATARS.map((a) => a.name)).size).toBe(AVATARS.length)
    expect(AVATARS.length).toBeGreaterThanOrEqual(30)
  })
  it('ma nazwę dla czytnika ekranu', () => {
    expect(renderToStaticMarkup(<Avatar id="owl" />)).toContain('aria-label="Sowa"')
  })
})
