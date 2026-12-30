# VNITS Product Catalog — harness crawler

## Mục tiêu
Chỉ lấy **Tên, Hãng, Công dụng, Cấu hình, Hình ảnh** của sản phẩm có trong phạm vi VNITS cung cấp. Danh mục thiết bị phục vụ lọc. Google Sheet riêng tư là nơi duyệt; website chỉ đọc JSON công khai được sinh từ các quyết định DUYỆT. Không đưa giá, tồn kho, nội dung ticket, credentials, ghi chú nội bộ hay các dòng pending lên website. Không dùng dữ liệu sản phẩm để khẳng định VNITS là đại lý chính thức nếu chưa xác minh.

## Kiến trúc

```text
NGUON (Google Sheet riêng)
  -> Harness crawl (HTTP/robots/allowlist/HTML selectors)
  -> SAN_PHAM (mỗi thay đổi = một phiên bản CHỜ DUYỆT)
  -> Người phụ trách chọn DUYỆT / TỪ CHỐI / GỠ XUẤT BẢN
  -> Publisher đọc quyết định, kiểm tra đủ 5 thuộc tính + nguồn/ảnh
  -> GitHub cloudflare-cms: products/catalog.json (chỉ bản được duyệt)
  -> Cloudflare Pages build -> /products/ (Header Sản phẩm)
```

Tách hoàn toàn khỏi D1/R2 dự án và `/admin`. Không cấp quyền cho crawler truy cập Google Drive toàn bộ. Không public Sheet, không nhúng Sheet trực tiếp trong frontend. Tất cả dữ liệu thử nghiệm được tạo là CHỜ DUYỆT; catalog khởi tạo rỗng. Google Sheet có thể chuyển sang tài khoản công ty trước khi sản xuất. Không lưu Sheet ID hoặc bí mật vào repo công khai.

## Google Sheet
- `SAN_PHAM`: B5:O5 là header; dữ liệu từ hàng 6. B trạng thái, C tên, D hãng, E danh mục, F công dụng, G cấu hình, H URL ảnh, I ảnh xem trước, J nguồn chính hãng, K model, L mã sản phẩm, M phiên bản, N thời điểm thu thập, O ghi chú.
- `NGUON`: B5:N5 là header; dữ liệu từ hàng 6. Bật=YES/NO, Hãng, Danh mục, Model/dòng, Tên kỳ vọng, URL chính hãng, Loại=PRODUCT/CATALOG, regex đường dẫn, XPath công dụng, XPath cấu hình, XPath ảnh, URL ảnh chỉ định, ghi chú. `PRODUCT` yêu cầu model chính xác. `CATALOG` chỉ đọc các link có đường dẫn khớp hoàn toàn regex (vd `/products/wireless-access-points/r[0-9]+/`), chỉ lấy trang có Product JSON-LD hoặc model xác định được từ tiêu đề và mẫu hãng; giới hạn 4 link/run trên nguồn và luân phiên theo ngày. Khi trang hãng mới/động không có cấu trúc nhận diện, cấu hình URL chi tiết hoặc XPath kiểm chứng thay vì đoán thông số. Không crawl người dùng, giỏ hàng, bài blog hoặc dữ liệu riêng.
- `HUONG_DAN`: quy trình duyệt.
- Mỗi lần nguồn thay đổi, crawler thêm phiên bản CHỜ DUYỆT mới; không sửa/xóa các hàng cũ. Mã và phiên bản do máy tạo. Giữ nguyên tiêu đề sheet/header. Không sắp xếp riêng từng cột. Người duyệt có thể hiệu chỉnh nội dung một bản chờ duyệt trước khi duyệt; nếu đã công bố cần tạo dòng phiên bản mới qua crawler, không sửa phiên bản đã công bố. Sản phẩm lỗi/incomplete dù trạng thái DUYỆT vẫn bị chặn; nguồn bị lỗi không tự xóa sản phẩm public.
- `DUYỆT` đồng thời xác nhận VNITS có cung cấp model, thông số đúng và có quyền dùng ảnh. Chọn `GỠ XUẤT BẢN` trên phiên bản quyết định mới nhất để gỡ. `TỪ CHỐI` không gỡ phiên bản cũ đã duyệt; dùng `GỠ XUẤT BẢN` nếu cần gỡ. Trong lần sync, quyết định trên phiên bản mới nhất (timestamp + version) thắng. Không xóa dòng duyệt thay cho gỡ.
- Catalog công khai chỉ hiển thị 5 thuộc tính + danh mục lọc; nội dung hiển thị nguyên văn bản duyệt. Giao diện hỗ trợ VI/EN theo cài đặt website; chưa tự dịch nội dung sản phẩm sang EN để tránh phát sinh thông số không được duyệt.
- Chỉ share Sheet cho sếp/người quản trị và Google service account. Sau khi biết email, bảo vệ L:N, nguồn và cột duyệt theo danh sách reviewer + service account; không cấp link công khai.

## Cài đặt lên LXC Ubuntu riêng (khuyến nghị)
Trước khi sử dụng, merge PR tích hợp đã được review vào `cloudflare-cms`. Cloudflare Pages tự build nhánh này bằng `node cms/build.mjs`. Xác nhận `/products/` và `/products/catalog.json` đã tồn tại (catalog rỗng). Nhánh main/GitHub Pages không cần sửa.

1. Cài Docker Engine + Compose plugin từ nguồn chính thức, tạo user chuyên dụng. Clone repo vào `/opt/vnits-catalog`, checkout `cloudflare-cms`, vào `catalog-crawler`.
2. Trong Google Cloud project của doanh nghiệp, bật Google Sheets API; tạo service account chuyên dùng cho catalog. Không cấp quyền project diện rộng. Lưu JSON key tại `catalog-crawler/secrets/google-service-account.json`, quyền đọc cho user container (UID/GID đặt trong `.env`). Chia sẻ **chỉ Google Sheet catalog** cho email service account dưới quyền Editor. Nếu tổ chức không cho phép service account, cần chọn OAuth hoặc workload identity trong lần cấu hình riêng. Không gửi key qua chat/mail và không commit vào Git.
3. Tạo fine-grained GitHub token chỉ dành cho `VNITSnewGen`, quyền Contents Read/Write. Không cấp quyền admin/Actions. Cấp token trên máy chạy publisher, lưu `.env` quyền 0600, lấy Sheet ID từ Google Sheet. Chỉ publisher nhận GitHub token; crawler không nhận. Repo giới hạn write theo file bằng cấu hình ứng dụng/bảo vệ branch nếu tổ chức hỗ trợ, vì Contents token bản chất có thể ghi repo.
4. Sao chép `.env.example` -> `.env`, điền biến, UID/GID (thường `id -u`, `id -g`); bảo vệ secret: `chmod 600 .env secrets/google-service-account.json` với owner chính xác. Không đưa bí mật lên repo.
5. Chạy kiểm tra và crawl thử (tối đa 3 nguồn/sản phẩm, tùy sources); kiểm tra các dòng mới CHỜ DUYỆT trong Sheet:

```bash
docker compose build
docker compose run --rm crawler crawl --max-products 3
docker compose run --rm publisher publish --dry-run
```

6. Sếp duyệt thử **một dòng đầy đủ, đúng sản phẩm, nguồn URL và quyền dùng ảnh**. Chạy lại dry-run. Nếu đúng, chạy publish. Xác minh commit chỉ sửa `products/catalog.json`, trang public đúng 1 sản phẩm và không có dòng pending/từ chối. Xác minh `GỠ XUẤT BẢN` và rollback trước khi bật tự động. Không publish toàn bộ mẫu khi chưa duyệt.

```bash
docker compose run --rm publisher publish
```

7. Lên lịch bằng cron hoặc systemd timer; sau khi dry-run và test thật thành công, mẫu cron chạy trong thư mục `catalog-crawler` (đổi đường dẫn chuẩn):

```cron
# Crawl 02:30 mỗi ngày; publish mỗi 5 phút. Cùng lock nhằm không ghi đồng thời.
30 2 * * * cd /opt/vnits-catalog/catalog-crawler && flock -n /tmp/vnits-catalog.lock docker compose run --rm crawler crawl --max-products 50 >> /var/log/vnits-catalog.log 2>&1
*/5 * * * * cd /opt/vnits-catalog/catalog-crawler && flock -n /tmp/vnits-catalog.lock docker compose run --rm publisher publish >> /var/log/vnits-catalog.log 2>&1
```

Dùng user được cấp quyền Docker hợp lệ, tạo log riêng đúng quyền và logrotate; nếu cron không ghi được `/var/log`, thay bằng đường dẫn riêng của user. Cloudflare Pages cần thời gian build sau commit; không hứa xuất bản ngay lập tức. Theo dõi Cloudflare deployment và Git commit. Đừng dùng `docker compose up` như daemon vì hai service là tác vụ one-shot. Nếu dùng n8n sẵn, dùng hai Schedule Trigger chạy các command tương đương qua SSH credential của LXC được cấp riêng; tắt cron để không có hai scheduler chạy đồng thời. Không mở API crawler ra Internet.

## An toàn / dữ liệu
- Chỉ HTTPS trên domain chính hãng được allowlist, kiểm tra URL redirect + DNS IP công khai, tôn trọng robots.txt và rate-limit. Không vượt CAPTCHA, đăng nhập hay chặn truy cập. Giới hạn tài liệu/URL, không tự động tải PDF hoặc thực thi JavaScript lạ. Nguồn có JS/datasheet riêng cần adapter kiểm chứng hoặc nhập URL/selector thủ công; không tự suy đoán.
- Trang hãng có thể thay đổi, chặn bot hoặc không có Product schema; bản thiếu dữ liệu vẫn pending hoặc được ghi log và bỏ qua. Không dùng ảnh logo hoặc ảnh từ web tìm kiếm ngẫu nhiên. Trước xuất bản kiểm tra ảnh MIME/khả năng truy cập, nhưng có thể hotlink bị chặn về sau; nếu cần ổn định, triển khai R2 riêng sau khi có quyền hình ảnh.
- Sheet chỉ giữ URL chính hãng và thumbnail IMAGE (CDN có thể không render trong Sheet; chủ Sheet có thể cần cho phép truy cập dữ liệu bên ngoài). Lấy ảnh đúng model/dòng; xác minh quyền sử dụng trước khi đăng. Không copy asset chưa được cấp quyền.
- Source text là dữ liệu không tin cậy; ghi literal cells và không thực thi lệnh trên trang. Không tự tạo nội dung marketing, không tự approve, không nhồi giá hay nội dung tài chính. Nếu source tiếng Anh, người duyệt tóm tắt sang tiếng Việt trước khi duyệt; LLM chưa được cấu hình và không bắt buộc.
- Publisher giữ catalog hiện tại khi Sheet không đọc được, dữ liệu thiếu, link ảnh không hợp lệ hoặc có conflict Git SHA. Chỉ commit khi thay đổi, giữ bản cũ cho đến khi có quyết định hợp lệ. `GỠ XUẤT BẢN` là thao tác gỡ rõ ràng. Không retry ghi đè conflict.

## Kiểm thử và rollback

```bash
python -m unittest -v test_catalog.py
node --check ../products/catalog.js
```

Test unit dùng fixture HTML và API giả lập; chưa chứng minh hoạt động với mọi website hãng hay credentials thật. Sau cấu hình xác minh từng nguồn, ảnh, trạng thái và pipeline end-to-end. Nếu có lỗi production, dừng scheduler publisher trước, revert commit `products/catalog.json` hoặc deploy lại Cloudflare Pages bản tốt trước đó. Không reset D1/R2 dự án. Các cập nhật mã giao diện và crawler có thể revert riêng khỏi dữ liệu công khai.
