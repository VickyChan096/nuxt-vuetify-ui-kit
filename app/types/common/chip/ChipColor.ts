// Chip 可用的顏色，對應 tokens.css 的 --component-VChip-color-{color}-*
// 新增顏色：tokens 補上該色的 token 後，在這裡加一筆即可；BaseChip 的型別與範例頁的列都從這裡來
export const chipColors = ['green', 'blue', 'yellow', 'red', 'gray'] as const

export type ChipColor = (typeof chipColors)[number]
