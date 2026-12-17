# API dùng chung cho Web và Android

Base URL là origin HTTPS của Next.js hiện có. Gửi JSON với Content-Type application/json. ID bộ, thẻ và thư mục là UUID. Không cần migration mới cho API. Các bảng và RLS trong `supabase/schema.sql` phải có trên môi trường chạy. Giữ nguyên dự án Supabase, cấu hình NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY và GEMINI_API_KEY ở môi trường Next.js. Chỉ hai biến Supabase công khai được phép dùng phía client.

## Phiên đăng nhập

- Web tiếp tục dùng cookie Supabase SSR cùng origin. Android đăng nhập bằng Supabase Auth của cùng dự án. Gửi `Authorization: Bearer <access_token>` cho Next.js. Khi 401, làm mới phiên bằng SDK rồi thử lại một lần. Không gửi refresh token đến các API nghiệp vụ.
- Web gửi email và mật khẩu một lần qua `POST /api/auth/login`, sau đó gọi `GET /api/auth/me` để xác minh cookie trước khi mở thư viện. API này trả `{ "user": { "id": "..." } }` khi đã xác minh hoặc `{ "user": null }` nếu chưa có phiên. Phản hồi dùng `private, no-store`. Mỗi API nghiệp vụ vẫn tự xác minh quyền truy cập.
- Nếu có Authorization, server chỉ dùng Bearer. Server xác minh với Auth, truy vấn dưới JWT người dùng và áp dụng RLS. Không truyền owner_id hoặc user_id để chọn người ghi. Header tùy chọn `X-Study-User` cho phép chặn thao tác nếu web đã chuyển tài khoản trong lúc chờ gửi.
- Khách có thể xem hồ sơ, tìm và học bộ công khai. Cần đăng nhập để truy cập thư viện cá nhân, ghi dữ liệu, đồng bộ và gọi AI. Các API auth cũ và callback dành cho web vẫn được giữ.
- Lỗi trả `{ "error": "..." }`, có thể kèm `fields`. Mã thường gặp gồm 400 dữ liệu sai, 401 thiếu hoặc hết phiên, 403 từ chối truy cập, 404 không tìm thấy hoặc không đọc được, 409 xung đột, 413 quá lớn, 415 sai kiểu nội dung, 429 quá nhiều yêu cầu, 5xx lỗi dịch vụ.

## Thư viện

| Method | /api/... | Dữ liệu |
|---|---|---|
| GET | sets | Trả `{sets}` của tài khoản với card_count. Thêm `?scope=public&q=english` để tìm bộ công khai. |
| GET | sets/{id} | Trả `{set,cards}`. Thẻ đã giải mã cả định dạng phiên âm cũ và được sắp theo position, id. |
| POST | sets | Gửi title, description tùy chọn, is_public, cards và folderIds tùy chọn. Trả `{set}`. |
| PATCH | sets/{id} | Gửi các trường cần đổi. Gửi version bằng updated_at đã đọc để phát hiện sửa đồng thời. Nếu gửi cards thì gửi **toàn bộ danh sách**, giữ id thẻ cũ, bỏ id thẻ mới. Bỏ một thẻ khỏi danh sách sẽ xóa thẻ và tiến độ liên quan theo cascade. |
| DELETE | sets/{id} | Xóa bộ thuộc tài khoản và trả id. |
| GET | profiles/{username} | Trả profile và danh sách sets công khai. |
| GET / POST | folders | Đọc `{folders,missingTable}` hoặc tạo thư mục bằng name, description, color. |
| GET / PATCH / DELETE | folders/{id} | Đọc `{folder,sets}`, sửa bằng name, description, color hoặc xóa. |
| PUT / DELETE | folders/{id}/sets/{setId} | Thêm hoặc gỡ liên kết, trả `{ok:true}`. |

Ví dụ tạo bộ thẻ với tối thiểu hai thẻ. Các trường phonetic, example_sentence và image_url là tùy chọn.

```json
{
  "title": "Đồ uống",
  "is_public": false,
  "cards": [
    { "term": "tea", "definition": "trà" },
    { "term": "milk", "definition": "sữa" }
  ]
}
```

## Học và đồng bộ

| Method | /api/... | Dữ liệu |
|---|---|---|
| POST | study/generate | Gửi setId, mode=test, questionCount 1–500, enabledTypes. Hoặc mode=learn, batchSize 1–50, progress tùy chọn theo cardId. Nếu bỏ progress, server đọc tiến độ đã lưu của người dùng. Trả `{questions}`. |
| POST | study/submit | Gửi setId và answers, mỗi mục gồm cardId, type, answer, tfDisplayDef với true_false và previous tùy chọn. Trả results theo thứ tự, correctCount và score 0–100. Không tự ghi database. |
| GET / DELETE | progress/{setId} | Đọc `{progress}` hoặc đặt lại kết quả của tài khoản cho bộ này. |
| POST | progress/sync | Gửi setId và progress gồm 1–100 mục. Mỗi mục cần card_id, status (new, learning, mastered), correct_count, incorrect_count. Ghi đè giá trị, không cộng dồn. |
| GET / PUT / DELETE | progress/{setId}/session | Đọc `{session}` hoặc null trong session, ghi last_mode, last_card_index, last_batch_index (đếm từ 0), hoặc xóa vị trí. |
| POST | ai/{mode} | dialogue, grammar, reading, sentences, translate nhận cards (1–20 thẻ) và setTitle. Giữ cấu trúc kết quả riêng như các route cũ. Giới hạn 128 KB và 12 lượt/phút/tài khoản trên mỗi tiến trình. |

Các loại câu hỏi gồm mc_term_to_def, mc_def_to_term, true_false, written và cloze_fill_blank. Cấu trúc QuizQuestion và CardProgressState nằm trong `src/lib/quiz/question-generator.ts`. Bài luyện trả cả đáp án để hỗ trợ chấm tại thiết bị, không dùng làm chứng nhận điểm thi. Web chấm từng câu Learn ngay trên máy. Với Test, web có thể sinh và chấm cục bộ khi mất mạng hoặc trên 500 câu.

## Giới hạn và kiểm tra triển khai

- Chưa có giao dịch SQL cho thao tác lưu nhiều bảng. Khi tạo, bộ mới ở chế độ riêng tư trong lúc ghi và server thử dọn nếu lỗi. Khi sửa, ghi từng lô 500, sau đó mới xóa thẻ bỏ đi. Nếu lỗi giữa các lô, có thể có dữ liệu cập nhật một phần. Đọc lại bản hiện tại trước khi thử lại. Dữ liệu JSON gửi lên tối đa 4 MB, bộ quá lớn cần kiểm tra giới hạn phản hồi của hosting.
- Tiến độ trên server là trạng thái được ghi gần nhất. testedTypes và dữ liệu chưa đồng bộ vẫn ở thiết bị. Web tách khóa localStorage theo tài khoản và bộ, không tự gán khóa cũ chưa rõ chủ. Chưa có hàng đợi bền vững khi tắt máy. Giới hạn AI theo tiến trình không thay thế quota chung của nhà cung cấp.
- Khi kiểm tra đăng nhập bằng email, chặn yêu cầu trực tiếp từ trình duyệt đến Supabase và giữ kết nối giữa máy chủ Next.js và Supabase. Kiểm tra tự điền, mở thư viện, tải lại và đọc bộ riêng. Sai mật khẩu, mất mạng hoặc thiếu cookie phải có thông báo trên biểu mẫu.
- Chạy `npm run test:api` bằng Node 24 trong checkout không chạy next dev. Kiểm thử tạo Next dev và Supabase giả lập cục bộ, không cần khóa production. Chạy `npm run build` để kiểm tra TypeScript và production build.
- Trước khi triển khai, thử với hai tài khoản trên Supabase staging có RLS thật. Xác nhận bộ riêng tư, tạo và sửa bộ >1.000 thẻ, bảo toàn ID, phiên web và Android, quyền thư mục, đổi tài khoản, reset tiến độ và gọi AI bằng khóa staging. Không chạy lại toàn bộ schema trên database đang hoạt động.
