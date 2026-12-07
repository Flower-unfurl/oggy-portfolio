import type { Atmosphere } from '~/types/museum'
import type { PaintingKey } from './paintings'

export type RoomKey
  = | 'portrait'
    | 'stage'
    | 'gallery'
    | 'archive'

export interface FloorplanBox {
  x: number
  y: number
  w: number
  h: number
}

export interface Room {
  key: RoomKey
  /** Đường dẫn chưa có tiền tố ngôn ngữ. */
  path: string
  /** Số La Mã trên header chính. */
  numeral: string
  /** Mã cánh hiển thị trên sơ đồ bảo tàng và thanh dẫn lối. */
  wingCode: string
  /** Chiều sâu ánh sáng trong hệ Dark Obsidian Gallery. */
  atmosphere: Atmosphere
  /** Tranh đại diện cho nền Panoramic Pan và Sơ đồ bảo tàng. */
  painting: PaintingKey
  /** Tọa độ hình học tứ phương đối xứng trên sơ đồ SVG 640x400. */
  floorplan: FloorplanBox
}

/** Nguồn duy nhất của 4 cánh bảo tàng đối xứng v4 (Tiền sảnh gộp vào I · Chân dung). */
export const ROOMS: readonly Room[] = [
  {
    key: 'portrait',
    path: '/',
    numeral: 'I',
    wingCode: 'I',
    atmosphere: 'gallery',
    painting: 'white-peacock',
    floorplan: { x: 46, y: 146, w: 186, h: 108 },
  },
  {
    key: 'stage',
    path: '/stage',
    numeral: 'II',
    wingCode: 'II',
    atmosphere: 'gallery',
    painting: 'swan-peacock',
    floorplan: { x: 227, y: 26, w: 186, h: 100 },
  },
  {
    key: 'gallery',
    path: '/gallery',
    numeral: 'III',
    wingCode: 'III',
    atmosphere: 'sanctum',
    painting: 'weenix',
    floorplan: { x: 408, y: 146, w: 186, h: 108 },
  },
  {
    key: 'archive',
    path: '/archive',
    numeral: 'IV',
    wingCode: 'IV',
    atmosphere: 'gallery',
    painting: 'swan-hands',
    floorplan: { x: 227, y: 274, w: 186, h: 100 },
  },
]

export const MENU_ROOMS = ROOMS

/** Tìm cánh chứa một đường dẫn (đã bỏ tiền tố ngôn ngữ). */
export function findRoom(path: string): Room | undefined {
  if (path === '/' || path === '' || path === '/portrait' || path === '/salon') return ROOMS[0]
  if (path === '/journal' || path.startsWith('/journal/') || path === '/correspondence') {
    return ROOMS.find(room => room.key === 'archive')
  }
  return ROOMS.find(room => room.path !== '/' && (path === room.path || path.startsWith(`${room.path}/`)))
}

/** Cánh kế tiếp theo thứ tự tham quan; cánh cuối quay về I · Chân dung. */
export function nextRoom(key: RoomKey): Room {
  const index = ROOMS.findIndex(room => room.key === key)
  return ROOMS[(index + 1) % ROOMS.length] ?? ROOMS[0]!
}

/** Cánh trước đó theo thứ tự tham quan. */
export function prevRoom(key: RoomKey): Room {
  const index = ROOMS.findIndex(room => room.key === key)
  const safeIndex = index < 0 ? 0 : index
  return ROOMS[(safeIndex - 1 + ROOMS.length) % ROOMS.length] ?? ROOMS[0]!
}
