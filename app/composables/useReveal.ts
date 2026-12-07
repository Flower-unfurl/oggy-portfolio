import type { Ref } from 'vue'
import { gsap } from 'gsap'

/**
 * Làm các phần tử có thuộc tính `data-reveal` bên trong `root` hiện dần khi cuộn tới.
 * Có thể đặt độ trễ bằng `data-reveal-delay="0.2"`.
 */
export function useReveal(root: Ref<HTMLElement | null>) {
  let context: gsap.Context | undefined

  onMounted(() => {
    if (!root.value || prefersReducedMotion()) return

    context = gsap.context(() => {
      for (const element of gsap.utils.toArray<HTMLElement>('[data-reveal]')) {
        gsap.from(element, {
          autoAlpha: 0,
          y: MOTION.revealDistance,
          duration: MOTION.revealDuration,
          ease: MOTION.ease,
          delay: Number(element.dataset.revealDelay ?? 0),
          scrollTrigger: { trigger: element, start: 'top 92%', once: true },
        })
      }
    }, root.value)
  })

  onBeforeUnmount(() => context?.revert())
}
