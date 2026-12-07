/** Chỉ gọi ở trình duyệt (onMounted hoặc plugin .client). */
export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Thiết bị có con trỏ chính xác (chuột, trackpad), không phải màn hình cảm ứng. */
export function hasFinePointer(): boolean {
  return window.matchMedia('(pointer: fine)').matches
}

export const MOTION = {
  ease: 'power3.out',
  revealDuration: 0.85,
  revealDistance: 20,
} as const
