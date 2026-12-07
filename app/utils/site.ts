/**
 * Thông tin cố định của chủ bảo tàng. Sửa ở đây, mọi trang tự cập nhật.
 * TODO(OggyKhang): điền email, GitHub, LinkedIn và file CV thật.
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
    { key: 'github', label: 'GitHub', href: 'https://github.com/', icon: 'ph:github-logo-light' },
    { key: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/', icon: 'ph:linkedin-logo-light' },
  ],
  cv: {
    vi: '/cv/oggykhang-cv-vi.pdf',
    en: '/cv/oggykhang-cv-en.pdf',
  },
} as const

export type SiteLocale = keyof typeof SITE.cv
