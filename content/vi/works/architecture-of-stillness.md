---
title: Kiến trúc của sự tĩnh lặng
description: Hạ tầng AWS được dựng hoàn toàn bằng mã, để mỗi môi trường đều có thể tái tạo trong vài phút.
year: 2026
order: 1
role: DevOps Engineer
medium: [Terraform, AWS VPC, Amazon ECS, Amazon RDS]
dimensions: 3 môi trường · 40+ tài nguyên
motif: swan
frame: ornate
---

<!-- MẪU: thay bằng project thật của OggyKhang. -->

::canvas-blueprint
#canvas
## Câu chuyện

Có một nỗi sợ rất thầm lặng trong nghề vận hành: nỗi sợ rằng không ai nhớ hệ thống được dựng lên như thế nào.

Tác phẩm này bắt đầu từ nỗi sợ ấy. Mỗi mạng con, mỗi quy tắc bảo mật, mỗi cơ sở dữ liệu đều được viết thành mã, đọc được như một bản nhạc. Bề mặt thì tĩnh lặng; bên dưới là hàng trăm dòng khai báo được kiểm tra cẩn thận.

### Điều tôi học được

Sự tỉ mỉ không làm chậm tôi lại. Nó giúp tôi dám thay đổi.

#blueprint
## Kiến trúc

| Thành phần | Công nghệ |
|---|---|
| Mạng | VPC, 2 AZ, public và private subnet |
| Tính toán | Amazon ECS Fargate |
| Dữ liệu | Amazon RDS PostgreSQL, Multi-AZ |
| Trạng thái Terraform | S3 + DynamoDB lock |

## Quy trình

- Mỗi môi trường là một workspace riêng: `dev`, `staging`, `prod`
- `terraform plan` chạy tự động trên mỗi pull request
- Không ai được `apply` bằng tay lên `prod`

## Kết quả

- Dựng lại một môi trường từ đầu: **dưới 15 phút**
- Sai lệch cấu hình (drift): **0** sau 3 tháng
::
