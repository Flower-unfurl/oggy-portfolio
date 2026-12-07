---
title: "Vũ Điệu Cuối Cùng Trọn Vẹn: Kiến Trúc Game Thẻ Bài Serverless & Những Bài Học Từ Đám Mây"
description: "Hành trình 3 tháng tại AWS FCAJ đằng sau Chrono Genesis TCG — tựa game web thẻ bài đối kháng thời gian thực chạy hoàn toàn trên kiến trúc Event-Driven Serverless, cùng 4 sai lầm đắt giá và lời tri ân gửi Team Lacrimosa."
order: 1
event: AWS Community Day · FCAJ
date: "2026"
location: Tầng 26, Bitexco Financial Tower, TP.HCM
audience: 100+ khán thính giả cộng đồng AWS
role: Speaker · Lead Cloud Architect & Game Engine Dev
poster: /ii-stage/chrono-genesis/6C7A1569.jpg
topics:
  - AWS Serverless
  - API Gateway WebSocket
  - Lambda & DynamoDB
  - EventBridge Scheduler
  - SQS + DLQ
  - Cognito
  - PhaserJS & TypeScript
---

> *"Một ký ức tôi sẽ luôn khắc ghi trong tim — vũ điệu cuối cùng đầy mỹ miều của tập thể Lacrimosa mà tôi vinh dự được đại diện."*

## 1. Tổng quan & Bối cảnh

Vào ngày thứ Bảy tại sự kiện **AWS Community Day** diễn ra ở tầng 26 tòa nhà Bitexco Financial Tower, tôi đã có buổi diễn thuyết (speaking session) đầu tiên trong cuộc đời mình. Thay vì chỉ trình diễn một sản phẩm hoàn thiện, tôi chọn chia sẻ câu chuyện chân thực nhất về **hành trình 3 tháng tại AWS First Cloud AI Journey (FCAJ)** — những quyết định thiết kế, những sai lầm đắt giá và quá trình tối ưu hóa đằng sau **Chrono Genesis TCG**, tựa game web thẻ bài quái vật đối kháng theo lượt (multiplayer turn-based) vận hành trên kiến trúc Serverless.

Mong muốn lớn nhất của tôi là giúp những người đi sau khi bước chân vào thế giới Cloud có thể nhìn thấy trước các "cạm bẫy" kỹ thuật, từ đó rút ngắn thời gian thử sai và tìm ra lộ trình tối ưu hơn.

![Chia sẻ hành trình Cloud Journey tại AWS Community Day](/ii-stage/chrono-genesis/6C7A1581.jpg)
*Khoảnh khắc kể lại hành trình 3 tháng từ nền tảng AWS đến lúc đưa tựa game thẻ bài lên kiến trúc Serverless.*

<!-- TODO: Bổ sung link GitHub repo Chrono Genesis TCG khi sẵn sàng -->

---

## 2. Kiến trúc Serverless Cốt lõi: 4 Pattern Thực chiến

Để vận hành một tựa game đối kháng thời gian thực mà không cần duy trì máy chủ vật lý chạy liên tục, tôi đã thiết kế hệ thống backend hướng sự kiện (event-driven), kết hợp **WebSocket API Gateway** để đồng bộ trạng thái trận đấu tức thì cùng **4 pattern nền tảng** (triển khai hạ tầng bằng AWS CDK stack `ChronoGenesis` tại `ap-southeast-1`):

![Sơ đồ kiến trúc AWS Serverless của Chrono Genesis TCG](/ii-stage/chrono-genesis/chrono-architecture.svg)
*Sơ đồ kiến trúc Event-Driven Serverless toàn diện của dự án Chrono Genesis TCG sau 3 tháng tối ưu.*

1. **Synchronous — Xử lý đồng bộ (`API Gateway -> Lambda -> DynamoDB`)**: Đảm nhận các thao tác yêu cầu độ trễ thấp và phản hồi ngay lập tức như kiểm tra bộ bài (deck validation), truy xuất dữ liệu lá bài và cập nhật trạng thái lượt đánh vào DynamoDB.
2. **Authenticated — Xác thực & Phân quyền (`Cognito -> API Gateway -> Lambda`)**: Quản lý danh tính người chơi, phiên đăng nhập và xác thực quyền truy cập trận đấu thông qua Amazon Cognito trước khi mọi luồng dữ liệu chạm tới tầng xử lý.
3. **Scheduled Watchdog — Giám sát định thời (`EventBridge Scheduler -> Lambda`)**: Đóng vai trò như một "watchdog" tự động cho từng ván đấu. Nếu một trong hai người chơi AFK hoặc treo lượt, EventBridge tự động cập nhật lịch trình timeout để thông báo hệ thống, xử lý thua lượt và dọn dẹp tài nguyên trận đấu.
4. **Asynchronous Decoupling — Xử lý bất đồng bộ (`SQS + DLQ -> Lambda`)**: Điều tiết lưu lượng khi kết thúc trận đấu. Dữ liệu tổng kết, lịch sử đấu và cập nhật phần thưởng được đẩy vào hàng đợi SQS để ghi xuống DB tuần tự, tránh tình trạng dồn dập (burst traffic). Kết hợp cùng **Dead-Letter Queue (DLQ)**, các message lỗi được cô lập sang một bên để hệ thống tiếp tục xử lý trơn tru các trận đấu kế tiếp.

![Trình bày sơ đồ kiến trúc giai đoạn 3 tháng trên sân khấu AWS](/ii-stage/chrono-genesis/6C7A1597.jpg)
*Phân tích trực tiếp kiến trúc đa tầng và cơ chế đồng bộ trạng thái trước cộng đồng AWS.*

### Đóng góp chính trong dự án

- Thiết kế toàn bộ kiến trúc AWS Serverless (`API Gateway HTTP/WebSocket`, `Lambda`, `DynamoDB`, `Cognito`, `SQS + DLQ`, `EventBridge Scheduler`, `KMS`, `Secrets Manager`, `Amplify`) và cơ chế đồng bộ trạng thái real-time.
- Xây dựng game engine tương tác bằng **PhaserJS** và **TypeScript**, hiện thực hóa hệ thống luật chơi, lối chơi và hiệu ứng thẻ bài mượt mà trên trình duyệt.

---

## 3. Những Sai Lầm Đắt Giá & Bài Học Tối Ưu

Quá trình đưa một hệ thống Serverless vào thực tế đã dạy cho tôi những bài học mà tài liệu lý thuyết hiếm khi đề cập. Trong buổi chia sẻ, tôi đã mổ xẻ 4 lỗi kỹ thuật tiêu biểu và cách khắc phục:

- **Sự cố 850.000 "Request ma" (SQS Polling)**: Cấu hình sai cơ chế polling giữa Lambda và SQS khiến hệ thống thực hiện short-polling liên tục. Ngay cả khi không có người dùng truy cập, hệ thống vẫn phát sinh tới **850.000 request rỗng**. Điều chỉnh lại tham số polling và cơ chế nhận batch đã triệt tiêu hoàn toàn lượng request dư thừa này.
- **Phình to gói triển khai & Cắt giảm 70% dung lượng (`esbuild` & Lambda Layers)**: Ở giai đoạn đầu, script đóng gói gom toàn bộ thư viện và dependencies vào chung file `.zip` mỗi lần deploy. Sau khi tách phần môi trường và thư viện cố định sang **Lambda Layers**, đồng thời tối ưu script `esbuild` chỉ đóng gói phần mã nguồn nghiệp vụ thay đổi, kích thước file `.zip` đã **giảm gọn 70%**, giúp tốc độ triển khai và khởi động hàm nhanh hơn đáng kể.
- **Gộp quyền IAM — Vi phạm nguyên tắc đặc quyền tối thiểu (Least Privilege)**: Vì muốn tiện lợi lúc mới bắt đầu, tôi đã gộp nhiều policy vào chung một IAM Role cho các Lambda. Nhận ra rủi ro bảo mật này, tôi tái cấu trúc lại toàn bộ hệ thống phân quyền, tách bạch Role riêng biệt với đúng quyền hạn tối thiểu cho từng function.
- **Triển khai thiếu kiểm soát phiên bản**: Deploy đè trực tiếp lên bản `$LATEST` tiềm ẩn rủi ro lớn khi cần rollback. Áp dụng **Lambda Versions và Aliases** giúp quy trình phát hành an toàn, kiểm soát phiên bản rõ ràng và tách biệt môi trường chuẩn xác.

![Live demo Chrono Genesis TCG trên sân khấu AWS Community Day](/ii-stage/chrono-genesis/6C7A1600.jpg)
*Phần trình diễn trực tiếp (Live Demo) giao diện đăng nhập và đấu trường Chrono Genesis TCG ngay trên bục diễn giả.*

---

## 4. Lời Tri Ân Gửi Đến Team Lacrimosa & Những Người Dẫn Đường

Đứa con tinh thần này được kết tinh từ tâm huyết của tập thể **Lacrimosa** — gồm **Tường Vi**, **Anh Tiến**, **Trần Đạt** và tôi, **Phúc Khang** — từ bộ luật chơi, core engine cho đến từng hình ảnh lá bài độc bản, mỹ miều và giao diện người dùng đầy nghệ thuật.

Lacrimosa chúng tôi — những con người luôn đi tìm cái đẹp nghệ thuật từ những hình thể thô ráp, mang trong mình ngọn lửa tuổi trẻ cháy bỏng — đã cùng nhau biến ý tưởng thành hiện thực. Buổi diễn thuyết ngày hôm ấy không chỉ gói gọn trong kiến thức kỹ thuật, mà còn là lời tri ân sâu sắc tôi dành cho những người đồng đội thân yêu. Dù giờ đây mỗi người đang bận rộn với những lo toan và ngã rẽ riêng, tôi vẫn sẽ tiếp tục mang thành quả của chúng ta đi xa hơn, để nhiều người biết đến và yêu thích. Mong một ngày không xa chúng ta sẽ lại hội ngộ, và chúc những người anh em của tôi luôn có công việc ổn định, hanh thông và gặp nhiều may mắn.

- **Ban điều hành AWS FCAJ**: Xin gửi lời cảm ơn đặc biệt đến **anh Nguyễn Gia Hưng**, **anh Lữ Hoàn Thiện** cùng đội ngũ **FCAJ** đã trao cho tôi cơ hội đứng trước hàng trăm khán thính giả để chia sẻ câu chuyện của mình và kết nối với những anh chị lớn trong ngành.
- **Người tiền bối dẫn đường**: Cảm ơn **anh Long Huỳnh** đã luôn là người mentor tuyệt vời, tận tình tháo gỡ mọi khúc mắc của tôi trên *"hành trình lên mây"*.
- **Team Lacrimosa**: Dành lời cảm ơn sâu sắc và trân quý nhất đến **Tường Vi**, **Anh Tiến**, **Trần Đạt** — vì đã cháy hết mình không màng ngày đêm, vì đã có mặt để cùng tận hưởng thành quả chung, và vì đã luôn là những người đồng hành tuyệt vời nhất.

*Muchas gracias.*
