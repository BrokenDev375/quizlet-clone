# Kiểm tra phát hành Yuban SelfLingo

Ngày kiểm tra: **16/12/2026**, Node **24.13.1**. Bản nền trước đổi nhận diện: `ee5f543`. Chủ dự án đã chọn hướng B san hô–hồng–tím, xem bản chạy local và cho phép commit, push, deploy.

## Phạm vi phát hành

- Đổi tên, biểu tượng, favicon, metadata và ảnh chia sẻ sang Yuban SelfLingo.
- Đưa bảng màu đã chọn vào các component và màn hình hiện có; giữ bốn chế độ trên trang chủ, chín chế độ ở chi tiết bộ và flashcard rộng.
- Đổi tên mẫu import Excel, giữ định dạng và dữ liệu ví dụ tiếng Trung/tiếng Anh.
- Sửa lỗi phím tắt trên Flashcard/Learn bắt phím khi gõ ở tìm kiếm hoặc nhập liệu; bỏ qua vùng chỉnh sửa, control, dialog, phím kết hợp và nhập IME.
- Báo rõ Google provider chưa bật và khôi phục biểu mẫu email sau lỗi.

## Kết quả kiểm tra

| Phần | Kết quả và giới hạn |
|---|---|
| Lint | `npm.cmd run lint`, không chấp nhận warning. |
| Build | `npm.cmd run build`, kiểm tra production bundle và TypeScript. |
| API | `npm.cmd run test:api`: 7 kiểm thử với Supabase fixture, kiểm tra quyền, đăng nhập cookie, tạo/sửa thẻ, tiến độ, sinh/chấm bài. Không thay thế thử tài khoản production. |
| Google auth | `npm.cmd run test:auth`: 4 kiểm thử provider tắt/bật, callback, lỗi dịch vụ và timeout. Dùng mock HTTP/SDK, không đăng nhập Google thật. |
| Component | Đăng nhập email vào thư viện, lọc bộ theo từ khóa, tải mẫu Excel đúng tên/nội dung, import văn bản, sinh Pinyin, gửi payload tạo bộ. Chạy component React thật với API/auth fixture trong JSDOM. |
| Học tiếp | Đọc dữ liệu từ tiền tố `quizlet_study_session_` cũ, mở đúng thẻ, Space lật, mũi tên đổi và lưu vị trí. Tìm kiếm, textarea, contenteditable, nút/link, phím kết hợp và IME không kích hoạt phím tắt học. |
| Nộp bài | Component kiểm tra tạo bài từ dữ liệu đã tải, nộp và hiện kết quả; xác nhận nhánh fallback khi mất mạng. Luồng chấm API được kiểm tra riêng ở test API. |
| Website local | HTTP/DOM của trang chủ, đăng nhập, đăng ký và khám phá; kiểm tra tên, metadata, compiled CSS thương hiệu, favicon, SVG, Apple icon, ảnh chia sẻ; bốn/chín chế độ vẫn có. |
| Mẫu độc lập | 22 nhóm DOM và 278 cặp tương phản sáng/tối đạt. Chỉ áp dụng cho bộ mẫu trong `docs/prototypes/yuban`, không phải ảnh render của website thật. |

Các script QA bổ sung nằm trong `.brand-qa/` ở workspace cha và không phát hành cùng website. Chúng dùng dữ liệu thử, không tạo/sửa/xóa dữ liệu production. `test:api` và `test:auth` được giữ trong repo để chạy lại.

## Tình trạng dịch vụ và việc còn mở

Google OAuth của Supabase hiện bị tắt; email đang bật và không yêu cầu xác nhận email. Request authorize Google được kiểm tra trực tiếp và trả HTTP 400 vì provider chưa bật. Chưa có quyền quản trị để đổi sender/template email hoặc consent branding Google. Xem [cấu hình thương hiệu xác thực](auth-branding.md) và mẫu email đã chuẩn bị.

Browser access host không hoạt động. Đã thử kiểm tra qua cửa sổ Edge đang mở: đọc được trang đăng nhập Yuban, nhưng thao tác bị ngắt do người dùng đang sử dụng máy. Chưa xác nhận hình ảnh desktop/mobile, đăng nhập tương tác production, gửi email hoặc consent screen Google. Không đánh dấu các hạng mục đó đã đạt.

## Phát hành và đối chiếu

Đẩy commit chứa báo cáo này lên `origin/main` để kích hoạt kết nối Vercel hiện có. URL production giữ nguyên: `https://quizlet-clone-beta.vercel.app`.

Sau khi push, đối chiếu trạng thái Vercel trên đúng SHA, rồi kiểm tra website production cho tên mới, metadata, CSS, tài nguyên thương hiệu và endpoint công khai. Kết quả triển khai thực tế được ghi trong kế hoạch workspace và báo lại trong hội thoại. Không đổi domain/repo/package, cấu hình database, khóa tiến độ hoặc bảng màu thư mục đã lưu.
