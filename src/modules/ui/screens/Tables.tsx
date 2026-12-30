import { useState } from 'react'
import {
  answerOf,
  factKey,
  factText,
  matrixFact,
  opSign,
  rangeValues,
  tableFact,
  type Fact,
  type Op,
  type Scope,
} from '../../math-engine'
import { MAX_STARS, starsOf } from '../../mastery'
import { Screen, Segmented, Stars } from '../components/basics'
import { FactDialog } from '../components/FactDialog'
import { OpToggle } from '../components/pickers'
import { useProfile } from '../state/context'

/** Mnożenie: wiersz × kolumna. Dzielenie: kolumna to dzielnik, a wiersz to wynik. */
function axes(op: Op, scope: Scope) {
  const tables = scope.mode === 'tables' && scope.tables.length > 0 ? scope.tables : null
  const rows = (op === 'mul' && tables) || rangeValues(scope.a)
  const cols = (op === 'div' && tables) || rangeValues(scope.b)
  return { rows, cols, tables: op === 'mul' ? rows : cols.filter((n) => n !== 0), others: op === 'mul' ? cols : rows }
}

function List({ onOpen }: { onOpen: (f: Fact) => void }) {
  const { op, mastery, settings: { scope } } = useProfile()
  const { tables, others } = axes(op, scope)
  const [chosen, setChosen] = useState<number | null>(null)
  const table = chosen !== null && tables.includes(chosen) ? chosen : tables[0]
  if (table === undefined) return <p>Nie można dzielić przez 0. Zmień zakres w Ustawieniach.</p>

  return (
    <div className="tables-list">
      <div role="group" aria-label="Wybierz tabliczkę" className="chips content-start">
        {tables.map((n) => (
          <button key={n} type="button" className="chip" aria-pressed={n === table} onClick={() => setChosen(n)}>
            {opSign(op)}{n}
          </button>
        ))}
      </div>
      <ul className="card !gap-0 !py-1">
        {others.map((n) => {
          const fact = tableFact(op, table, n)
          return (
            <li key={n}>
              <button type="button" className="row" onClick={() => onOpen(fact)}>
                <span className="text-2xl">{factText(fact)} = <b>{answerOf(fact)}</b></span>
                <Stars count={starsOf(mastery, fact)} />
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

const LEVELS = ['nowe', '1 gwiazdka', '2 gwiazdki', 'opanowane']

function Matrix({ onOpen }: { onOpen: (f: Fact) => void }) {
  const { op, mastery, settings: { scope } } = useProfile()
  const { rows, cols } = axes(op, scope)
  return (
    <div className="grid gap-3">
      <p className="muted">
        {op === 'mul' ? 'Wiersz razy kolumna.' : 'W polu jest liczba, którą dzielimy przez liczbę z góry. Wynik jest z lewej.'} Dotknij pola, żeby zobaczyć działanie.
      </p>
      <div className="matrix-scroll" tabIndex={0} role="region" aria-label="Tabela Pitagorasa">
        <table className="matrix">
          <thead>
            <tr>
              <th scope="col">{opSign(op)}</th>
              {cols.map((c) => <th key={c} scope="col">{c}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r}>
                <th scope="row">{r}</th>
                {cols.map((c) => {
                  const fact = matrixFact(op, r, c)
                  if (!fact) return <td key={c} aria-label="Nie dzielimy przez 0">–</td>
                  const stars = starsOf(mastery, fact)
                  return (
                    <td key={c}>
                      <button type="button" data-level={stars} aria-label={`${factText(fact)}, ${LEVELS[stars]}`} onClick={() => onOpen(fact)}>
                        {op === 'mul' ? answerOf(fact) : fact.a}
                        <span aria-hidden="true" className="pips">{'•'.repeat(stars)}</span>
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="legend" aria-label="Legenda">
        {LEVELS.map((name, level) => <li key={name}><span data-level={level}>{'•'.repeat(Math.min(level, MAX_STARS))}</span>{name}</li>)}
      </ul>
    </div>
  )
}

export function Tables() {
  const [view, setView] = useState<'list' | 'matrix'>('list')
  const [open, setOpen] = useState<Fact | null>(null)
  return (
    <Screen title="Tablice">
      <div className="grid gap-3 sm:grid-cols-2">
        <OpToggle />
        <Segmented label="Widok" value={view} onChange={setView}
          options={[{ value: 'list', label: 'Lista' }, { value: 'matrix', label: 'Tabela' }]} />
      </div>
      {view === 'list' ? <List onOpen={setOpen} /> : <Matrix onOpen={setOpen} />}
      {open && <FactDialog key={factKey(open)} fact={open} onClose={() => setOpen(null)} />}
    </Screen>
  )
}
