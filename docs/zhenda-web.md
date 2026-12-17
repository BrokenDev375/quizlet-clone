# Zhenda · Giao diện website ngày 17/12/2026

![Trang chủ trên máy tính](screenshots/zhenda/zhenda-desktop.png)

[Xem trên điện thoại](screenshots/zhenda/zhenda-mobile.png) · [Máy tính bảng](screenshots/zhenda/zhenda-tablet.png) · [Giao diện tối](screenshots/zhenda/zhenda-dark.png) · [Học thử](screenshots/zhenda/trial.png) · [Đăng nhập](screenshots/zhenda/login.png)

## Xem tại máy

Chạy `npm.cmd run dev -- --hostname 127.0.0.1 -p 3031` từ thư mục web nếu máy chủ chưa chạy. Mở `http://127.0.0.1:3031` trên chính máy đó. Cần cấu hình môi trường web của dự án để đọc học phần và đăng nhập. Các bài học thử dùng bốn từ mẫu, chạy ngay trên trình duyệt và không ghi điểm lên tài khoản.

## Các phần đã đổi

- Tên Zhenda, biểu tượng Z kèm ngôi sao, phông Nunito có hỗ trợ tiếng Việt. Nền tím nhạt, màu chàm cho thao tác chính, màu san hô cho logo và tai nghe. Người dùng có thể chọn giao diện sáng hoặc tối. Trình duyệt nhớ lựa chọn ở `zhenda-theme`.
- Hình gấu trúc dựa trên vector Android của dự án. Web đã gắn chữ Z trên tai nghe. Hai tệp minh họa nằm trong `public/zhenda-study.svg` và `public/zhenda-panda.svg`. Cả hai dùng `color-scheme: only light` trên thẻ SVG để giữ màu gốc. Khi đổi hình, thử cả chế độ tự làm tối của trình duyệt trên giao diện sáng của web. Kiểm tra mặt gấu vẫn trắng kem, sách vàng và nền trang tối ở trang chủ, đăng nhập, đăng ký và Khám phá. Các trạng thái cảm xúc và mảng lông mắt mới còn trong kế hoạch.
- Trang chủ cho thử Thẻ ghi nhớ, Học tập, Kiểm tra và Ghép thẻ. Xem `src/components/PracticeModes.tsx`. Khám phá tìm theo tên, lọc số thẻ và sắp xếp theo thời gian, số thẻ hoặc tên. Bộ lọc số thẻ thay nhóm chủ đề cũ vốn chỉ thay đổi trạng thái nút.
- Điều hướng, đăng nhập, đăng ký, Thư viện, tạo và sửa học phần, trang chi tiết, bộ chọn chín chế độ học và nút đến thẻ đầu tiên đã được chỉnh. Các màn học chuyên sâu kế thừa kiểu chữ, màu và thành phần dùng chung. Giữ API, khóa lưu phiên học và tiến độ cũ.

## Phản hồi đúng và sai

Trong Học tập và Kiểm tra ở trang chủ, đáp án sai có dấu ✕, nền nhạt và viền đỏ. Đáp án đúng có dấu ✓ và viền xanh. Ghép thẻ đánh dấu cả hai ô ghép nhầm. Bài học thử xóa dấu khi chọn lại hoặc chuyển câu. Trò ghép thẻ trong học phần giữ nhịp chơi cũ, xóa dấu sau 600 ms. Kiểm tra trong học phần vẫn chấm sau khi nộp.

Đã thử trên Chrome với cả hai giao diện cho ba bài học thử, và dùng dữ liệu mô phỏng cho ghép thẻ và câu đúng/sai trong học phần. Xem [trắc nghiệm](screenshots/zhenda/answer-light.png) và [ghép thẻ](screenshots/zhenda/pairs-dark.png).

## Tên miền production

Dùng [zhenda-app.vercel.app](https://zhenda-app.vercel.app) cho web, ảnh chia sẻ và Android từ 0.3.2. Giữ tên miền cũ trong cùng dự án Vercel để các APK đã cài tiếp tục gọi API trực tiếp. Proxy chuyển hướng 308 các trang cũ khi đọc, giữ đường dẫn và truy vấn. Không bật chuyển hướng toàn miền trong Vercel vì sẽ ảnh hưởng tới API và callback. Trình duyệt tách phiên và dữ liệu học cục bộ theo tên miền. Người dùng có thể cần đăng nhập lại.

## Kiểm chứng và phần còn lại

- ESLint, TypeScript và bản build production đạt. Bốn kiểm thử auth đạt. Bảy nhóm kiểm thử thành phần dùng dữ liệu mô phỏng đạt, gồm đăng nhập, trạng thái Google tắt, thư viện, import Excel và tạo bộ, tiếp tục học, phím tắt và nộp bài.
- Chrome headless đã chạy bốn bài thử đến hết, kiểm tra mở và đóng hộp thoại bằng bàn phím, chuyển giao diện, tải lại và tìm kiếm qua menu di động. Đã mở một học phần công khai và thử lật thẻ. Trang chủ được kiểm tra khi giảm hiệu ứng, khi đặt cỡ chữ gốc 200% và khi đổi chiều rộng từ 320 tới 1440 px.
- Phát hành web qua nhánh `main` và Vercel. Sau khi triển khai, đối chiếu [trang công khai](https://zhenda-app.vercel.app), ảnh chia sẻ, biểu tượng và phản hồi đáp án sai. Kiểm tra đăng nhập với tài khoản production trên thiết bị thật và áp dụng mẫu email cho dịch vụ xác thực là hai việc riêng còn chờ. Không chia sẻ tệp môi trường hay khóa bí mật.
