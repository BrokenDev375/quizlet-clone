# Nghiệm thu hỗ trợ và quyền riêng tư 10.3

Ba trang công khai hoạt động khi chưa đăng nhập. Khi chưa triển khai cơ sở dữ liệu hoặc chưa bố trí người xử lý, giữ ZHENDA_DELETION_REQUESTS_ENABLED tắt. Trang hướng dẫn phải hiển thị rõ biểu mẫu đang tạm đóng. GitHub Issues chỉ dùng cho báo lỗi công khai.

## Đã kiểm tra

- Đăng xuất xóa phiên. Người học có thể dọn riêng bản tải ngoại tuyến và tệp chuyển.
- Mô tả đầu vào Gemini bao gồm tạo câu trong Luyện nói và phiên âm nếu có trong bài dịch. Không cam kết thời hạn lưu log hoặc hạn trả lời cố định.
- Mười ca trang web, bảy nhóm API/PostgreSQL, thêm diễn tập Supabase CLI với Auth và PostgREST. Edge ở 360 px thử cả hai giao diện. Xem [kịch bản và cách chạy lại](account-deletion-operations.md).
- Android mở ba liên kết từ mục Cá nhân. Các liên kết mới cần bản sau 0.18.0.

## Trước khi mở tiếp nhận trên cloud

1. Kiểm tra đúng dự án staging, schema, RLS, tài khoản thử, dữ liệu liên quan và quy trình xác minh. Không áp lại schema.sql lên dự án đã dùng.
2. Chốt người kiểm tra Dashboard và xử lý hàng đợi. Đối chiếu migration trên production rồi bật biến server đúng môi trường. Thử một yêu cầu trên tài khoản thử và rút lại. Không xóa tài khoản thật để nghiệm thu.
3. Trước khi mở rộng AI, xác minh gói dịch vụ, hạn mức, đối tượng và khu vực sử dụng theo [điều khoản Gemini](https://aistudio.google.com/docs/terms). Kiểm tra cả luồng AI cũ. Không dùng nội dung riêng của người học để thử.
