import { useId, useState } from 'react'
import { AVATARS, NAME_MAX, isValidName, type AvatarId } from '../../profiles'
import { Avatar } from '../../profiles/avatars'
import { Brick } from './basics'

export interface ProfileFormProps {
  name?: string
  avatarId?: AvatarId
  submitLabel: string
  onSubmit: (name: string, avatarId: AvatarId) => void
}

export function ProfileForm({ name: initialName = '', avatarId: initialAvatar = 'cat', submitLabel, onSubmit }: ProfileFormProps) {
  const [name, setName] = useState(initialName)
  const [avatarId, setAvatarId] = useState<AvatarId>(initialAvatar)
  const [error, setError] = useState('')
  const errorId = useId()

  return (
    <form
      className="grid gap-4"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        if (isValidName(name)) onSubmit(name, avatarId)
        else setError(`Wpisz imię. Może mieć do ${NAME_MAX} znaków.`)
      }}
    >
      <label className="grid gap-1">
        <span className="font-semibold">Imię</span>
        <input
          type="text"
          value={name}
          maxLength={NAME_MAX}
          autoComplete="off"
          aria-describedby={errorId}
          aria-invalid={error !== ''}
          onChange={(e) => {
            setName(e.target.value)
            setError('')
          }}
        />
      </label>
      <p id={errorId} aria-live="polite" className="font-semibold empty:hidden">{error}</p>
      <div role="group" aria-label="Zwierzątko" className="avatar-grid">
        {AVATARS.map((a) => (
          <button key={a.id} type="button" className="avatar-option" aria-pressed={a.id === avatarId} aria-label={a.name} title={a.name} onClick={() => setAvatarId(a.id)}>
            <Avatar id={a.id} decorative />
          </button>
        ))}
      </div>
      <Brick tone="star" type="submit">{submitLabel}</Brick>
    </form>
  )
}
