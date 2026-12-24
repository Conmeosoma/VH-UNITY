# VH-UNITY

## Giai đoạn 1 · Unity Hub 4.0.4 trên Windows

**Đã dừng trước khi sửa.** Bản MSIX `UnityTechnologies.UnityHub_4.0.4.65535_x64__2vrhnee42bhxm` có chữ ký và danh mục kiểm tra toàn vẹn. Không có `app/resources/app.asar` để giải nén bằng @electron/asar.

### Cấu trúc đã kiểm tra

- Trong thư mục gói, `app/assets/i18n/<mã>/` chứa 25 tệp JSON cho mỗi ngôn ngữ. Các mã hiện có là `de`, `en`, `es`, `fr`, `ja_jp`, `ko_kr`, `pt_br`, `ru`, `zh_cn`, `zh_tw`.
- `en/preferences.json` chứa phần mô tả chọn ngôn ngữ ở khóa `APPEARANCE_LANGUAGE_DESC`. Trong `app/Unity Hub.exe`, ngay sau các khóa giao diện chọn ngôn ngữ là chuỗi tên của 10 ngôn ngữ. Các mã cũng nằm liền nhau trong tệp thực thi. Có dấu hiệu danh sách được biên dịch sẵn. Chưa xác nhận Hub có cơ chế nạp thêm ngôn ngữ ngoài gói.
- Cả 250 tệp JSON đều khớp SHA-512 trong `app/checksums.json` và có tên trong `AppxBlockMap.xml`. Kiểm tra tĩnh chưa xác định thời điểm Hub kiểm tra các tệp hoặc cách Hub xử lý khi nội dung thay đổi.

### Kiểm tra lại sau khi cập nhật

Trên Windows có Node.js 24, chạy `node inspect.mjs` trong thư mục repo. Script chỉ đọc và tự tìm gói của người dùng hiện tại. Có thể truyền đường dẫn gốc của bản sao MSIX làm đối số đầu tiên.

So sánh số tệp JSON, số mã băm khớp và số tệp có trong danh mục MSIX theo từng ngôn ngữ. Script tìm các chuỗi UTF-8 của bản 4.0.4 trong EXE. Nếu cấu trúc thay đổi, cần kiểm tra lại thủ công. Script không xác minh chữ ký số và không cài bản dịch.

### Hướng tiếp theo

Ưu tiên tìm cơ chế nạp ngôn ngữ do Unity hỗ trợ. Có thể chuẩn bị bản dịch ngoại tuyến từ bản sao thư mục tiếng Anh và kiểm tra riêng trước khi có cách tích hợp. Chỉ thêm thư mục vi chưa bảo đảm có mục Tiếng Việt trong Settings → Appearance → Language.

Chưa sửa tệp gốc nên không có thay đổi cần khôi phục. Toàn bộ 25 tệp tiếng Anh còn chờ dịch. Chưa tạo bộ cài, script khôi phục, bảng thuật ngữ hay kiểm tra giao diện. Giai đoạn Editor chỉ bắt đầu sau khi người dùng xác nhận Hub hoạt động tốt.
