/**
 * Áp lời dặn của `useRouteHandoff` cho route đích. Bộ cuộn mặc định của Nuxt
 * tôn trọng `meta.scrollToTop = false`, nên không cần ghi đè `router.options`.
 */
export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.server) return

  const { take } = useRouteHandoff()
  if (take('skipPageTransition')) to.meta.pageTransition = false
  if (take('keepScroll')) to.meta.scrollToTop = false
})
