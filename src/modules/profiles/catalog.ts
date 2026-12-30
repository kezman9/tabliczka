export interface AvatarInfo {
  id: string
  name: string
}

/** Kolejność jest kolejnością w wyborze awatara. Rysunki: avatars/. */
export const AVATARS = [
  { id: 'cat', name: 'Kot' },
  { id: 'dog', name: 'Pies' },
  { id: 'fox', name: 'Lis' },
  { id: 'wolf', name: 'Wilk' },
  { id: 'bear', name: 'Niedźwiedź' },
  { id: 'panda', name: 'Panda' },
  { id: 'koala', name: 'Koala' },
  { id: 'lion', name: 'Lew' },
  { id: 'tiger', name: 'Tygrys' },
  { id: 'rabbit', name: 'Królik' },
  { id: 'mouse', name: 'Mysz' },
  { id: 'hamster', name: 'Chomik' },
  { id: 'monkey', name: 'Małpa' },
  { id: 'elephant', name: 'Słoń' },
  { id: 'giraffe', name: 'Żyrafa' },
  { id: 'zebra', name: 'Zebra' },
  { id: 'cow', name: 'Krowa' },
  { id: 'pig', name: 'Świnka' },
  { id: 'sheep', name: 'Owca' },
  { id: 'horse', name: 'Koń' },
  { id: 'deer', name: 'Jeleń' },
  { id: 'hedgehog', name: 'Jeż' },
  { id: 'raccoon', name: 'Szop' },
  { id: 'frog', name: 'Żaba' },
  { id: 'crocodile', name: 'Krokodyl' },
  { id: 'turtle', name: 'Żółw' },
  { id: 'penguin', name: 'Pingwin' },
  { id: 'owl', name: 'Sowa' },
  { id: 'chick', name: 'Kurczak' },
  { id: 'duck', name: 'Kaczka' },
  { id: 'octopus', name: 'Ośmiornica' },
  { id: 'shark', name: 'Rekin' },
] as const satisfies readonly AvatarInfo[]

export type AvatarId = (typeof AVATARS)[number]['id']

export const isAvatarId = (value: unknown): value is AvatarId =>
  AVATARS.some((avatar) => avatar.id === value)

export const avatarName = (id: AvatarId): string => AVATARS.find((a) => a.id === id)!.name
