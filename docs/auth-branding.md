# Nhận diện xác thực Zhenda

## Trạng thái kiểm tra ngày 16/12/2026

Đã đọc cấu hình công khai `/auth/v1/settings` của Supabase: email được bật, Google bị tắt, không bắt buộc xác nhận email. Request Google authorize trả HTTP 400 với `validation_failed` và `Unsupported provider: provider is not enabled`.

Ứng dụng kiểm tra provider trước khi chuyển sang Google, báo tiếng Việt nếu chưa bật và mở lại biểu mẫu email sau lỗi. Cả đăng nhập và đăng ký dùng cùng hàm `signInWithGoogle`. Bốn kiểm thử hồi quy chạy bằng `npm.cmd run test:auth` trên Node 24.

Các công cụ hiện tại không có phiên quản trị Supabase hoặc Google Cloud. Chưa đọc/đổi được tên người gửi, template email hoặc tên/logo trên màn hình đồng ý Google. Không xem việc đổi chữ trong website là đã đổi các thiết lập này.

## Tên miền Zhenda

Trong Supabase → Authentication → URL Configuration, kiểm tra Site URL là `https://zhenda-app.vercel.app` và thêm `https://zhenda-app.vercel.app/auth/callback` vào Redirect URLs nếu còn thiếu. Giữ các URL hợp lệ đang dùng cho đến khi hoàn tất chuyển đổi. Cấu hình bên ngoài này cần xác minh riêng. Xem [tài liệu Supabase](https://supabase.com/docs/guides/auth/redirect-urls).

## Google OAuth còn cần cấu hình

1. Trong Google Auth Platform của đúng dự án, đặt tên ứng dụng là **Zhenda**, rà logo và thông tin hỗ trợ đang dùng.
2. Rà OAuth web client và callback Supabase của dự án hiện tại. Giữ callback Supabase đang dùng; không thay bằng URL website trong trường callback của Google.
3. Bật Google provider trong Supabase bằng OAuth client đã cấu hình. Rà danh sách redirect URL để website vẫn trở về `https://zhenda-app.vercel.app/auth/callback`.
4. Đăng nhập thử bằng tài khoản được phép dùng ứng dụng, kiểm tra consent screen, trở lại thư viện, tải lại trang và đăng xuất.

Không thay chính sách xác nhận email hoặc quyền truy cập trong đợt đổi nhận diện này. Theo [hướng dẫn Google OAuth của Supabase](https://supabase.com/docs/guides/auth/social-sign-in/auth-google), tên consent, OAuth client và provider được cấu hình ở các dịch vụ bên ngoài mã website.

## Email xác thực còn cần duyệt và áp dụng

Giữ địa chỉ gửi hiện có; đặt tên hiển thị người gửi thành **Zhenda** nếu dịch vụ SMTP cho phép. Không tự đặt địa chỉ thuộc domain chưa sở hữu. Rà subject/nội dung của các template đang bật để thay tên Quizlet còn sót.

Mẫu xác nhận tài khoản đã chuẩn bị: [confirm-signup.html](auth/confirm-signup.html). Subject đề xuất: **Xác nhận email trên Zhenda**. Mẫu dùng biến `{{ .ConfirmationURL }}` của [Supabase Email Templates](https://supabase.com/docs/guides/auth/auth-email-templates), giữ liên kết xác thực do dịch vụ tạo. Đây là mẫu sẵn để duyệt, chưa áp dụng vào Supabase hoặc gửi email thật. Email confirmation hiện bị tắt; không bật lại chỉ để thử thương hiệu.

Khi có quyền quản trị, rà các template khác đang dùng theo cùng cách đặt tên rồi kiểm tra email thực tế với tài khoản thử. Chỉ đánh dấu hoàn tất sau khi tên người gửi, subject, nội dung và liên kết xác thực đều đúng.
