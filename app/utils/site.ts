/**
 * Thông tin cố định của chủ bảo tàng. Sửa ở đây, mọi trang tự cập nhật.
 * TODO(OggyKhang): điền email và file CV tiếng Anh thật.
 */
export const SITE = {
  name: 'Dương Phúc Khang',
  alias: 'OggyKhang',
  role: 'DevOps Engineer',
  focus: 'AWS · Terraform · CI/CD · Nuxt',
  motto: {
    en: 'Doomed to wither, they bloomed fearlessly.',
    vi: 'Dẫu biết sẽ úa tàn, hoa vẫn nở chẳng ngại ngần.',
  },
  email: 'hello@oggykhang.example',
  socials: [
    { key: 'github', label: 'GitHub', href: 'https://github.com/Flower-unfurl', icon: 'ph:github-logo-light' },
    { key: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/khang-d%C6%B0%C6%A1ng-ph%C3%BAc-921a64408/', icon: 'ph:linkedin-logo-light' },
  ],
  cv: {
    vi: '/cv/cv.pdf',
    en: '/cv/cv.pdf',
  },
} as const

export type SiteLocale = keyof typeof SITE.cv
