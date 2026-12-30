import { useRef, useState, type ChangeEvent } from 'react'
import type { Profile } from '../../profiles'
import { Avatar } from '../../profiles/avatars'
import {
  MAX_FILE_BYTES,
  buildExport,
  exportFileName,
  parseImport,
  previewImport,
  type ExportFile,
  type ImportMode,
} from '../../storage'
import { useApp } from '../state/context'
import { Brick } from './basics'
import { Dialog } from './Dialog'

export function downloadProfiles(profiles: Profile[]) {
  const now = new Date()
  const url = URL.createObjectURL(new Blob([buildExport(profiles, now.getTime())], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = exportFileName(now)
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

function ImportPreview({ file, onClose, onDone }: { file: ExportFile; onClose: () => void; onDone: (message: string) => void }) {
  const { state, importFile } = useApp()
  const [confirmReplace, setConfirmReplace] = useState(false)
  const run = (mode: ImportMode) =>
    onDone(importFile(file, mode) ? 'Postępy zostały wczytane.' : 'Nie udało się zrobić kopii, więc nic nie zmieniono.')

  return (
    <Dialog title="Co jest w pliku" onClose={onClose}>
      <p className="muted">Zapisany {new Date(file.exportedAt).toLocaleString('pl-PL', { dateStyle: 'long', timeStyle: 'short' })}</p>
      <ul className="grid gap-3">
        {previewImport(state, file).map((item) => (
          <li key={item.id} className="flex items-center gap-3">
            <Avatar id={item.avatarId} size={48} decorative />
            <span>
              <span className="block font-semibold">{item.name}</span>
              <span className="muted">
                {item.starsNow === null
                  ? `Nowy profil, gwiazdki: ${item.starsInFile}`
                  : `Gwiazdki teraz: ${item.starsNow}, w pliku: ${item.starsInFile}, po scaleniu: ${item.starsAfterMerge}`}
              </span>
            </span>
          </li>
        ))}
      </ul>
      {confirmReplace ? (
        <>
          <p className="font-semibold">Wszystkie obecne profile ({state.profiles.length}) znikną, a w ich miejsce wejdą profile z pliku.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Brick onClick={() => setConfirmReplace(false)}>Wróć</Brick>
            <Brick tone="danger" onClick={() => run('replace')}>Zastąp wszystko</Brick>
          </div>
        </>
      ) : (
        <>
          <Brick tone="op" onClick={() => run('merge')}>Scal z obecnymi</Brick>
          {state.profiles.length > 0 && <Brick onClick={() => setConfirmReplace(true)}>Zastąp obecne…</Brick>}
          <p className="muted">Scalanie zostawia nowszy wynik każdego działania. Import można potem cofnąć w Ustawieniach.</p>
        </>
      )}
    </Dialog>
  )
}

export function ImportButton() {
  const input = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<ExportFile | null>(null)
  const [message, setMessage] = useState('')

  const read = async (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0]
    event.target.value = ''
    if (!chosen) return
    setMessage('')
    if (chosen.size > MAX_FILE_BYTES) return setMessage('Plik jest za duży.')
    try {
      const result = parseImport(await chosen.text())
      if (result.ok) setFile(result.file)
      else setMessage(result.reason)
    } catch {
      setMessage('Nie udało się odczytać pliku.')
    }
  }

  return (
    <div className="grid gap-2">
      <Brick icon="upload" onClick={() => input.current?.click()}>Wczytaj z pliku</Brick>
      <input ref={input} type="file" accept="application/json,.json" aria-label="Plik z postępami" className="hidden" onChange={read} />
      <p aria-live="polite" className="font-semibold empty:hidden">{message}</p>
      {file && (
        <ImportPreview file={file} onClose={() => setFile(null)} onDone={(text) => { setFile(null); setMessage(text) }} />
      )}
    </div>
  )
}
