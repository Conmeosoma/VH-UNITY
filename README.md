# VH-UNITY

## Giai đoạn 1 · Unity Hub 4.0.4 trên Windows

Thư mục [vi](vi) chứa bản dịch Tiếng Việt ngoại tuyến với 25 tệp JSON và 4.789 khóa. Bản dịch có hỗ trợ của mô hình chạy trên máy và đã được hiệu đính một phần. Cần rà soát thêm trong giao diện thật, nhất là các câu dài, thuật ngữ AI và điều khoản.

**Tiếng Việt chưa có trong menu của Hub.** [Tài liệu Unity](https://docs.unity.com/en-us/hub/add-editor-language) liệt kê 10 ngôn ngữ và hướng dẫn chọn từ danh sách có sẵn. Chưa tìm thấy cách nạp bản dịch cộng đồng được Unity hỗ trợ. Các mô-đun ngôn ngữ Editor chỉ áp dụng cho Editor. Có thể dùng [bản nháp đề xuất](unity-feedback.md) qua chức năng phản hồi của [Unity Hub](https://docs.unity.com/en-us/hub). Chưa gửi đề xuất này.

### Xem thử và kiểm tra

Chạy trong PowerShell tại thư mục dự án với Node.js 24. Nếu đã có bản sao `.local/en`, có thể bỏ qua lệnh sao lưu.

```powershell
node snapshot.mjs backup
node preview.mjs
npm.cmd ci --ignore-scripts
npm.cmd test
node check.mjs --report
```

Mở `preview.html` trong trình duyệt và chuyển qua lại giữa English và Tiếng Việt. Trang này mô phỏng mục Giao diện. Các tùy chọn khác chỉ để minh họa. Đã thử trong Chrome ở chiều rộng 375, 800 và 1.028 px. Phông chữ và cách xuống dòng trong Hub có thể khác.

Lệnh npm ci tải thư viện ICU lần đầu. Sau đó có thể kiểm tra ngoại tuyến. Script so sánh danh sách tệp, khóa, chuỗi rỗng, Unicode NFC, biến như `{{name}}`, `{0}`, `%s`, thẻ, xuống dòng, cấu trúc ICU và các thuật ngữ được bảo vệ. Script trả mã lỗi khi phát hiện sai lệch. Kiểm tra tự động không đánh giá đầy đủ nghĩa của câu.

- [Bảng thuật ngữ](glossary.md) ghi các lựa chọn dịch chính.
- [Danh sách chuỗi giữ nguyên](unchanged.txt) liệt kê mọi khóa có giá trị trùng hoàn toàn với tiếng Anh, gồm tên sản phẩm, nền tảng, đơn vị, biến và ký hiệu. Dùng `--report` để tạo lại sau khi kiểm tra thành công.
- [Mã băm nguồn](source-hashes.json) dùng SHA-256 trên JSON tiếng Anh đã đọc và tuần tự hóa lại, giúp phát hiện thay đổi nội dung dù tên khóa giữ nguyên.

### Sao lưu và khôi phục

`node snapshot.mjs backup` chỉ đọc `app/assets/i18n/en` và sao chép vào `.local/en`. Nếu đã có bản sao hoặc nguồn thay đổi, script tạo thư mục mới có dấu thời gian. `node snapshot.mjs restore` kiểm tra mã băm và khôi phục bản sao vào thư mục mới `.local/restored-en-…` trong dự án. Cả hai thao tác kiểm tra từng byte sau khi ghi.

Thư mục cài đặt chưa bị thay đổi nên không cần khôi phục Hub. Repo chưa có trình cài vào WindowsApps. Không chép đè tiếng Anh hoặc chỉnh sửa chữ ký, tệp thực thi hay danh mục toàn vẹn. Các tệp dịch chỉ chứa văn bản giao diện. Giai đoạn Editor chưa bắt đầu.

### Cấu trúc đã kiểm tra

Bản MSIX `UnityTechnologies.UnityHub_4.0.4.65535_x64__2vrhnee42bhxm` có chữ ký và danh mục kiểm tra toàn vẹn. Không có `app/resources/app.asar` để giải nén bằng @electron/asar.

- Trong thư mục gói, `app/assets/i18n/<mã>/` chứa 25 tệp JSON cho mỗi ngôn ngữ. Các mã hiện có là `de`, `en`, `es`, `fr`, `ja_jp`, `ko_kr`, `pt_br`, `ru`, `zh_cn`, `zh_tw`.
- `en/preferences.json` chứa phần mô tả chọn ngôn ngữ ở khóa `APPEARANCE_LANGUAGE_DESC`. Trong `app/Unity Hub.exe`, ngay sau các khóa giao diện chọn ngôn ngữ là chuỗi tên của 10 ngôn ngữ. Các mã cũng nằm liền nhau trong tệp thực thi. Có dấu hiệu danh sách được biên dịch sẵn. Chưa xác nhận Hub có cơ chế nạp thêm ngôn ngữ ngoài gói.
- Cả 250 tệp JSON đều khớp SHA-512 trong `app/checksums.json` và có tên trong `AppxBlockMap.xml`. Kiểm tra tĩnh chưa xác định thời điểm Hub kiểm tra các tệp hoặc cách Hub xử lý khi nội dung thay đổi.

### Kiểm tra lại sau khi cập nhật

Trên Windows có Node.js 24, chạy `node inspect.mjs` trong thư mục repo. Script chỉ đọc và tự tìm gói của người dùng hiện tại. Có thể truyền đường dẫn gốc của bản sao MSIX làm đối số đầu tiên.

So sánh số tệp JSON, số mã băm khớp và số tệp có trong danh mục MSIX theo từng ngôn ngữ. Script tìm các chuỗi UTF-8 của bản 4.0.4 trong EXE. Nếu cấu trúc thay đổi, cần kiểm tra lại thủ công. Script không xác minh chữ ký số và không cài bản dịch.

1. Chạy lại `node snapshot.mjs backup`. Dùng đường dẫn mới in ra thay cho `.local/en-MOI` bên dưới.
2. Chạy `node check.mjs .local/en-MOI vi` và `git diff --no-index -- .local/en .local/en-MOI`. Xem các tệp và khóa đã đổi.
3. Tạo bản dịch riêng cho phiên bản mới, cập nhật khóa và dịch lại câu đổi nghĩa. Chỉ cập nhật mốc mã băm sau khi rà soát nguồn mới. Giữ mốc 4.0.4 trong lịch sử Git.
4. Kiểm tra lại danh sách ngôn ngữ chính thức. Chỉ áp dụng vào Hub khi có cách tích hợp phù hợp và người dùng đã đồng ý ghi vào thư mục cài đặt.
