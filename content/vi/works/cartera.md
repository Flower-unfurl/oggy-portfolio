---
title: Cartera
description: Chính bảo tàng bạn đang đứng. Một portfolio được dựng như một phòng tranh, nơi hạ tầng gặp thi ca.
year: 2026
order: 3
role: Thiết kế · Phát triển · Vận hành
medium: [Nuxt, TypeScript, Tailwind CSS, Nuxt Content, GSAP, Vercel]
dimensions: 4 cánh · 2 ngôn ngữ
motif: peacock
frame: oval
---

::canvas-blueprint
#canvas
## Câu chuyện

Tôi muốn một portfolio không giống bản CV được dàn trang lại. Tôi muốn người xem đi chậm, như đi trong một bảo tàng vào buổi chiều vắng khách.

Mỗi dự án là một bức tranh trong khung vàng. Mỗi khoảng lặng là một câu thơ về thiên nga hoặc chim công: một bên miệt mài trong im lặng, một bên dám rực rỡ.

#blueprint
## Kiến trúc

| Lớp | Công nghệ |
|---|---|
| Framework | Nuxt 4, TypeScript strict |
| Giao diện | Tailwind CSS v4, design tokens bằng `@theme` |
| Nội dung | Nuxt Content v3, Markdown và YAML, schema Zod |
| Song ngữ | `@nuxtjs/i18n`, `vi` và `en` |
| Chuyển động | GSAP ScrollTrigger, Lenis |
| Triển khai | Vercel, prerender toàn bộ |

## Nguyên tắc

- Một nguồn dữ liệu duy nhất cho phòng, màu, font
- Tôn trọng `prefers-reduced-motion`
- Mọi chữ đạt độ tương phản tối thiểu 4.5:1
::
