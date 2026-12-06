// Font for the 3D text labels (drei <Text>). Without one, the text library
// downloads fallback fonts from cdn.jsdelivr.net at runtime; a file served
// from this site keeps visitors' requests here. (.woff: the 3D text can't read woff2.)
import interSemiBold from '@fontsource/inter/files/inter-latin-600-normal.woff?url'

export const TEXT_FONT = interSemiBold
