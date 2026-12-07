import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/**
 * Khởi tạo GSAP một lần cho toàn site (rule/06).
 * SPA Exhibition Camera quản lý chuyển slide trực tiếp nên không cài Lenis tranh wheel.
 */
export default defineNuxtPlugin(() => {
  gsap.registerPlugin(ScrollTrigger)

  return {
    provide: { lenis: null as null | { stop: () => void, start: () => void } },
  }
})
