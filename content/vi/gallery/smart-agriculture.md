---
title: Smart Agriculture
description: Hệ thống quản lý nông trại biến dữ liệu thành việc cần làm — lịch canh tác tự sinh, cảnh báo thời tiết, và AI đọc bệnh trên lá chanh.
year: 2026
order: 2
role: Tích hợp AI · Full-stack
medium:
  - Spring Boot 4
  - Java 21
  - React 19
  - TypeScript
  - MySQL
  - FastAPI
  - TensorFlow
  - MobileNetV2
  - WebSocket STOMP
  - Open-Meteo
dimensions: Nhóm 5 người · 9 nhãn lá chanh · 03/2026
motif: peacock
frame: simple
poster: /iii-gallery/smart-agri/6.jpg
video: https://www.youtube.com/watch?v=mfvUgZpqmaw
---

::canvas-blueprint
#canvas
## Câu chuyện

Người làm vườn không thiếu dữ liệu. Họ thiếu câu trả lời cho một câu hỏi: **hôm nay phải làm gì?**

Smart Agriculture đi theo một vòng khép kín: **lên quy trình → sinh việc → theo dõi trời đất → khám lá → hành động.**

## Vai trò của tôi

Trong nhóm 5 người, tôi phụ trách luồng AI từ đầu đến cuối: service nhận diện bằng FastAPI, API tích hợp trong Spring Boot, màn hình phân tích và lịch sử trên React, và job nhắc chụp lá khi một lô quá 3 ngày chưa được kiểm tra.

## Bốn khoảnh khắc

![Màn hình AI chẩn đoán bệnh trên lá chanh](/iii-gallery/smart-agri/6.jpg)
*Chụp một chiếc lá, nhận tên bệnh, độ tin cậy và gợi ý chăm sóc. Kết quả được lưu theo từng lô.*

![Kho hạt giống với hạn sử dụng và ngưỡng tồn](/iii-gallery/smart-agri/3.jpg)
*Mỗi lô vật tư có hạn dùng và ngưỡng tồn riêng; lô sắp hết hạn được gắn nhãn ngay trên bảng.*

![Lịch canh tác được sinh tự động](/iii-gallery/smart-agri/5.jpg)
*Tạo lô trồng theo một quy trình, lịch việc tự hiện ra.*

![Trạng thái sinh trưởng và gợi ý từ AI trên dashboard](/iii-gallery/smart-agri/4.jpg)
*Một màn hình để quyết định: lô nào cần chú ý, và AI vừa phát hiện bệnh gì kèm cách xử lý.*

## Mindset

- **Trả về hành động, không chỉ nhãn.** "Sooty Mould" chưa giúp được ai; "trị rệp sáp, dọn cỏ quanh gốc" thì có.
- **AI được quyền nói "tôi không chắc".** Dưới 50% tin cậy, hệ thống yêu cầu chụp lại.
- **Viết quy trình một lần, dùng cho mọi vụ.** Con người không nên chép lịch bằng tay.
- **Ngưỡng thuộc về cây trồng.** Mỗi loại cây có giới hạn nhiệt, ẩm, mưa, gió riêng.

#blueprint
## Kiến trúc

```text
React SPA ── REST ───────▶ Spring Boot ── JPA ──▶ MySQL
    ▲                       │
    └── STOMP / WebSocket ──┤
                            ├─ multipart ──▶ FastAPI · MobileNetV2
                            ├─ mỗi giờ ────▶ Open-Meteo
                            └─ 08:00 ──────▶ Email tồn kho · nhắc chụp lá
```

**Quyết định chính:** tách model sang một service Python riêng. Java giữ nghiệp vụ, Python giữ suy luận; đổi model không phải đụng vào nghiệp vụ.

## Kỹ thuật đáng chú ý

- **Một nguồn tiền xử lý:** `preprocess_input` nằm sẵn trong graph của model, lúc suy luận không chuẩn hóa lần hai.
- **Phòng thủ đầu vào:** kiểm tra loại file, giới hạn 10 MB, xoay ảnh theo EXIF trước khi đưa vào model.
- **Quy tắc tách khỏi model:** model chỉ phân loại; gợi ý đất và chăm sóc đến từ bảng ánh xạ trong Java.
- **Template → Task:** ngày thực hiện = ngày xuống giống + `offsetDay`; không thể đánh dấu hoàn thành trước hạn.
- **Gọi API tiết kiệm:** gom các lô cùng tọa độ thành một request, gộp cảnh báo của một lượt quét vào một email.
- **Kho vật tư:** cảnh báo tồn thấp và hàng hết hạn trong 30 ngày.

## Sai lầm và bài học

| Điều đã xảy ra | Hậu quả | Hướng sửa | Bài học |
| :--- | :--- | :--- | :--- |
| Bỏ qua EXIF của ảnh điện thoại | Model có thể nhìn lá bị xoay | `exif_transpose` · **đã sửa** | Dữ liệu thật không sạch như dữ liệu train |
| Job mỗi giờ luôn ghi cảnh báo mới | Dashboard lặp lại cùng một cảnh báo | Chống trùng theo lô, loại và khung giờ | Cảnh báo lặp là nhiễu |
| Gọi AI bên trong `@Transactional` | Giữ kết nối DB trong lúc chờ model | Gọi trước, mở transaction ngắn sau | Không để I/O chậm nằm trong transaction |
| Nhãn lạ mặc định thành "Healthy Leaf" | Lỗi trông như tin tốt | Trả về "không xác định" | Giá trị mặc định cũng là một quyết định |
| Chặn route ở client, API vẫn `permitAll` | Giao diện khóa nhưng dữ liệu mở | JWT và phân quyền ở server | Bảo mật phải nằm ở server |

## Bước tiếp theo

JWT và phân quyền · lưu ảnh thật lên object storage · cấu hình URL qua biến môi trường · test và CI/CD.

## Từ khóa

`REST API` · `Layered Architecture` · `DTO / Mapper` · `Spring Scheduler` · `Pub/Sub` · `Transfer Learning` · `Image Classification` · `Model Serving` · `Confidence Threshold`
::
