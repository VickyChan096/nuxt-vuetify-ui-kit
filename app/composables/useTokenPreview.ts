import { useTheme } from 'vuetify'

/**
 * 執行期預覽設計 token：
 * - tokens.css → 注入一個 <style>，放在 <head> 最後，蓋過打包進來的 tokens.css
 * - vuetify.theme.json → 直接改寫 Vuetify 的響應式主題（colors / variables）
 * 只影響目前這個瀏覽器分頁，不會改到專案檔案；重新整理後仍會保留（存在 localStorage），按「重設」即還原。
 */

type ThemeDefinition = { dark?: boolean; colors?: Record<string, string>; variables?: Record<string, string | number> }
type ThemeFile = { defaultTheme?: string; themes: Record<string, ThemeDefinition> }

const STYLE_ID = 'token-preview-style'
const STORAGE_KEY = 'ui-kit:token-preview'

let originalThemes: Record<string, ThemeDefinition> | null = null

function safeStorage<T>(fn: () => T): T | undefined {
  try {
    return fn()
  } catch {
    return undefined
  }
}

export function useTokenPreview() {
  const theme = useTheme()
  const tokensCss = useState<{ name: string; text: string } | null>('token-preview-css', () => null)
  const themeFile = useState<{ name: string; data: ThemeFile } | null>('token-preview-theme', () => null)
  const error = useState<string>('token-preview-error', () => '')

  function snapshotOriginal() {
    if (!originalThemes) originalThemes = structuredClone(toRaw(theme.themes.value)) as Record<string, ThemeDefinition>
  }

  function applyCss(text: string | null) {
    let style = document.getElementById(STYLE_ID) as HTMLStyleElement | null
    if (text == null) {
      style?.remove()
      return
    }
    if (!style) {
      style = document.createElement('style')
      style.id = STYLE_ID
    }
    style.textContent = text
    // 每次都移到 <head> 最後，確保順序在所有打包樣式之後
    document.head.appendChild(style)
  }

  function applyTheme(data: ThemeFile | null) {
    snapshotOriginal()
    const themes = theme.themes.value as Record<string, ThemeDefinition>
    // 先還原，避免上一份檔案多出來的值殘留
    for (const [name, original] of Object.entries(originalThemes!)) {
      themes[name] = structuredClone(original)
    }
    for (const name of Object.keys(themes)) {
      if (!(name in originalThemes!)) Reflect.deleteProperty(themes, name)
    }
    if (!data) return

    for (const [name, def] of Object.entries(data.themes)) {
      const target = (themes[name] ??= { dark: Boolean(def.dark), colors: {}, variables: {} })
      if (def.dark !== undefined) target.dark = def.dark
      target.colors = { ...target.colors, ...def.colors }
      target.variables = { ...target.variables, ...def.variables }
    }
    if (!(theme.name.value in themes)) theme.change(data.defaultTheme ?? Object.keys(data.themes)[0]!)
  }

  function persist() {
    safeStorage(() =>
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ css: tokensCss.value, theme: themeFile.value }))
    )
  }

  function parseTheme(text: string): ThemeFile {
    const data = JSON.parse(text) as Partial<ThemeFile>
    if (!data || typeof data.themes !== 'object' || data.themes === null) {
      throw new Error('找不到 "themes" 欄位，請確認是 vuetify.theme.json 格式')
    }
    return data as ThemeFile
  }

  async function loadFiles(files: Iterable<File>) {
    error.value = ''
    const problems: string[] = []
    for (const file of files) {
      const name = file.name.toLowerCase()
      try {
        if (name.endsWith('.css')) {
          const text = await file.text()
          if (!/--[\w-]+\s*:/.test(text)) throw new Error('檔案裡沒有任何 CSS 變數')
          tokensCss.value = { name: file.name, text }
          applyCss(text)
        } else if (name.endsWith('.json')) {
          const data = parseTheme(await file.text())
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

  function reset(kind: 'css' | 'theme' | 'all' = 'all') {
    if (kind !== 'theme') {
      tokensCss.value = null
      applyCss(null)
    }
    if (kind !== 'css') {
      themeFile.value = null
      applyTheme(null)
    }
    error.value = ''
    persist()
  }

  /**
   * 依 localStorage 同步預覽（只在 client 呼叫）：頁面載入時，以及其他分頁改動預覽時。
   * 沒存的項目會還原成專案原本的值。
   */
  function restore() {
    snapshotOriginal()
    const saved = safeStorage(() => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null'))
    tokensCss.value = saved?.css?.text ? saved.css : null
    applyCss(tokensCss.value?.text ?? null)
    themeFile.value = saved?.theme?.data ? saved.theme : null
    applyTheme(themeFile.value?.data ?? null)
  }

  /** 其他分頁改了預覽時，這個分頁跟著同步 */
  function onStorage(event: StorageEvent) {
    if (event.key === STORAGE_KEY || event.key === null) restore()
  }

  const isActive = computed(() => Boolean(tokensCss.value || themeFile.value))

  return { tokensCss, themeFile, error, isActive, loadFiles, reset, restore, onStorage }
}
