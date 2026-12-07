import type { EngravingVariant } from '~/types/museum'

export interface EngravingFrameMeta {
  src: string
  aspect: number
  singleUseRoom?: string
  /** Tỉ lệ lùi mép phần lòng tranh tính theo % khung (chỉ áp dụng cho khung bao trọn). */
  inset?: {
    top: string
    right: string
    bottom: string
    left: string
  }
}

/**
 * Bộ 5 khung khắc cổ điển đã tách nền trong suốt (`npm run frames:process`).
 * Khung 1 (baroque) và Khung 2 (gothic) chỉ được sử dụng duy nhất 1 lần trên toàn site.
 */
export const ENGRAVING_FRAMES: Record<EngravingVariant, EngravingFrameMeta> = {
  baroque: {
    src: '/picture-frame/processed/1.webp',
    aspect: 1000 / 1500,
    singleUseRoom: 'vestibule-hero',
    inset: { top: '12%', right: '9.5%', bottom: '7.5%', left: '9.5%' },
  },
  gothic: {
    src: '/picture-frame/processed/2.webp',
    aspect: 736 / 882,
    singleUseRoom: 'gallery-flagship',
    inset: { top: '17%', right: '20.5%', bottom: '11.5%', left: '20.5%' },
  },
  dragon: {
    src: '/picture-frame/processed/3.webp',
    aspect: 344 / 485,
  },
  vine: {
    src: '/picture-frame/processed/4.webp',
    aspect: 795 / 880,
  },
  floral: {
    src: '/picture-frame/processed/5.webp',
    aspect: 482 / 626,
  },
  rose: {
    src: '/picture-frame/processed/6.webp',
    aspect: 340 / 500,
  },
  seraph: {
    src: '/picture-frame/processed/7.webp',
    aspect: 494 / 668,
  },
}

export interface MediaSpecimenMeta {
  slotId: string
  kind: 'portrait' | 'video' | 'screenshot'
  /** Điền đường dẫn ảnh/video thật vào đây khi OggyKhang sẵn sàng thay thế mẫu. */
  src?: string
  /** Ảnh nền gợi ý hiển thị trong lúc giữ chỗ. */
  fallbackPainting: string
}

/**
 * Danh sách khung mẫu để OggyKhang dễ dàng thay ảnh chân dung / video demo cá nhân sau này.
 */
export const SAMPLE_MEDIA_SLOTS: Record<string, MediaSpecimenMeta> = {
  portraitHero: {
    slotId: 'portrait-hero',
    kind: 'portrait',
    src: '/i-portrait/dpk.jpg',
    fallbackPainting: '/paintings/white-peacock.webp',
  },
  portraitSelf: {
    slotId: 'portrait-self',
    kind: 'portrait',
    src: '/i-portrait/dpk1.jpg',
    fallbackPainting: '/paintings/swan-hands.webp',
  },
  workPipelineVideo: {
    slotId: 'work-pipeline-demo',
    kind: 'video',
    src: undefined,
    fallbackPainting: '/paintings/savrasov-storm.png',
  },
  workCarteraPreview: {
    slotId: 'work-cartera-preview',
    kind: 'screenshot',
    src: undefined,
    fallbackPainting: '/paintings/white-peacock.webp',
  },
}
