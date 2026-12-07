import type { RoomKey } from './rooms'

export type PaintingKey = 'white-peacock' | 'swan-hands' | 'weenix' | 'savrasov' | 'swan-peacock'

export type PaintingLicense = 'public-domain' | 'permission'

export interface Painting {
  src: string
  /** Bản làm mờ sẵn, sinh bởi `npm run paintings:blur`. */
  blurSrc: string
  /** Tỉ lệ rộng / cao của ảnh gốc. */
  aspect: number
  artist: string
  license: PaintingLicense
}

/**
 * Nguồn duy nhất của tranh và tác giả (plan/07).
 * TODO(OggyKhang): bổ sung tên tác giả của `swan-hands`.
 */
export const PAINTINGS: Record<PaintingKey, Painting> = {
  'white-peacock': {
    src: '/paintings/white-peacock.webp',
    blurSrc: '/paintings/blur/white-peacock.webp',
    aspect: 800 / 1000,
    artist: 'Giulia Valente',
    license: 'permission',
  },
  'swan-hands': {
    src: '/paintings/swan-hands.webp',
    blurSrc: '/paintings/blur/swan-hands.webp',
    aspect: 1,
    artist: '—',
    license: 'permission',
  },
  'weenix': {
    src: '/paintings/weenix-still-life.webp',
    blurSrc: '/paintings/blur/weenix-still-life.webp',
    aspect: 1200 / 1203,
    artist: 'Jan Weenix',
    license: 'public-domain',
  },
  'savrasov': {
    src: '/paintings/Krimsly-bridge-in-inclement-weather-Savrasov.jpg',
    blurSrc: '/paintings/blur/Krimsly-bridge-in-inclement-weather-Savrasov.webp',
    aspect: 1000 / 750,
    artist: 'Alexei Savrasov',
    license: 'public-domain',
  },
  'swan-peacock': {
    src: '/paintings/swan-peacock.jpg',
    blurSrc: '/paintings/blur/swan-peacock.webp',
    aspect: 800 / 543,
    artist: 'Melchior d’Hondecoeter',
    license: 'public-domain',
  },
}

export interface PanStop {
  /** Dịch ngang theo % cho Panoramic Camera Pan. */
  x: number
  /** Dịch dọc theo % cho Panoramic Camera Pan. */
  y: number
  /** Độ phóng ống kính (>= 1.14 để lia mượt không hở viền). */
  scale: number
}

export interface Backdrop {
  painting: PaintingKey
  /** Dùng bản đã làm mờ sẵn trong public/paintings/blur/*.webp thay cho ảnh gốc. */
  useBlur?: boolean
  /** Tiêu điểm gốc theo CSS object-position. */
  focus: string
  tone: 'warm' | 'mono'
  /** Phía phủ bóng sâu hơn để bảo vệ độ tương phản chữ. */
  veilSide: 'left' | 'right' | 'center'
  /** Lộ trình ống kính lia qua bức tranh tương ứng từng slide trong Cánh. */
  panTrack: readonly PanStop[]
}

/** Nền tranh hội họa Panoramic Camera Pan cho 4 cánh bảo tàng. */
export const BACKDROPS: Record<RoomKey, Backdrop> = {
  portrait: {
    painting: 'white-peacock',
    focus: '70% 44%',
    tone: 'warm',
    veilSide: 'left',
    panTrack: [
      { x: 3.0, y: 4.0, scale: 1.16 },
      { x: 0.5, y: 0.5, scale: 1.15 },
      { x: -2.2, y: -2.5, scale: 1.17 },
      { x: -4.0, y: -4.5, scale: 1.19 },
    ],
  },
  stage: {
    painting: 'swan-peacock',
    useBlur: true,
    focus: '50% 0%',
    tone: 'warm',
    veilSide: 'center',
    panTrack: [
      { x: 1.0, y: 2.8, scale: 1.06 },
      { x: -1.2, y: 1.8, scale: 1.08 },
    ],
  },
  gallery: {
    painting: 'weenix',
    focus: '26% 45%',
    tone: 'warm',
    veilSide: 'right',
    panTrack: [
      { x: -3.2, y: 2.8, scale: 1.15 },
      { x: 3.4, y: -3.2, scale: 1.19 },
    ],
  },
  archive: {
    painting: 'swan-hands',
    focus: '68% 46%',
    tone: 'mono',
    veilSide: 'left',
    panTrack: [
      { x: 3.2, y: 3.5, scale: 1.16 },
      { x: -1.5, y: -1.0, scale: 1.15 },
      { x: -3.5, y: -3.5, scale: 1.18 },
    ],
  },
}
