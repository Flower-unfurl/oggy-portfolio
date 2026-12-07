---
title: Đường ống không ngủ
description: Một pipeline CI/CD đưa mã từ pull request tới production mà không cần ai thức đêm.
year: 2026
order: 2
role: DevOps Engineer
medium: [GitHub Actions, Docker, Amazon ECR, Amazon ECS]
dimensions: 12 service · ~30 lần triển khai mỗi tuần
motif: peacock
frame: simple
---

<!-- MẪU: thay bằng project thật của OggyKhang. -->

::canvas-blueprint
#canvas
## Câu chuyện

Trước đây, mỗi lần phát hành là một buổi tối căng thẳng. Bây giờ, nó chỉ là một dấu tích xanh.

Tôi muốn việc triển khai trở nên nhàm chán, theo nghĩa tốt nhất của từ này: lặp lại được, đoán trước được, và có thể quay lui trong một phút.

#blueprint
## Các giai đoạn

1. Lint và kiểm tra kiểu
2. Chạy test, đo coverage
3. Build Docker image, quét lỗ hổng
4. Đẩy lên Amazon ECR
5. Triển khai blue/green lên Amazon ECS

## Kết quả

- Thời gian từ merge tới production: **từ 2 giờ xuống 12 phút**
- Rollback: **dưới 1 phút**
::
