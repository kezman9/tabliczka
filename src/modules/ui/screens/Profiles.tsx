import { useState } from 'react'
import { totalStars } from '../../mastery'
import { changeAvatar, createProfile, deleteProfile, renameProfile, setActiveProfile, type Profile } from '../../profiles'
import { Avatar } from '../../profiles/avatars'
import { Brick, Card, IconButton, PolanaLink, Screen } from '../components/basics'
import { Dialog } from '../components/Dialog'
import { ProfileForm } from '../components/ProfileForm'
import { ImportButton, downloadProfiles } from '../components/transfer'
import { newId, useApp } from '../state/context'
import { go } from '../state/router'

export function Welcome() {
  const { setState, warning } = useApp()
  return (
    <main className="screen">
      <header className="flex items-center gap-2">
        <PolanaLink />
        <h1 className="text-3xl font-bold">Cześć! Kto się uczy?</h1>
      </header>
      {warning && <p role="alert" className="card font-semibold">{warning}</p>}
      <Card>
        <ProfileForm submitLabel="Zaczynamy" onSubmit={(name, avatarId) => setState((s) => createProfile(s, { id: newId(), name, avatarId, now: Date.now() }))} />
      </Card>
      <Card title="Masz już zapisane postępy?"><ImportButton /></Card>
    </main>
  )
}

function DeleteDialog({ profile, onClose }: { profile: Profile; onClose: () => void }) {
  const { setState } = useApp()
  return (
    <Dialog title={`Usunąć profil ${profile.name}?`} onClose={onClose}>
      <p>Znikną gwiazdki ({totalStars(profile.mastery)}), wyniki testów ({profile.history.length}) i ustawienia. Tego nie da się cofnąć.</p>
      <Brick icon="download" onClick={() => downloadProfiles([profile])}>Najpierw zapisz do pliku</Brick>
      <div className="grid grid-cols-2 gap-3">
        <Brick onClick={onClose}>Zostaw</Brick>
        <Brick tone="danger" icon="trash" onClick={() => { onClose(); setState((s) => deleteProfile(s, profile.id)) }}>Usuń</Brick>
      </div>
    </Dialog>
  )
}

export function Profiles() {
  const { state, setState } = useApp()
  const [editing, setEditing] = useState<Profile | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Profile | null>(null)

  return (
    <Screen title="Profile">
      <ul className="grid gap-3 lg:grid-cols-2">
        {state.profiles.map((p) => {
          const active = p.id === state.activeProfileId
          return (
            <li key={p.id} className="card !flex-row items-center !gap-1 !p-2" data-active={active}>
              <button type="button" className="profile-pick" aria-pressed={active}
                onClick={() => { setState((s) => setActiveProfile(s, p.id)); go('') }}>
                <Avatar id={p.avatarId} decorative />
                <span className="min-w-0">
                  <span className="line-clamp-2 text-xl leading-tight font-bold">{p.name}</span>
                  <span className="muted">Gwiazdki: {totalStars(p.mastery)}{active && <span className="block">Wybrany</span>}</span>
                </span>
              </button>
              <IconButton icon="edit" label={`Zmień profil ${p.name}`} onClick={() => setEditing(p)} />
              <IconButton icon="trash" label={`Usuń profil ${p.name}`} onClick={() => setDeleting(p)} />
            </li>
          )
        })}
      </ul>
      <Brick icon="plus" onClick={() => setEditing('new')}>Dodaj profil</Brick>
      {deleting && <DeleteDialog profile={deleting} onClose={() => setDeleting(null)} />}
      {editing && (
        <Dialog title={editing === 'new' ? 'Nowy profil' : 'Zmień profil'} onClose={() => setEditing(null)}>
          <ProfileForm
            {...(editing === 'new' ? {} : { name: editing.name, avatarId: editing.avatarId })}
            submitLabel="Zapisz"
            onSubmit={(name, avatarId) => {
              setState((s) =>
                editing === 'new'
                  ? createProfile(s, { id: newId(), name, avatarId, now: Date.now() })
                  : changeAvatar(renameProfile(s, editing.id, name), editing.id, avatarId),
              )
              setEditing(null)
            }}
          />
        </Dialog>
      )}
    </Screen>
  )
}
