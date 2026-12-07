/** Vị trí đoạn văn đang được đọc, đủ để tìm lại đúng đoạn đó ở bản dịch. */
export interface ReadingAnchor {
  /** Thứ tự của đoạn trong danh sách khối chữ của trang. */
  index: number
  /** Tổng số khối chữ lúc ghi lại: để quy đổi khi bản dịch có số khối khác. */
  count: number
  /** Khoảng cách (px) từ mép trên của đoạn tới dòng đọc. */
  offset: number
}

/** Dòng đọc nằm ở khoảng 30% chiều cao khung nhìn: chỗ mắt thường dừng khi đọc. */
const READING_LINE_RATIO = 0.3
const BLOCK_SELECTOR = 'h1, h2, h3, h4, p, li, blockquote, figure, pre, table'

type ScrollRoot = HTMLElement | Window

/**
 * Trang thường cuộn theo cửa sổ; sân khấu triển lãm thì cuộn trong khung riêng
 * (`data-reading-root`) và chỉ khi khung đó thực sự tràn nội dung.
 */
function findScrollRoot(): ScrollRoot {
  const root = document.querySelector<HTMLElement>('#main [data-reading-root]')
  if (root && root.scrollHeight > root.clientHeight) return root
  return window
}

function scrollTopOf(root: ScrollRoot): number {
  return root instanceof Window ? root.scrollY : root.scrollTop
}

function readingLineOf(root: ScrollRoot): number {
  if (root instanceof Window) return root.innerHeight * READING_LINE_RATIO
  const rect = root.getBoundingClientRect()
  return rect.top + root.clientHeight * READING_LINE_RATIO
}

function readingBlocks(): HTMLElement[] {
  const blocks = document.querySelectorAll<HTMLElement>(`#main :is(${BLOCK_SELECTOR})`)
  return Array.from(blocks).filter(block => block.getClientRects().length > 0)
}

/**
 * Ghi nhớ và khôi phục đoạn văn người xem đang đọc qua một lần đổi trang có cùng bố cục
 * (ví dụ đổi ngôn ngữ). Bám theo đoạn văn thay vì số pixel, vì bản dịch dài ngắn khác nhau.
 */
export function useReadingAnchor() {
  /** Trả `null` khi người xem còn ở đầu trang: khi đó không cần neo gì cả. */
  function capture(): ReadingAnchor | null {
    const root = findScrollRoot()
    if (scrollTopOf(root) <= 0) return null

    const line = readingLineOf(root)
    const blocks = readingBlocks()
    const index = blocks.findIndex(block => block.getBoundingClientRect().bottom > line)
    const block = blocks[index]
    if (!block) return null

    return { index, count: blocks.length, offset: block.getBoundingClientRect().top - line }
  }

  function restore(anchor: ReadingAnchor | null) {
    if (!anchor) return
    const blocks = readingBlocks()
    if (!blocks.length) return

    const index = blocks.length === anchor.count
      ? anchor.index
      : Math.round((anchor.index / Math.max(anchor.count - 1, 1)) * (blocks.length - 1))
    const block = blocks[Math.min(index, blocks.length - 1)]
    if (!block) return

    const root = findScrollRoot()
    const delta = block.getBoundingClientRect().top - readingLineOf(root) - anchor.offset
    root.scrollBy({ top: delta, behavior: 'instant' })
  }

  return { capture, restore }
}
