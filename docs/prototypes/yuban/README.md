# Bản mẫu giao diện Yuban SelfLingo

**Đã chọn hướng B — san hô → hồng → tím.** Trang xem mẫu mở B mặc định; A và bản gốc mô phỏng được giữ để đối chiếu. Nhận diện B đã được đưa vào mã website local. Đây vẫn là bộ mẫu độc lập, không kết nối tài khoản hay dữ liệu thật.

Bản sửa 4 bổ sung header có nền chuyển màu đậm theo phản hồi tiếp theo của chủ dự án. Giữ cấu trúc, font và kích thước từ bản sửa 2 cùng phần màu đa sắc của bản sửa 3. Lớp màu riêng trong `color.css` áp dụng cho hai mẫu Yuban. Bản gốc mô phỏng giữ nguyên màu cũ.

| Hướng | Nhận diện đang thử |
|---|---|
| Gốc — Mô phỏng | Tên Quizlet, màu xanh tím và cấu trúc từ mã nguồn hiện tại. Dùng dữ liệu mẫu để đối chiếu với Yuban. |
| A — Xanh ngọc đa sắc | Header xanh ngọc → xanh lam → tím, chữ trắng. Nút và ô tìm kiếm trắng nổi trên nền header. Giữ màu đa sắc cho các ô chức năng. |
| B — San hô đa sắc | Header san hô → hồng → tím, chữ trắng. Cùng cách xử lý tìm kiếm và thao tác như A. Giữ màu đa sắc cho các ô chức năng. |

## Những phần giữ theo mã hiện tại

- Trang chủ căn giữa, hai nút chính, thẻ mẫu rộng nằm phía dưới và lưới bốn chế độ học.
- Thư viện giữ thứ tự tiêu đề và nút tạo → bốn khối thống kê → thẻ thư mục → danh sách học phần với tìm kiếm và bộ lọc dạng pill.
- Trang bộ thẻ giữ tiêu đề và thao tác, banner học tiếp, lưới chín chế độ theo thứ tự hiện có, thẻ lật rộng, thanh điều khiển, tác giả và danh sách thuật ngữ.
- Header giữ điều hướng bên trái, ô tìm kiếm giữa và thao tác bên phải. Footer giữ lưới bốn cột.

Bản “Gốc” là mô phỏng từ `src/app/page.tsx`, `src/app/(dashboard)/dashboard/page.tsx` và `src/app/sets/[id]/page.tsx`, chưa là ảnh chụp hoặc bản render trực tiếp các component production. Nội dung học phần là dữ liệu minh họa chung.

## Mở bản mẫu

Chạy lệnh sau trong thư mục `quizlet-clone`.

```powershell
npm.cmd run preview:brand
```

Mở [trang xem thử trên máy](http://127.0.0.1:4173/). Máy chủ chỉ lắng nghe tại địa chỉ loopback. Dừng bằng Ctrl+C tại terminal đang chạy lệnh.

Cũng có thể mở `index.html` trực tiếp bằng trình duyệt. Máy chủ local là cách ưu tiên để trình duyệt xử lý các trang nhúng nhất quán.

## Cách đánh giá

1. Dùng các nút nhận diện để chọn Gốc/A/B. Chọn “Gốc ↔ Mẫu đang chọn” để đối chiếu bản gốc mô phỏng với A hoặc B trên cùng màn hình.
2. Chuyển giữa Trang chủ, Thư viện và Bộ thẻ. Trong bản mẫu, nút bắt đầu, học thử, học tiếp và đường dẫn thư viện cũng điều hướng được.
3. So sánh ở khung máy tính 1280 × 960 và điện thoại 390 × 844. Khung được thu nhỏ khi vùng xem không đủ rộng, nội dung bên trong vẫn dùng kích thước viewport đã chọn. Cuộn trong khung để xem phần dưới trang.
4. Thử Nền tối cho cả hai hướng.
5. Trong thư viện, tìm “mo loi”, lọc Tiếng Trung/Tiếng Anh hoặc nhập từ không có kết quả. Mở bộ “Mở lời bằng tiếng Trung”.
6. Trong bộ thẻ, thử lật, chuyển, trộn thẻ, nút tiếp tục ở thẻ 8 và học lại từ đầu. Danh sách hiển thị đủ 12 thuật ngữ mẫu. Có phím Space và mũi tên. Nút loa dùng TTS của trình duyệt khi hỗ trợ giọng zh-CN.

Tập trung đánh giá mức gần với giao diện hiện tại và màu nhận diện phù hợp. Bản sửa 2 đã bỏ bố cục hero hai cột, sidebar thư viện, sidebar tiến độ, nhóm ba lộ trình học và font serif của vòng đầu. Bản sửa 3 giữ bố cục đó, tăng màu ở icon, nút, nền thẻ, vùng sáng trang chủ và banner học tiếp. Logo chữ Yuban và biểu tượng nét chữ Y vẫn là phương án minh họa, chưa phải bộ logo phát hành được chọn.

## Phạm vi

- Ba màn hình dùng dữ liệu tự soạn, cùng một tài khoản mẫu và cùng tiến độ 7/12 thẻ.
- Các chế độ ngoài Flashcard và thao tác tạo/sửa hiển thị thông báo giới hạn bản mẫu. Chưa nối Auth, database, Gemini hay lưu tiến độ thật.
- Thư viện có ba bộ mẫu. Chỉ bộ “Mở lời bằng tiếng Trung” có màn hình chi tiết tương tác trong phạm vi lần này.
- CSS và JavaScript nằm trong thư mục này. Giao diện production và các khóa lưu dữ liệu cũ chưa thay đổi.
- Chưa commit, push hoặc deploy các bản mẫu. Thư mục `docs` không được Next.js phục vụ như trang production.

## Kiểm chứng đã thực hiện

- `npm.cmd run lint` và kiểm tra cú pháp JavaScript.
- Kiểm thử jsdom bên ngoài dependency của app, gồm 18 tổ hợp nhận diện/màn hình/sáng-tối cùng các luồng điều hướng, lọc, tìm không dấu, ký tự đặc biệt, học tiếp, lật/trộn thẻ, bàn phím, menu và đồng bộ hai khung. Tổng cộng 22 nhóm tình huống đã qua. Có kiểm tra cấu trúc bốn chế độ ở trang chủ, bốn thống kê cùng hai thư mục ở dashboard và chín chế độ ở trang bộ thẻ.
- Ba file CSS được phân tích cú pháp bằng PostCSS. Lớp `color.css` được kiểm tra không chứa thuộc tính thay đổi kích thước hoặc bố cục. 278 cặp màu đã đo đạt tương phản tối thiểu 4.5, gồm chữ chính/phụ, điểm đầu/cuối gradient, icon trắng và nền thẻ có màu ở cả hai chế độ sáng/tối. Có thêm kiểm tra chữ trắng trên các điểm nội suy gradient header, trạng thái chọn, nút, avatar, logo và chữ nhập/tìm kiếm. Đây là kiểm tra các cặp màu đã chọn, không thay thế kiểm tra trực quan.
- Chưa có kiểm chứng bố cục bằng trình duyệt hoặc ảnh chụp. Browser access host báo unavailable, lần truy cập Chrome qua Computer Use bị hết phiên. Kiểm thử DOM không xác nhận độ tràn, độ vừa khung, phông chữ hoặc hình thức thực tế.

Cần kiểm tra trực quan trong trình duyệt và so sánh với giao diện cũ trước khi xác nhận hướng thiết kế để áp dụng lên sản phẩm.
