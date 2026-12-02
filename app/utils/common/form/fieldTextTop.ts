// Vuetify 欄位內輸入文字的上緣（--v-input-padding-top + --v-field-padding-top），行內標籤、單位用來對齊輸入文字
// underlined 固定 compact（fieldDensity），與 outlined compact 同為 8px
const fieldTextTops = { compact: '8px', comfortable: '12px', default: '16px' }

type Variant = 'outlined' | 'underlined'
type Density = 'compact' | 'comfortable' | 'default'

// underlined 固定使用 compact
export function fieldDensity(variant: Variant, density: Density): Density {
  return variant === 'underlined' ? 'compact' : density
}

export function fieldTextTop(variant: Variant, density: Density) {
  return fieldTextTops[fieldDensity(variant, density)]
}
