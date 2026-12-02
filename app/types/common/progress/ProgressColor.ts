// 進度條可用的顏色，對應 tokens.css 的 --component-VProgressCircular-color-{color}-*、--component-VProgressLinear-color-{color}-*
// 新增顏色：tokens 補上該色的 token 後，在這裡加一筆即可；有軌道底色（bg-color）token 的顏色另外加進 progressColorsWithBg
export const progressColors = ['primary', 'white'] as const
export const progressColorsWithBg: readonly ProgressColor[] = ['white']

export type ProgressColor = (typeof progressColors)[number]
