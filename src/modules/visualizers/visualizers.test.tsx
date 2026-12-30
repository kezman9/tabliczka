import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { Fact } from '../math-engine'
import { Visual, type VisualType } from './index'

const mul = (a: number, b: number): Fact => ({ op: 'mul', a, b })
const div = (a: number, b: number): Fact => ({ op: 'div', a, b })
const html = (fact: Fact, type: VisualType) => renderToStaticMarkup(<Visual fact={fact} type={type} />)
const units = (fact: Fact, type: VisualType) => html(fact, type).split('data-unit').length - 1

describe('wizualizacje', () => {
  it.each(['cubes', 'array', 'groups'] as const)('%s ma tyle elementów, ile wynosi całość', (type) => {
    expect(units(mul(7, 8), type)).toBe(56)
    expect(units(mul(1, 1), type)).toBe(1)
    expect(units(div(24, 6), type)).toBe(24)
  })
  it('oś ma tyle skoków, ile razy bierzemy liczbę', () => {
    expect(units(mul(7, 8), 'line')).toBe(7)
    expect(units(div(24, 6), 'line')).toBe(4)
  })
  it('opisuje podział na równe części', () => {
    expect(html(div(24, 6), 'cubes')).toContain('24 podzielone na równe części: 6, w każdej 4')
  })
  it('zero zastępuje zdaniem', () => {
    for (const type of ['cubes', 'array', 'groups', 'line'] as const) {
      expect(html(mul(0, 5), type)).toContain('Zero razy')
      expect(html(mul(5, 0), type)).toContain('puste')
      expect(html(div(0, 5), type)).toContain('dzielić')
    }
  })
  it('duży wynik pokazuje jako siatkę', () => {
    expect(html(mul(12, 12), 'cubes')).toBe(html(mul(12, 12), 'array'))
    expect(units(mul(20, 20), 'groups')).toBe(400)
  })
})
