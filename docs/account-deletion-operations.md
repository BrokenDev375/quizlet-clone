# Tiếp nhận và xử lý yêu cầu xóa tài khoản

## Trạng thái triển khai

Đã nghiệm thu trên Supabase CLI riêng với Auth và PostgREST thật. Kiểm tra lịch sử migration của từng dự án trước khi bật. Không có đường API xóa Auth từ ứng dụng. Biểu mẫu chỉ tạo yêu cầu, cho người dùng xem trạng thái, xác nhận bổ sung hoặc rút yêu cầu.

Mặc định ZHENDA_DELETION_REQUESTS_ENABLED không bật. Trang công khai hiện “Biểu mẫu xóa tài khoản đang tạm đóng” trước cả khi đăng nhập. API với phiên hợp lệ trả 503. Sau khi migration và người vận hành sẵn sàng, đặt biến server này thành true rồi triển khai lại. Cờ chỉ tắt giao diện và API Next.js. Nếu đã chạy migration, người dùng có phiên vẫn gọi được RPC trực tiếp ở Supabase. Khi cần ngừng hoàn toàn, kiểm tra hàng đợi và thu hồi quyền thực thi RPC tạo yêu cầu của authenticated trong đúng dự án. Duy trì khả năng rút yêu cầu đã có.

## Chuẩn bị môi trường

1. Trên môi trường thử, chạy supabase/account_deletion_requests.sql bằng tài khoản quản trị database. Migration tạo bảng và RPC mới, không thay đổi bảng học hiện có. Chạy một lần, lưu lịch sử migration.
2. Kiểm tra quyền sau migration. authenticated chỉ được đọc yêu cầu của chính mình qua RLS, không được trực tiếp chèn, sửa hay xóa bảng. Hai RPC nhận danh tính từ auth.uid(), không có tham số tài khoản.
3. Đặt cờ server thành true. Dùng hai tài khoản thử để chạy toàn bộ quy trình dưới đây, bao gồm đọc chéo, rút yêu cầu, lỗi database, xóa người dùng giả và đối chiếu dữ liệu còn lại.
4. Chỉ bật môi trường production sau khi kiểm tra schema triển khai, dữ liệu liên quan, cách người vận hành theo dõi và phạm vi nội dung công khai. Cờ false dừng tiếp nhận qua API, vẫn giữ yêu cầu cũ trong database.

Không cần service-role key trong web runtime hoặc APK. Người vận hành dùng Supabase Dashboard và SQL Editor với quyền quản trị dự án. Tệp này không cấp quyền hay gửi thông báo cho người khác.

## Người dùng gửi và theo dõi

Mở /xoa-tai-khoan, đăng nhập đúng tài khoản, đánh dấu xác nhận rồi gửi. API xác minh phiên cookie hoặc Bearer như API học hiện có. Mỗi tài khoản có một hàng, gửi lại hoặc mất phản hồi rồi thử lại vẫn trả cùng mã yêu cầu. Không xóa học phần khi tạo yêu cầu.

Sau khi người vận hành xem xét và chuyển sang waiting_confirmation, chủ tài khoản đăng nhập vào trang này, đọc phản hồi rồi bấm xác nhận tiếp tục xử lý. Trạng thái chuyển confirmed và ghi confirmed_at. Có thể rút yêu cầu trước lúc người vận hành xử lý. Mã hiện giữ hàng cancelled hoặc declined để người dùng xem kết quả, không tự mở một yêu cầu mới. Nếu cần mở lại, người vận hành xác minh lại rồi đổi trạng thái waiting_confirmation.

## Người vận hành nhận biết yêu cầu

Chủ dự án phân công người có quyền Dashboard kiểm tra hàng đợi trước khi mở tính năng. Phiên bản này dùng kiểm tra thủ công, chưa có email hoặc thông báo đẩy tự động. Không hứa thời gian xử lý cố định với người dùng.

Trong SQL Editor của đúng dự án, xem các yêu cầu đang chờ bằng truy vấn chỉ đọc.

```sql
select id, account_id, status, created_at, updated_at, confirmed_at
from public.account_deletion_requests
where status in ('requested','reviewing','waiting_confirmation','confirmed')
order by created_at;
```

Đối chiếu account_id với Authentication → Users, không nhận tên tài khoản được gửi trên GitHub làm bằng chứng sở hữu. Mỗi trạng thái và phản hồi trên bảng này đều có thể được chủ tài khoản đọc. Không ghi ghi chú quản trị bí mật hoặc thông tin người khác vào user_message.

Ví dụ dưới đây là mẫu cập nhật thông báo, cần thay mã yêu cầu và tài khoản đã đối chiếu. Không chạy nguyên giá trị giả.

```sql
update public.account_deletion_requests
set status = 'waiting_confirmation',
    user_message = 'Đã kiểm tra yêu cầu. Nếu tiếp tục, học phần, thẻ, thư mục và tiến độ trên máy chủ sẽ bị xóa. Tệp đã tải và bản sao lưu trên thiết bị cần tự dọn. Hãy đăng nhập lại nếu phiên đã cũ, rồi xác nhận tại trang này hoặc rút yêu cầu.',
    confirmed_at = null,
    updated_at = now()
where id = '<request-uuid>'
  and account_id = '<account-uuid>'
  and status in ('requested', 'reviewing');
```

Giải quyết mọi nghi ngờ về quyền sở hữu trong kênh đã xác minh trước khi xử lý. Không yêu cầu người dùng gửi mật khẩu, OTP hoặc token. Nếu chưa đủ điều kiện, dùng reviewing hoặc declined cùng phản hồi rõ ràng.

## Thực hiện xóa sau xác nhận

- Kiểm tra đúng dự án, đúng account_id, trạng thái confirmed và confirmed_at. Kiểm tra quan hệ dữ liệu thực tế, nhất là khi đã thêm bảng mới ngoài schema nguồn. Schema đã diễn tập gồm profiles, sets, cards, study_progress, set_study_sessions, folders và folder_sets. AI v1 chưa phát hành, cần bổ sung phạm vi khi triển khai.
- Kiểm tra Storage, ảnh tải ngoài, bản sao lưu và nhật ký. Liên kết ảnh bên ngoài không chứng minh Zhenda sở hữu hoặc có thể xóa tệp đó.
- Dùng mẫu supabase/account_deletion_operator.sql trong SQL Editor với hai UUID đã đối chiếu. Tệp mặc định để null và dừng. Khi điền, tệp khóa hàng yêu cầu, kiểm tra xác nhận lần cuối và chỉ xóa đúng một auth.users trong cùng giao dịch. Rút yêu cầu đã hoàn tất trước đó làm kiểm tra thất bại. Nếu có Storage thuộc người dùng, mẫu dừng để xử lý riêng, không tự xóa tệp.
- Sau xử lý, kiểm tra Auth, hồ sơ, các bảng liên quan và dữ liệu tài khoản thử khác. Hàng yêu cầu cũng xóa theo tài khoản. Không có trạng thái completed để người đã bị xóa tiếp tục đăng nhập xem.
- Ghi kết quả tối thiểu theo mã yêu cầu trong hồ sơ vận hành riêng, tránh sao chép lại nội dung học và thông tin liên hệ không cần thiết. Giới hạn lưu của hồ sơ vận hành, log và backup cần chủ dự án quyết định theo cấu hình thực tế.

Xóa người dùng không làm mọi access token đã cấp hết hiệu lực ngay. Cần kiểm tra phiên và API sau xóa, xem [hướng dẫn Supabase](https://supabase.com/docs/guides/auth/managing-user-data#deleting-users). Không khẳng định máy chủ đã xóa được dữ liệu ngoại tuyến hoặc tệp .zhenda trên các thiết bị.

## Kiểm thử đã chạy và giới hạn

tests/account-deletion.test.mjs tạo database ngẫu nhiên trên PostgreSQL cục bộ. Migration, quyền SQL, RLS và cascade chạy thật. Auth và HTTP PostgREST là transport giả, không thay thế nghiệm thu Supabase staging. Test tạo hai tài khoản giả, dữ liệu học giả, diễn tập phản hồi, xác nhận, rút, rồi xử lý một tài khoản và kiểm tra tài khoản khác còn nguyên.

Đã đạt 7/7 nhóm mới, lint, build và 10/10 kiểm thử trang web. Chrome desktop với fixture đã xác nhận nút gửi bị khóa trước khi đánh dấu, gửi hiển thị mã yêu cầu, rút hiển thị đúng trạng thái.

Kiểm tra bổ sung bằng tests/local-supabase.mjs trên Supabase CLI 2.122.0 cục bộ, Auth và PostgREST thật. Edge 360×800 sáng/tối, đăng nhập cookie, đọc bằng Bearer, chặn đọc và sửa chéo, gửi lặp, xác nhận, rút, diễn tập SQL xóa tài khoản giả A, API trả 401 với phiên cũ và tài khoản B vẫn dùng được. Chưa xác nhận cấu hình Supabase Cloud bằng kết quả cục bộ.

Để chạy lại, tạo dự án Supabase CLI trống dành riêng cho thử nghiệm, cổng API 56321 và database 56322 trên 127.0.0.1. Chỉ nạp vào tiến trình thử bốn giá trị API_URL, ANON_KEY, SERVICE_ROLE_KEY, DB_URL từ supabase status -o env với tiền tố QA_. Đặt ZHENDA_TEST_PG_MODULE trỏ tới pg, ZHENDA_WEB_TEST tới playwright-core và ZHENDA_BROWSER tới Edge. Chạy node tests/local-supabase.mjs trong thư mục web. Bộ thử tạo schema và bảng đánh dấu ở cụm trống, chỉ dọn tài khoản vừa tạo. Tùy chọn --ai chạy từ cây web chứa migration AI để thử đồng bộ với Gemini mô phỏng. Không đưa các biến QA vào cấu hình ứng dụng.

Mẫu SQL quản trị đã được chạy thật trong database thử, xác nhận dừng khi UUID để trống, dừng khi có Storage thuộc người dùng, và xóa đúng dữ liệu giả sau khi đã xác nhận. NavigationSmokeTest Android đã chạy 4/4 trên bản sao tạm YubanApi36, gồm ba nút hỗ trợ. Realme không được cài hoặc chạy instrumentation trong lượt này.

Trên máy hiện tại, thư viện pg và PostgreSQL thử đã có trong .brand-qa/pg78. Khi chuyển máy, chuẩn bị PostgreSQL thử riêng và thư viện pg (có thể cài ngoài repo), truyền đường dẫn qua ZHENDA_TEST_PG_MODULE nếu pg không ở node_modules. Chỉ dùng thông tin đăng nhập của cụm thử cục bộ.

```powershell
$env:ZHENDA_TEST_PG_MODULE = (Resolve-Path ../.brand-qa/pg78/node_modules/pg).Path
$env:ZHENDA_TEST_PG_PORT = '15478'
# Nạp ZHENDA_TEST_PG_PASSWORD của cụm thử bằng cách riêng, không ghi vào lịch sử chia sẻ.
node --test --test-force-exit tests/account-deletion.test.mjs
```

Thiết kế RLS và RPC đối chiếu [RLS Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security) và [database functions](https://supabase.com/docs/guides/database/functions).
