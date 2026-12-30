export type { AvatarId, AvatarInfo } from './catalog'
export { AVATARS, avatarName, isAvatarId } from './catalog'
export type { Profile, ProfilesState, Settings, Theme, VisualKind } from './profiles'
export {
  DEFAULT_SETTINGS,
  EMPTY_STATE,
  HISTORY_LIMIT,
  NAME_MAX,
  SPEECH_RATE,
  TEST_LENGTHS,
  THEMES,
  TIMER_SECONDS,
  VISUALS,
  activeProfile,
  addToHistory,
  changeAvatar,
  cleanName,
  createProfile,
  deleteProfile,
  isValidName,
  renameProfile,
  setActiveProfile,
  updateProfile,
} from './profiles'
