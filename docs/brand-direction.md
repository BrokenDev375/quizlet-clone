# Thương hiệu Zhenda cho web và Android

Ngày 17/12/2026, chủ dự án chọn **Zhenda** làm tên duy nhất. Viết hoa chữ Z và giữ tên trên một dòng. Dùng biểu tượng Z kèm ngôi sao bốn cánh ở góc dưới bên phải. Câu giới thiệu vẫn là “Tự học ngoại ngữ, luôn có bạn đồng hành.”

- Web dùng tím chàm, san hô và các nền pastel. Xem [giao diện và ảnh kiểm thử](zhenda-web.md). Tên, đường nét biểu tượng và tên tệp mẫu Excel nằm trong `src/lib/brand.ts`. Ảnh chia sẻ dùng `public/zhenda-social.png`.
- Android 0.3.1 dùng cùng biểu tượng, phông Nunito, màu chàm và linh vật gấu trúc. Giữ mã ứng dụng và chữ ký để cập nhật tại chỗ.
- Tên hiển thị của dịch vụ xác thực cần kiểm tra riêng theo [hướng dẫn cấu hình](auth-branding.md). Chưa xác minh tình trạng tên miền và nhãn hiệu Zhenda.

## Linh vật

Giữ dáng gấu trúc đeo tai nghe san hô và cầm sách vàng. Logo ứng dụng vẫn là chữ Z kèm ngôi sao. Tệp gốc trên Android nằm ở `app/src/main/res/drawable/panda.xml`.

Hướng đã được ủng hộ gồm dấu Z trên tai nghe, mảng lông quanh mắt đặc trưng và bốn biểu cảm vui vẻ, suy nghĩ, động viên, chúc mừng. Bản web trên máy đã có dấu Z trên tai nghe. Android 0.3.1 chưa có dấu này. Mảng lông mắt mới và các biểu cảm vẫn đang chờ thiết kế. “Zhen” là tên gợi ý, chưa chốt. Chưa đối chiếu hình ảnh ngược hoặc xác nhận quyền độc quyền.

---

# Lịch sử nhận diện trước ngày 17/12/2026

Các mẫu và quyết định dưới đây ghi lại phiên bản trước khi đổi tên.

# Thương hiệu Yuban SelfLingo cho web và Android

Chủ dự án đã chọn **Yuban SelfLingo** và hướng **B — san hô → hồng → tím** trong hội thoại ngày 16/12/2026. Quyết định này thay thế danh sách tên nháp phía dưới. Theo phản hồi rằng vòng đầu đổi quá nhiều, bản sửa 2 đã trở về cấu trúc giao diện hiện tại. Bản sửa 3 tăng màu nhấn, icon đa sắc, nền thẻ và gradient. [Bản sửa 4](prototypes/yuban/README.md) thêm header chuyển màu đậm, chữ trắng và các nút/ô tìm kiếm trắng. Hướng B đã được áp dụng vào mã website và chủ dự án đã duyệt phát hành. Kết quả kiểm tra và các phần chưa xác minh nằm trong [báo cáo phát hành](yuban-release-checks.md).

## Nhận diện được chọn và phạm vi đã áp dụng

- Header sáng: `linear-gradient(110deg, #c43c30, #b92a68 60%, #6d28d9)`. Header tối: `linear-gradient(110deg, #8e2929, #832047 60%, #4c1d95)`.
- Màu chính san hô `#c43c30`, tiêu đề nhấn san hô → hồng → tím; nút chính san hô → hồng. Header dùng chữ trắng, ô tìm kiếm và nút tạo màu trắng với chữ đậm.
- Dùng biểu tượng Y và cách xếp chữ từ mẫu B cho Navbar, Footer, đăng nhập/đăng ký, favicon, icon Apple và ảnh chia sẻ. Cấu hình tên dùng chung ở `src/lib/brand.ts`; màu và theme ở `src/app/globals.css`.
- Áp dụng màu nhấn vào thư viện, khám phá, hồ sơ, thư mục, tạo/sửa thẻ và các màn hình học. Giữ bốn chế độ ở trang chủ, chín chế độ ở chi tiết bộ và cấu trúc flashcard hiện có. Giữ màu đúng/sai và bảng màu thư mục đã lưu.
- Đổi tên file mẫu import thành `mau_nhap_the_yuban.xlsx`. Giữ domain, repo, tên package kỹ thuật và hai tiền tố lưu tiến độ cũ để tương thích.
- Còn cần duyệt trực quan trên desktop/mobile, thử các luồng có đăng nhập và rà tên trên email xác thực/Google OAuth trong cấu hình dịch vụ. Theme và icon Android sẽ được áp dụng khi tạo project Compose.

Đợt kiểm tra phát hành đã thử thêm các component đăng nhập email, thư viện, import/tạo bộ, học tiếp và nộp bài với API/auth fixture. Đã sửa phím tắt học bắt phím trong ô nhập và thêm xử lý Google provider chưa bật. Kiểm tra trực tiếp Supabase xác nhận email bật, Google tắt; chưa có quyền quản trị để thay template email hoặc consent branding. [Hướng dẫn cấu hình và mẫu email](auth-branding.md) đã được chuẩn bị.

Kiểm tra mã website ngày 16/12/2026: `npm.cmd run lint` đạt với 0 lỗi/cảnh báo; `npm.cmd run build` đạt cả biên dịch và TypeScript; `npm.cmd run test:api` đạt 7/7. Bản production chạy local ở `http://127.0.0.1:3000` trả HTTP 200 cho trang chủ, đăng nhập, đăng ký, khám phá và bốn tài nguyên thương hiệu. Kiểm tra HTML/CSS xác nhận metadata, header, bốn chế độ trang chủ, chín chế độ chi tiết bộ và các định danh lưu cũ. Đây là kiểm tra mã/HTTP/DOM, chưa phải kiểm chứng hình ảnh hoặc luồng đăng nhập thực tế. Bộ mẫu độc lập vẫn đạt 22 nhóm DOM và 278 cặp tương phản sau khi đổi mặc định sang B; kết quả này không thay thế kiểm tra trực quan website thật.

## Tên và cách trình bày đã chốt

| Thành phần | Quyết định |
|---|---|
| Tên đầy đủ | Yuban SelfLingo |
| Tên gọi chính | Yuban |
| Dòng phụ | SelfLingo |
| Pinyin giải thích tên | Yǔbàn |
| Chữ Hán giải thích tên | 语伴 |
| Ý nghĩa | Người bạn đồng hành luyện ngôn ngữ |
| Câu giới thiệu | Tự học ngoại ngữ, luôn có bạn đồng hành. |

Viết **Yuban** và **SelfLingo** đúng cách viết hoa trên. Tên hiển thị đầy đủ dùng một dấu cách giữa hai phần, không dùng dấu gạch nối. Trên logo và phần đầu trang, ưu tiên Yuban nổi bật và SelfLingo nhỏ hơn. Khi không gian hạn chế, dùng Yuban. Pinyin có dấu và chữ Hán được dùng khi giải thích ý nghĩa tên.

Giữ các nhãn quen thuộc “Thư viện của tôi”, “Tiếp tục ngay” và “Tạo học phần”. Đổi các nội dung mang thương hiệu sang Yuban SelfLingo. Giữ bố cục, font sans và thứ tự các khối hiện tại. Dùng hướng san hô–hồng–tím, kèm icon đa sắc. Hướng xanh ngọc được giữ trong bản mẫu để tham khảo. Tên miền mới, tên repo, thư mục và applicationId Android chưa được quyết định qua lần chốt này.

## Định vị sản phẩm

Từ bộ thẻ của bạn, ôn kiến thức và luyện cách sử dụng qua nghe, nói, đọc và hội thoại.

Ưu tiên trải nghiệm tự học, học tiếp được từ lần trước và dùng lại cùng một bộ thẻ trong nhiều bài luyện. Phần giới thiệu sản phẩm cần thể hiện được cả ôn kiến thức và luyện ngôn ngữ. AI được giới thiệu tại các chức năng thực sự dùng AI.

Thương hiệu hướng đến việc tự học ngoại ngữ, có dấu ấn tiếng Trung qua tên pinyin và ý nghĩa 语伴. Nội dung giới thiệu cần phản ánh mức hỗ trợ hiện có cho tiếng Trung và tiếng Anh. Các chế độ flashcard vẫn dùng được cho môn học khác. Thiết kế dự kiến tiếp tục dùng giao diện tiếng Việt cho người dùng hiện tại.

## Lịch sử bảy tên nháp trước khi chốt

Các cách đọc, ý nghĩa và đánh giá dưới đây ghi lại vòng đề xuất đầu tiên. Danh sách này đã khép lại sau quyết định chọn Yuban SelfLingo.

| Tên | Cách đọc dự kiến | Ý tưởng | Đánh giá sơ bộ |
|---|---|---|---|
| Vuntri | vun-tri | Gợi “vun trí”, tích lũy kiến thức từng ngày. | Ưu tiên xem xét. Ngắn, hợp nhiều môn. Có tên doanh nghiệp Vuntri Solutions xuất hiện trên web, cần rà kỹ thêm. |
| Onnhi | ôn-ni | Tên tự tạo, gợi ôn tập và nhịp học. | Ưu tiên xem xét. Có thể làm biểu tượng chữ O, cần thử xem người dùng có nhớ đúng hai chữ n không. |
| Nhịp Học | nhịp-học | Học đều và tiếp tục theo nhịp cá nhân. | Ưu tiên xem xét nếu chọn tên thuần Việt. Dễ hiểu nhưng mang tính mô tả, khó nổi bật trong tìm kiếm hơn hai tên trên. |
| Gomtri | gom-tri | Gợi gom kiến thức thành thư viện riêng. | Giảm ưu tiên. Đã có doanh nghiệp dùng tên GOMTRI. |
| Lumori | lu-mo-ri | Tên tự tạo, âm mềm, phù hợp hướng giao diện nhẹ nhàng. | Loại khỏi danh sách ngắn vì đã có ứng dụng dùng tên Lumori. |
| Nuvori | nu-vo-ri | Tên tự tạo, thử cho hướng sản phẩm quốc tế. | Loại khỏi danh sách ngắn vì đã có nhiều ứng dụng dùng tên Nuvori. |
| Kivora | ki-vo-ra | Tên tự tạo, thử cho hướng sản phẩm quốc tế. | Loại khỏi danh sách ngắn vì đã có KIVORA Study Companion với flashcard và bài kiểm tra. |

## Lịch sử ba phương án sơ bộ

| Tên | Câu giới thiệu thử | Cách dùng trong sản phẩm | Gợi ý nhận diện |
|---|---|---|---|
| Vuntri | Mỗi ngày, hiểu thêm một chút. | “Học tiếp trên Vuntri”, “Thư viện Vuntri”. | Biểu tượng hai trang thẻ tạo dáng chữ V. Nền sáng ấm, chữ màu mực, điểm nhấn xanh ngọc. |
| Onnhi | Ôn đều, nhớ lâu, dùng được. | “Học tiếp trên Onnhi”, “Thư viện Onnhi”. | Chữ O tạo từ hai mặt thẻ, có khoảng hở biểu thị tiến độ. Nền trung tính và điểm nhấn cam san hô. |
| Nhịp Học | Giữ nhịp học mỗi ngày. | “Tiếp tục cùng Nhịp Học”, “Thư viện của bạn”. | Biểu tượng ba đoạn thẻ tăng dần. Chữ có dấu rõ ràng và điểm nhấn xanh ngọc. |

Vòng nháp ban đầu ưu tiên Vuntri và Onnhi. Sau đó chủ dự án yêu cầu sắc thái tiếng Trung, tên viết bằng pinyin và đã chọn Yuban SelfLingo.

Các ví dụ tên cũ phía trên chỉ lưu làm lịch sử. Bản mẫu Yuban hiện có logo chữ và biểu tượng minh họa, chưa chốt logo phát hành và chưa chụp ảnh giao diện để kiểm chứng trực quan.

## Kết quả rà web của vòng tên nháp

Đã tìm tên chính xác trên web và truy vấn theo tên miền Google Play, App Store. Một số nguồn dẫn đến việc giảm ưu tiên các tên dưới đây.

- [Danh mục Dun & Bradstreet](https://www.dnb.com/business-directory/za/limpopo/letaba/management-scientific-and-technical-consulting-services/companies?page=3) có VUNTRI SOLUTIONS (PTY) LTD.
- [Danh mục doanh nghiệp Cinco Días](https://cincodias.elpais.com/directorio-empresas/empresa/479146/gomtri) có GOMTRI SL.
- [App Store](https://apps.apple.com/us/app/fix-your-photos-lumori/id6751910356) có ứng dụng chỉnh ảnh Lumori.
- [Google Play](https://play.google.com/store/apps/details?id=com.nurori.app) có Nuvori dành cho tạo video AI.
- [Trang giới thiệu KIVORA Study Companion](https://kivora-study-companion-app.base44.app/about) mô tả các chức năng tạo bài luyện, flashcard và theo dõi tiến độ.

Các kết quả trên thuộc vòng tên nháp, chưa kiểm tra tên Yuban, SelfLingo hoặc tổ hợp Yuban SelfLingo. Tình trạng đăng ký tên miền, tài khoản mạng xã hội và nhãn hiệu cho tên đã chọn vẫn chưa được xác minh. Đây là việc còn mở, không thay đổi quyết định tên của chủ dự án và có thể được rà song song khi dựng mẫu giao diện.

## Bước triển khai tiếp theo

1. Dùng Yuban SelfLingo, cách trình bày và câu giới thiệu đã chốt để chuẩn bị bản mẫu. Rà tên trùng và phương án tên miền song song.
2. Đã sửa mẫu theo hướng giữ bố cục hiện tại trên ba màn hình trang chủ, thư viện và chi tiết bộ thẻ. Thử nhận diện xanh ngọc hoặc san hô, dùng bản “Gốc” mô phỏng để đối chiếu. Kiểm tra trực quan còn mở do công cụ browser bị lỗi.
3. Đã chọn B và đưa biểu tượng từ mẫu vào mã website. Duyệt bản chạy thực tế trước khi phát hành.
4. Rà các luồng có đăng nhập, email xác thực và tên Google OAuth; sau đó kiểm tra trên production. Giữ khóa lưu tiến độ cũ theo kế hoạch 3A để bảo toàn dữ liệu.

Có thể chuẩn bị Gradle và điều hướng Android song song. Tên hiển thị Android dùng cùng thương hiệu Yuban SelfLingo. Package ID và theme Compose được hoàn thiện trong các đầu việc tương ứng.
