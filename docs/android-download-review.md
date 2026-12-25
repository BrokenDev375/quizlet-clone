# Rà soát trang tải Android 10.1

Ngày 25/12/2026. Worktree `zhenda-download`, nhánh `feature/zhenda-android-download`, gốc `4f68c00`. Chưa commit, push hoặc deploy trang.

Agent triển khai đã báo cáo kiểm tra Chrome ở 1280×800 và 360×800, sáng/tối, Tab, sao chép SHA-256 và kênh tạm tắt. Đợt rà soát này kiểm tra diff và chạy lại lint, build, kiểm thử HTTP. Chưa lặp lại kiểm tra giao diện bằng trình duyệt.

## Điều chỉnh sau rà soát

- `src/lib/android-release.ts` kiểm tra đúng mã `com.yuban.selflingo`, Android API từ 26, số phiên bản nguyên an toàn, giới hạn kích thước APK và ghi chú, quan hệ giữa phiên bản tối thiểu và phiên bản phát hành. URL tải từ chối thông tin đăng nhập và fragment để phù hợp bộ cập nhật Android.
- Hướng dẫn debug bổ sung bước kiểm tra sao lưu và thông tin đăng nhập, giữ đủ dữ liệu theo tài khoản/hồ sơ rồi gỡ bản debug trước khi cài release. Nội dung nêu rõ việc gỡ xóa dữ liệu riêng của app.
- Phiếu tiếp quản `START-HERE.md` ở thư mục cha đã cập nhật sang bản 10.1 hiện có.

## Kết quả chạy lại

- `npm run lint` đạt, không lỗi hoặc cảnh báo.
- `npm run build` đạt, không xuất hiện cảnh báo tracing. Route `/tai-ung-dung` được tạo dạng động.
- `node --test --test-force-exit tests/android-download.test.mjs` đạt 7/7. Ca mới thử riêng 10 biến thể metadata không tương thích và xác nhận không có nút tải.
- Đã kiểm tra `.next/server/app/tai-ung-dung/page.js.nft.json` chứa `public/android/updates/release.json`.

## Khi triển khai

Commit các tệp trang tải trong worktree sau khi rà lại diff. Không đưa `.env.local` vào Git. Kiểm tra main trên remote trước khi merge. Sau deploy, xác nhận khách mở trang được, nút tải đúng URL và tệp có SHA-256 khớp metadata. Bản 0.18.0/code 24, APK và kênh cập nhật đã công khai từ mốc trước. Chưa thay đổi metadata production trong lần rà soát này.
