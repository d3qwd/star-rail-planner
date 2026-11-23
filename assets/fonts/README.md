# Fonts

Place custom fonts here for the Star Rail theme.

## Required Fonts

The app uses these font families (defined in tailwind.config.js):

| Font Family | Weight | Filename | Usage |
|-------------|--------|----------|-------|
| HarmonyOS_Sans_SC_Bold | Bold | `HarmonyOS_Sans_SC_Bold.ttf` | Titles, headers, important text |
| HarmonyOS_Sans_SC_Medium | Medium | `HarmonyOS_Sans_SC_Medium.ttf` | UI text, buttons, labels |
| HarmonyOS_Sans_SC_Regular | Regular | `HarmonyOS_Sans_SC_Regular.ttf` | Body text, descriptions |
| JetBrains_Mono | Regular | `JetBrains_Mono_Regular.ttf` | Monospace (timers, codes, numbers) |

## Specifications
- Format: TTF or OTF
- Subset: Include Chinese characters (Simplified/Traditional), Latin, numbers, punctuation
- Recommended: Variable fonts if available

## Source
- HarmonyOS Sans SC: https://developer.harmonyos.com/cn/docs/documentation/doc-guides-V3/font-0000001473200749-V3
- JetBrains Mono: https://www.jetbrains.com/lp/mono/

## Fallback
If custom fonts are not provided, the app will use system fonts:
- iOS: San Francisco
- Android: Roboto
- Web: System UI stack

## Loading
Fonts are loaded via `expo-font` in `app/_layout.tsx`.
Add to `expo-font` plugin in `app.config.ts` if using custom fonts.