const fieldTextTops = { compact: '8px', comfortable: '12px', default: '16px' }

type Variant = 'outlined' | 'underlined'
type Density = 'compact' | 'comfortable' | 'default'

export function fieldDensity(variant: Variant, density: Density): Density {
  return variant === 'underlined' ? 'compact' : density
}

export function fieldTextTop(variant: Variant, density: Density) {
  return fieldTextTops[fieldDensity(variant, density)]
}
