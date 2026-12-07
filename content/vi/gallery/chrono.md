---
title: Chrono Genesis
description: Game thẻ bài đối kháng theo lượt, chạy hoàn toàn serverless theo hướng sự kiện trên AWS.
year: 2026
order: 1
role: Cloud Architect & Backend Serverless
medium:
  - AWS Lambda
  - API Gateway WebSocket
  - DynamoDB
  - EventBridge Scheduler
  - SQS
  - Cognito
  - AWS CDK
  - TypeScript
  - Next.js
  - Phaser
dimensions: 17 tài nguyên AWS CDK · 07–11/2026
motif: swan
frame: ornate
poster: /iii-gallery/chrono/4.jpg
---

<!-- TODO: Bổ sung repo:, demo:, video: ở frontmatter khi sẵn sàng. -->

::canvas-blueprint
#canvas
## Vai trò của tôi

Dự án nhóm 4 người (đến 07/2026), sau đó tôi tự phát triển tiếp đến 11/2026. Tôi phụ trách tách backend thành AWS Lambda, cấu hình toàn bộ dịch vụ AWS, chuyển hạ tầng sang AWS CDK và gộp dữ liệu về một tài khoản AWS duy nhất.

![Sảnh chính Prism Arena của Chrono Genesis](/iii-gallery/chrono/1.jpg)
*Sảnh chính Prism Arena — điểm khởi đầu của người chơi với các chế độ đấu hạng, bộ bài và bảng xếp hạng.*

## Trải nghiệm & Hành trình một ván đấu

Mỗi trận đấu đi qua trọn vẹn vòng đời trực tuyến: từ chọn bộ bài ở sảnh triển khai, ghép cặp qua WebSocket cho đến đấu trường theo lượt thời gian thực và cập nhật thứ hạng ELO sau trận.

![Màn hình triển khai trận đấu và chọn bộ bài](/iii-gallery/chrono/2.jpg)
*Sảnh Battle Deployment hiển thị chỉ số ELO, tỉ lệ thắng, bộ bài đang chọn và nút tìm trận.*

![Màn hình ghép trận thành công giữa hai người chơi](/iii-gallery/chrono/3.jpg)
*Màn hình đối đầu khi WebSocket đồng bộ thành công hai người chơi vào phòng đấu.*

![Đấu trường thẻ bài trực tiếp theo lượt](/iii-gallery/chrono/4.jpg)
*Đấu trường trực tiếp: mọi nước đi được server kiểm duyệt, lá bài đối thủ được che kín và đồng hồ lượt đếm ngược 30 giây.*

![Bảng xếp hạng ELO toàn cầu](/iii-gallery/chrono/5.jpg)
*Bảng xếp hạng toàn cầu tự động tính toán và cập nhật định kỳ mỗi 10 phút sau khi SQS xử lý kết quả trận đấu.*

![Hồ sơ người chơi và thông số tài khoản](/iii-gallery/chrono/6.jpg)
*Hồ sơ người chơi xác thực qua Amazon Cognito, lưu lịch sử thắng/thua và điểm ELO.*

## Mindset

- **Chi phí là một yêu cầu thiết kế.** Không ai chơi thì đồng hồ lượt không tốn gì.
- **Giả định client sẽ rớt mạng.** Luôn có lớp dự phòng ở server.
- **Chọn đủ dùng.** Chưa bật X-Ray vì chi phí; sẽ bật khi cần trace nhiều dịch vụ.
- **Nói đúng tên.** Đây là FaaS, event-driven, chưa phải microservices.

## Bước tiếp theo

CI/CD cho backend · distributed tracing · hoàn thiện cơ chế retry cho timeout.

#blueprint
## Bài toán & Quyết định (AWS 7R)

Một server Socket.IO giữ trạng thái trận đấu trong bộ nhớ: server dừng là trận mất, và máy phải chạy cả khi không ai chơi.

**Quyết định:** Refactor (AWS 7R) sang kiến trúc serverless, event-driven.

```text
Người chơi ─ Amplify
   ├─ HTTP API ──────── Lambda (Express) ── Cognito · DynamoDB
   └─ WebSocket API ─── Lambda theo route ─ DynamoDB
                           ├─ EventBridge Scheduler ─ HandleTimeout
                           └─ SQS ─ PostMatchWorker (ELO, lịch sử)
```

![Sơ đồ kiến trúc AWS Serverless của Chrono Genesis](/iii-gallery/chrono/chrono-architecture.svg)
*Sơ đồ kiến trúc tổng thể stack `ChronoGenesis` trên `ap-southeast-1` (AWS CDK).*

## Kỹ thuật đáng chú ý

- **Server là trọng tài:** mọi nước đi được kiểm tra ở server; bài của đối thủ được che trước khi gửi về client.
- **Optimistic locking:** ghi có điều kiện theo `state_version`, hai hành động cùng lúc không ghi đè nhau.
- **Đồng hồ lượt hai lớp:** client báo hết giờ trước, EventBridge Scheduler chỉ ra tay khi không ai báo.
- **Xử lý sau trận bất đồng bộ:** SQS tách việc tính ELO khỏi luồng chơi.
- **Infrastructure as Code:** đưa 17 tài nguyên đang chạy vào CDK bằng `cdk import`, không phải tạo lại.
- **Least privilege:** mỗi Lambda một IAM role; Cognito client secret nằm trong SSM Parameter Store.

## Sai lầm và bài học

| Tôi đã làm | Hậu quả | Tôi sửa | Bài học |
| :--- | :--- | :--- | :--- |
| Dùng delayed SQS làm đồng hồ lượt | Hàng trăm nghìn request khi không ai chơi | Một schedule cho mỗi trận | Pay-per-request nghĩa là phải tính cả lúc rảnh |
| Cấu hình bằng console | Khó lặp lại, khó biết đã đổi gì | AWS CDK | Hạ tầng cũng là code |
| Dùng chung một IAM role | Quyền rộng hơn cần thiết | Role riêng cho từng hàm | Cấp quyền theo việc phải làm |
| Dữ liệu nằm ở nhiều tài khoản free tier | Nguy cơ mất khi hết hạn | Gộp về một tài khoản | Thiết kế cho cả vòng đời, không chỉ lúc demo |

## Vận hành

Dùng CloudWatch metrics và logs để theo dõi tải. Một lỗi ghép trận làm CPU/utilization tăng bất thường được tìm ra trong **15 phút**.

<!-- TODO: Bổ sung ảnh Dashboard CloudWatch khi sẵn sàng. -->
::
