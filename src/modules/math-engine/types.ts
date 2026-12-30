export type Op = 'mul' | 'div'

/** Mnożenie: a × b. Dzielenie: a ÷ b, gdzie a to dzielna, a b to dzielnik. */
export interface Fact {
  op: Op
  a: number
  b: number
}

export interface Range {
  from: number
  to: number
}

/**
 * range: mnożenie bierze a z A i b z B; dzielenie bierze wynik z A i dzielnik z B.
 * tables: ×7 to 7×n (n z B), ÷7 to (7n)÷7 (n z A).
 */
export interface Scope {
  mode: 'range' | 'tables'
  a: Range
  b: Range
  tables: number[]
}

export type Rng = () => number
