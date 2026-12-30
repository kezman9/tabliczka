import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'

// Granice modułów. Opis: docs/ARCHITECTURE.md
const allowed = {
  'math-engine': [],
  mastery: ['math-engine'],
  session: ['math-engine', 'mastery'],
  profiles: ['math-engine', 'mastery', 'session'],
  storage: ['math-engine', 'mastery', 'session', 'profiles'],
  audio: ['math-engine'],
  visualizers: ['math-engine'],
  ui: ['math-engine', 'mastery', 'session', 'profiles', 'storage', 'audio', 'visualizers'],
}
const modules = Object.keys(allowed)
const withReact = ['visualizers', 'ui']
const noReact = { regex: '^react(-dom)?(/|$)', message: 'Ten moduł nie zależy od Reacta.' }

const boundary = (name, { react }) => {
  const forbidden = modules.filter((m) => m !== name && !allowed[name].includes(m))
  const patterns = [
    {
      regex: `^(\\.\\./)+(${modules.filter((m) => m !== name).join('|')})/(?!avatars$)`,
      message: 'Importuj moduł tylko przez jego index.ts.',
    },
  ]
  if (forbidden.length)
    patterns.push({
      regex: `^(\\.\\./)+(${forbidden.join('|')})(/|$)`,
      message: `${name} nie może zależeć od tego modułu. Zobacz docs/ARCHITECTURE.md.`,
    })
  if (!react) patterns.push(noReact)
  return { 'no-restricted-imports': ['error', { patterns }] }
}

export default tseslint.config(
  { ignores: ['dist', 'dev-dist', 'coverage', 'node_modules', '.claude'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { files: ['scripts/**'], languageOptions: { globals: { console: 'readonly', URL: 'readonly', Buffer: 'readonly' } } },
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: { 'react-hooks/rules-of-hooks': 'error', 'react-hooks/exhaustive-deps': 'error' },
  },
  ...modules.map((m) => ({
    files: [`src/modules/${m}/**/*.{ts,tsx}`],
    rules: boundary(m, { react: withReact.includes(m) }),
  })),
  { files: ['src/modules/profiles/avatars/**'], rules: boundary('profiles', { react: true }) },
)
