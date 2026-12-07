---
title: Web-Builder
description: Trình dựng website trực quan — kéo, thả, co giãn, cùng nhau chỉnh sửa, rồi mang HTML và CSS về.
year: 2025
order: 3
role: Trình biên tập Canvas · Frontend
medium:
  - Next.js
  - React 18
  - TypeScript
  - Tailwind CSS
  - Radix UI
  - React DnD
  - Socket.IO
  - Express
  - Prisma
  - MongoDB
  - Clerk
  - Cloudinary
dimensions: Nhóm 3 người · 93 component trong 15 nhóm · 09–12/2025
motif: swan
frame: ornate
poster: /iii-gallery/web-builder/3.jpg
---

<!-- TODO: Bổ sung repo:, demo:, video: ở frontmatter khi sẵn sàng. -->

::canvas-blueprint
#canvas
## Câu chuyện

Ý tưởng về một website thường chết ở đâu đó giữa bản phác thảo và dòng code. Web-Builder xóa khoảng cách ấy: **kéo → tạo hình → sắp xếp → xem trước → xuất bản.**

Cái khó không phải là đặt một chiếc hộp lên màn hình. Cái khó là làm chiếc hộp nghe theo bàn tay.

## Vai trò của tôi

Trong nhóm 3 người, tôi tập trung vào trình biên tập, nơi người dùng thật sự chạm vào: kéo thả, co giãn và xoay, section, bảng layers, menu ngữ cảnh, chế độ xem trước và chỉnh thuộc tính.

## Năm khoảnh khắc

![Trình biên tập với thư viện component, canvas chia header và section, bảng thuộc tính](/iii-gallery/web-builder/1.jpg)
*Trang trống đã có sẵn khung xương: header, section, footer. Thư viện bên trái, thuộc tính bên phải.*

![Đang kéo component Image vào vùng thả trên canvas](/iii-gallery/web-builder/2.jpg)
*Nhấc một component lên, canvas lập tức trả lời: đây là nơi có thể đặt xuống.*

![Trang bán hàng với nhiều phần tử được chọn, hiện tay nắm co giãn và xoay](/iii-gallery/web-builder/3.jpg)
*Chọn cả nhóm rồi di chuyển, co giãn, xoay hoặc nhân bản. Card mang theo mọi thứ bên trong nó.*

![Bảng layers nhóm phần tử theo header và section](/iii-gallery/web-builder/5.jpg)
*Nhìn trang như một cấu trúc: phần tử gom theo vùng, mỗi cái có thể ẩn, khóa hoặc xóa.*

![Hộp thoại xuất bản với tùy chọn sinh HTML và CSS](/iii-gallery/web-builder/4.jpg)
*Lối ra: HTML và CSS, nhiều trang, kèm quy tắc responsive và nén mã.*

## Mindset

- **Bàn tay đi trước.** Kéo mà giật thì không tính năng nào bù lại được.
- **Trang web là dữ liệu.** Phần tử là JSON; màn hình chỉ là một cách đọc nó.
- **Cục bộ trước, mạng sau.** Đổi ngay trên màn hình của mình, rồi mới báo cho người khác.
- **Mượn thói quen, đừng bắt học mới.** `V` để chọn, `H` để kéo khung nhìn, `Ctrl+Z` để hối hận.

#blueprint
## Kiến trúc

```text
Next.js editor ── REST ───────▶ Express ── Prisma ──▶ MongoDB
   │    ▲                          │
   │    └── Socket.IO · mỗi dự án một room
   │                               └─────────────────▶ Cloudinary
   └── Clerk ── webhook có chữ ký (Svix) ──▶ Express
```

**Quyết định chính:** mỗi trang lưu thành một document JSON: `type`, `props`, `styles`, `responsiveStyles`, `position`. Đủ linh hoạt cho 93 component; cái giá là canvas, bản xem trước và bộ xuất mã phải đọc nó giống hệt nhau.

## Kỹ thuật đáng chú ý

- **Trạng thái tạm:** kéo, co giãn, xoay được giữ trong `ref`, vẽ lại tối đa một lần mỗi `requestAnimationFrame`, thả tay mới ghi vào React state.
- **Ba breakpoint:** desktop, tablet và mobile có bộ style ghi đè riêng.
- **Bắt lưới và chọn vùng:** lưới 10 px, marquee selection, kéo theo nhóm.
- **Lịch sử có giới hạn:** undo/redo giữ 50 snapshot cho mỗi phiên làm việc trên trang.
- **Realtime có ngân sách:** con trỏ mỗi 33 ms, vị trí khi kéo mỗi 50 ms, ghi layout được debounce 1 giây.
- **Auto-save yên lặng:** chạy sau thay đổi cuối cùng 30 giây, và chỉ khi dữ liệu thật sự khác.
- **Phân vai cộng tác:** owner, editor, viewer; mời bằng link chứa token.

## Sai lầm và bài học

| Điều đã xảy ra | Hậu quả | Hướng sửa | Bài học |
| :--- | :--- | :--- | :--- |
| Đẩy mọi chuyển động chuột vào state toàn cục | Kéo thả bị trễ | Ref + `requestAnimationFrame` · **đã sửa** | Không phải frame nào cũng đáng một lần cập nhật state |
| Vùng chọn cũ bị kéo theo thao tác mới | Phần tử dính vào con trỏ | Xác định rõ nhóm được kéo · **đã sửa** | Chọn và kéo là hai ý định khác nhau |
| Các trang dùng chung tham chiếu object | Sửa trang này, trang kia đổi theo | Deep clone, state section theo trang · **đã sửa** | Bất biến là ranh giới, không phải phong cách |
| Nhét media base64 vào JSON | Phải nới payload 50 MB, ghi lịch sử lỗi | Cloudinary và lược snapshot · **một phần** | Document giữ đường link, không giữ file |
| Để bảng thuộc tính phình tới 23.000 dòng | Sửa gì cũng rủi ro | Schema thuộc tính cho từng component · **chưa làm** | Tách trước khi thấy đau |
| Bộ xuất mã bỏ qua tọa độ trên canvas | Kết quả khác với bản đã thiết kế | Dùng chung một renderer · **chưa làm** | WYSIWYG là một lời hứa |
| Server tin user ID do client gửi | Phân quyền trên giao diện không phải bảo mật | Xác thực token Clerk ở API và socket · **chưa làm** | Quyền phải được kiểm ở server |

## Bước tiếp theo

Xác thực phía server · xử lý xung đột tốt hơn last-write-wins · xuất mã khớp với canvas và escape nội dung · lỗi type phải làm hỏng build · test và CI khớp với MongoDB.

## Từ khóa

`Drag and Drop` · `WYSIWYG` · `JSON Document Model` · `Optimistic UI` · `WebSocket Rooms` · `Presence` · `Throttle / Debounce` · `Undo / Redo` · `RBAC` · `Responsive Breakpoints` · `Code Generation`
::
