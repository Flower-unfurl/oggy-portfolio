export type ContentLocale = 'vi' | 'en'

type LocalizedBase = 'about' | 'stages' | 'gallery' | 'journal'

/** Tên collection theo ngôn ngữ, ví dụ ('gallery', 'en') -> 'gallery_en'. */
export function localeCollection<B extends LocalizedBase>(base: B, locale: string) {
  const safeLocale: ContentLocale = locale === 'en' ? 'en' : 'vi'
  return `${base}_${safeLocale}` as `${B}_${ContentLocale}`
}

/** Bỏ tiền tố ngôn ngữ khỏi đường dẫn: /en/gallery -> /gallery. */
export function stripLocalePrefix(path: string): string {
  return path.replace(/^\/en(?=\/|$)/, '') || '/'
}
