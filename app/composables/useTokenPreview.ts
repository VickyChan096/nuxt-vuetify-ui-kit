import projectThemeFile from '@/assets/vuetify.theme.json'
import projectTokensCss from '@/assets/css/tokens.css?raw'
import { useTheme } from 'vuetify'

type ThemeDefinition = { dark?: boolean; colors?: Record<string, string>; variables?: Record<string, string | number> }
type ThemeFile = { themes: Record<string, ThemeDefinition> }
type PreviewKind = 'css' | 'theme'

const STYLE_ID = 'token-preview-style'
const STORAGE_KEY = 'ui-kit:token-preview'

let originalThemes: Record<string, ThemeDefinition> | null = null

function cssTokenNames(css: string) {
  const names = new Set<string>()
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '')
  for (const [, selector = '', body = ''] of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const block = selector.replace(/[\s'"]+/g, '')
    for (const [, name] of body.matchAll(/(--[\w-]+)\s*:/g)) names.add(`${block} ${name}`)
  }
  return names
}

function themeTokenNames(file: ThemeFile) {
  const names = new Set<string>()
  for (const [theme, { colors = {}, variables = {} }] of Object.entries(file.themes ?? {})) {
    for (const name of Object.keys(colors)) names.add(`${theme}.colors ${name}`)
    for (const name of Object.keys(variables)) names.add(`${theme}.variables ${name}`)
  }
  return names
}

function checkNames(fileName: string, expected: Set<string>, uploaded: Set<string>) {
  const missing = [...expected].filter((name) => !uploaded.has(name))
  const extra = [...uploaded].filter((name) => !expected.has(name))
  if (!missing.length && !extra.length) return
  const lines = [`命名與專案的 ${fileName} 不同，未套用：`]
  if (missing.length) lines.push(`缺少 ${missing.length} 個：${missing.join('、')}`)
  if (extra.length) lines.push(`多出 ${extra.length} 個：${extra.join('、')}`)
  throw new Error(lines.join('\n'))
}

const projectCssNames = cssTokenNames(projectTokensCss)
const projectThemeNames = themeTokenNames(projectThemeFile as ThemeFile)

export function useTokenPreview() {
  const theme = useTheme()
  const tokensCss = useState<{ name: string; text: string } | null>('token-preview-css', () => null)
  const themeFile = useState<{ name: string; data: ThemeFile } | null>('token-preview-theme', () => null)
  const error = useState<string>('token-preview-error', () => '')

  function applyCss(text: string | null) {
    let style = document.getElementById(STYLE_ID)
    if (text == null) {
      style?.remove()
      return
    }
    if (!style) {
      style = document.createElement('style')
      style.id = STYLE_ID
    }
    style.textContent = text
    document.head.appendChild(style)
  }

  function applyTheme(data: ThemeFile | null) {
    const themes = theme.themes.value as Record<string, ThemeDefinition>
    originalThemes ??= structuredClone(toRaw(themes))
    for (const [name, original] of Object.entries(originalThemes)) {
      const preview = data?.themes[name]
      themes[name] = {
        ...original,
        colors: { ...original.colors, ...preview?.colors },
        variables: { ...original.variables, ...preview?.variables },
      }
    }
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ css: tokensCss.value, theme: themeFile.value }))
    } catch {
      // 無法儲存時只影響重新整理後的保留
    }
  }

  async function loadFiles(files: Iterable<File>) {
    const problems: string[] = []
    for (const file of files) {
      try {
        const text = await file.text()
        if (/\.css$/i.test(file.name)) {
          checkNames('tokens.css', projectCssNames, cssTokenNames(text))
          tokensCss.value = { name: file.name, text }
          applyCss(text)
        } else if (/\.json$/i.test(file.name)) {
          const data = JSON.parse(text) as ThemeFile
          checkNames('vuetify.theme.json', projectThemeNames, themeTokenNames(data))
          themeFile.value = { name: file.name, data }
          applyTheme(data)
        } else {
          throw new Error('只接受 .css 或 .json')
        }
      } catch (e) {
        problems.push(`${file.name}：${e instanceof Error ? e.message : String(e)}`)
      }
    }
    error.value = problems.join('\n')
    persist()
  }

  function reset(kind: PreviewKind) {
    if (kind === 'css') {
      tokensCss.value = null
      applyCss(null)
    } else {
      themeFile.value = null
      applyTheme(null)
    }
    persist()
  }

  function restore() {
    let saved: { css?: typeof tokensCss.value; theme?: typeof themeFile.value } | null
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    } catch {
      saved = null
    }
    tokensCss.value = saved?.css ?? null
    themeFile.value = saved?.theme ?? null
    applyCss(tokensCss.value?.text ?? null)
    applyTheme(themeFile.value?.data ?? null)
  }

  function onStorage(event: StorageEvent) {
    if (event.key === STORAGE_KEY || event.key === null) restore()
  }

  return { tokensCss, themeFile, error, loadFiles, reset, restore, onStorage }
}
