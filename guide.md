# Hướng dẫn làm bài Ex3 – Fullstack RBAC (kế hoạch 2 ngày)

> Đề gốc: `Ex3. Fullstack RBAC - 20261.pdf`. Mẫu báo cáo: `Ex3-RBAC-MaSV-HoTenSV.docx` (cả hai nằm trong
> `C:\Users\LENOVO\Desktop\Web\BT_tren_lop\Bai tap 8 fullstack\`).
> Tiến độ từng phần xem ở [`PROGRESS.md`](PROGRESS.md).

---

## 0. Luật chơi (đọc 1 lần)

- **Code mẫu trong PDF đã được chép sẵn** vào repo, đã sửa lỗi ngắt dòng. Mọi chỗ **bạn phải tự viết** được đánh dấu
  `TODO` (frontend) hoặc trả lỗi `501 NOT_IMPLEMENTED` (backend). Tìm nhanh: `Ctrl+Shift+F` → `TODO` hoặc `NOT_IMPLEMENTED`.
- **AI chỉ hướng dẫn, bạn tự gõ phần TODO.** AI nói cần kiểm tra gì, giống đoạn mẫu nào, rồi soát lỗi sau khi bạn gõ.
  Đề cấm "yêu cầu AI sinh toàn bộ code", và giảng viên sẽ hỏi lại khi vấn đáp.
- **Commit sau mỗi phần nhỏ** (vd. "feat: PATCH /users/:userId"). Lịch sử commit được đối chiếu khi chấm.
  Commit **không** kèm dòng `Co-Authored-By`.
- **Ghi nhật ký lỗi** vào cuối `PROGRESS.md` ngay khi gặp lỗi (lỗi gì, vì sao, sửa thế nào).
  Mục 3.1 và Câu 6 của báo cáo lấy thẳng từ đây.
- **Khai báo AI trung thực** ở mục 9 của báo cáo: khai báo trung thực không bị trừ điểm.

---

## 1. Chuẩn bị (≈ 1 giờ – làm ở session "Backend Users")

### 1.1. Công cụ
| Công cụ | Trạng thái |
|---|---|
| Node.js | ✔ đã có v24 |
| Git | ✔ đã có |
| VS Code + extension **Live Server** | cài extension nếu chưa có |
| **Postman** (desktop) | tải ở postman.com/downloads |

### 1.2. MongoDB Atlas (bạn tự làm trên web)
1. Đăng ký / đăng nhập `cloud.mongodb.com` → tạo **Cluster M0 (Free)**.
2. **Database Access** → Add user: username = **MSSV**, password = **MSSV** (theo đề).
3. **Network Access** → Add IP → `0.0.0.0/0` (cho phép mọi nơi; cần khi deploy lên Render).
4. **Connect → Drivers** → copy chuỗi `mongodb+srv://...`, thêm tên DB `it4409_rbac` trước dấu `?`.

### 1.3. File `.env`
```powershell
Copy-Item backend\.env.example backend\.env
```
Mở `backend/.env`, điền `MONGODB_URI` và một `JWT_SECRET` dài ngẫu nhiên. Tạo `JWT_SECRET` bằng lệnh:
```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```
`.env` **không bao giờ commit** (đã có trong `.gitignore`).

### 1.4. Dữ liệu seed (TODO đầu tiên – `backend/seed.js`)
- Thêm 3 role hệ thống `user-manager`, `auditor`, `member` đúng **ma trận quyền mục II.1.5**.
- Thêm ít nhất **1 role tự tạo** (`isSystem: false`), ví dụ `tro-giang`.
- `USERS`: **bạn đứng đầu** (super-admin, đúng họ tên + email sinh viên); thành viên nhóm BTL
  (≥1 user-manager, ≥1 auditor, đúng tên + email); các bạn ngồi cạnh (member); ≥1 người mang role tự tạo.
- Thêm luôn **4 tài khoản cho giảng viên** (`gv.admin@…`, `gv.manager@…`, `gv.auditor@…`, `gv.member@…`) –
  báo cáo mục 1.2 yêu cầu.

### 1.5. Chạy thử
```powershell
cd backend
npm run seed
npm run dev
```
Thấy `Connected to MongoDB` và `Server running on http://localhost:3001` là được.
Thử Postman: `POST http://localhost:3001/api/v1/auth/tokens` với body
`{ "grantType": "password", "email": "<MSSV>@sis.hust.edu.vn", "password": "Admin@2026" }` → 200.

---

## 2. Bản đồ việc phải tự viết

Thứ tự trong bảng = thứ tự nên làm. "Giống đoạn" = đoạn mẫu có sẵn bạn nên nhìn theo.

### 2.1. Backend – Users (Ngày 1, ≈ 3 giờ)
| # | Việc | File | Mục đề | Giống đoạn | Test |
|---|---|---|---|---|---|
| B1 | Seed dữ liệu thật | `seed.js` | 1.5, 1.11 | role `super-admin` có sẵn | – |
| B2 | Locked → `403 ACCOUNT_LOCKED` | `routes/auth.js` | 3.1, BR-08 | dòng `if (!ok) return fail(...)` | – |
| B3 | Lỗi trùng 11000 → đúng mã | `server.js` | 2.9 | `err.keyPattern.email` / `.code` | T07, T19 |
| B4 | `loadRole` | `routes/users.js` | 2.1 | `loadUser` ngay trên | T13, T14 |
| B5 | Kiểm tra `roleId`, `q` trong GET /users | `routes/users.js` | 3.3 | dòng kiểm tra `status` | T05 |
| B6 | `roleIds` hợp lệ + chống leo thang khi tạo | `routes/users.js` | 3.4 | PUT gán vai trò dùng `missingPermissions` | T09 |
| B7 | PATCH `/users/:userId` | `routes/users.js` | 2.5, 3.6 | gợi ý bước 5 trong đề | T10–T12 |
| B8 | DELETE `/users/:userId` | `routes/users.js` | 2.6, 3.7 | B7 (dùng `isLastSuperAdmin`) | T16, T17 |
| B9 | GET `/users/:userId/roles` | `routes/users.js` | 3.8 | GET `/:userId` + `roleSummary` | – |
| B10 | DELETE gỡ vai trò (`$pull`) | `routes/users.js` | 2.7 | PUT ngay trên (`$addToSet`) | T15 |

### 2.2. Backend – Roles & Permissions (Ngày 1, ≈ 2–3 giờ)
| # | Việc | File | Mục đề | Giống đoạn | Test |
|---|---|---|---|---|---|
| R0 | `loadRole` (dùng chung với users.js – có thể export ra `utils`) | `routes/roles.js` | – | `loadUser` | – |
| R1 | GET `/permissions` (lọc `resource`, sort) | `routes/permissions.js` | 3.11 | GET /users (bỏ phân trang) | – |
| R2 | GET `/roles` + `userCount` | `routes/roles.js` | 3.9 | GET /users + `Promise.all(roles.map(countUsers))` | – |
| R3 | POST `/roles` | `routes/roles.js` | 3.9 | POST /users | T19 |
| R4 | GET `/roles/:roleId`, PATCH | `routes/roles.js` | 3.9 | GET/PATCH users | – |
| R5 | DELETE `/roles/:roleId` | `routes/roles.js` | 3.9 | DELETE users | T21 |
| R6 | GET/PUT `/roles/:roleId/permissions` | `routes/roles.js` | 3.10 | `checkPermissionList` có sẵn | T20, T22 |

### 2.3. Frontend (Ngày 2, ≈ 4 giờ) – `frontend/index.html`
Mở bằng **Live Server** (`http://127.0.0.1:5500/frontend/index.html`), **không** mở file trực tiếp (CORS chặn origin `null`).

| # | Việc | Mục đề | Giống đoạn |
|---|---|---|---|
| F1 | `MyProfile` | 4.7 | header trong `App` |
| F2 | `Pagination` (5/10/20, Prev/Next) | 4.3 | – |
| F3 | Toolbar: select trạng thái, select vai trò, nút "+ Thêm" theo quyền | 4.3 | nút trong `UserTable` |
| F4 | `toggleLock`, `deleteUser` | 4.3 | `api.patch` trong `UserModal` |
| F5 | `UserModal`: validate phone/password, POST, render form | 4.4 | `RoleAssignModal` (render checkbox) |
| F6 | `RolesPage` + `RoleModal` (bản tối giản) | 4.6 | `UsersPage` + `UserTable` |
| F7 | CSS responsive 768px | 4.9 | – |

### 2.4. Postman (Ngày 2, ≈ 1 giờ) – lưu file vào `postman/`
- Collection variables: `base`, `tokenAdmin`, `tokenManager`, `tokenAuditor`, `tokenMember`.
- 4 request đăng nhập, mỗi cái có *Scripts → Post-response*:
  `pm.collectionVariables.set("tokenAdmin", pm.response.json().accessToken);`
- T01–T24 (mục IV.1), mỗi request có test: `pm.test("status", () => pm.response.to.have.status(403));`
- Export → `postman/IT4409-RBAC.postman_collection.json`.

### 2.5. Deploy (Ngày 2, ≈ 1–1,5 giờ)
Cách đơn giản nhất: **1 Web Service Render** phục vụ cả API lẫn `index.html` (không phải lo CORS giữa 2 host).
1. `server.js`: thêm `express.static` trỏ tới thư mục `frontend` (đặt **trước** handler 404).
2. `index.html`: `API_BASE` dùng đường dẫn tương đối `"/api/v1"` khi chạy online.
3. Render → New Web Service → repo GitHub → Root Directory `backend` → Build `npm install` → Start `npm start`.
   Root Directory là `backend` thì Render vẫn clone cả repo, nên `../frontend` vẫn tồn tại.
4. Environment trên Render: `MONGODB_URI`, `JWT_SECRET`, `ACCESS_TOKEN_TTL`, `CORS_ORIGINS` (thêm URL Render).
5. Chạy lại Postman với `base` = URL Render.

### 2.6. Báo cáo (Ngày 2, ≈ 2–3 giờ)
Điền `Ex3-RBAC-MaSV-HoTenSV.docx`. Trọng số: **mục 8 = 40%**, mục 6–7 (ảnh + test) = 20%.
Trong lúc làm, **chụp ảnh ngay** khi thấy kết quả đúng (đỡ phải làm lại):
đăng nhập bằng 3–4 vai trò khác nhau · Network có `Authorization: Bearer` · preflight `OPTIONS` ·
xóa token → về màn đăng nhập · member gọi `fetch POST /users` trong Console → 403 · kết quả Postman Runner.

---

## 3. Kế hoạch 2 ngày

| Khi | Session | Việc | Xong khi |
|---|---|---|---|
| Ngày 1 sáng | Backend Users | Chuẩn bị (mục 1) + B1–B5 | Đăng nhập được, GET /users đúng |
| Ngày 1 chiều | Backend Users | B6–B10 | T06–T18 đúng mã |
| Ngày 1 tối | Backend Roles | R0–R6 | T19–T22 đúng mã |
| Ngày 2 sáng | Frontend | F1–F6 | Đăng nhập 4 vai trò, nút hiện đúng bảng 4.2 |
| Ngày 2 trưa | Postman + Deploy | 2.4 + 2.5 | Runner T01–T24 xanh trên bản online |
| Ngày 2 chiều/tối | Báo cáo | 2.6 + ôn vấn đáp | PDF `MSSV_HoTen_Ex4_RBAC.pdf` |

**Hết giờ thì cắt theo thứ tự:** F7 responsive → RoleModal rút gọn → video demo.
**Không cắt:** backend, Postman, mục 8 báo cáo.

---

## 4. Phân chia session Claude

| Session | Tên trong app | Phạm vi | Thư mục được sửa |
|---|---|---|---|
| **Tổng hợp** (session gốc) | — | Theo dõi `PROGRESS.md`, phân việc, gỡ vướng giữa các phần | `guide.md`, `PROGRESS.md` |
| Backend Users | `be-users` | Mục 1 + 2.1 | `backend/` (trừ `routes/roles.js`, `routes/permissions.js`) |
| Backend Roles | `be-roles` | Mục 2.2 | `backend/routes/roles.js`, `backend/routes/permissions.js` |
| Frontend | `frontend` | Mục 2.3 | `frontend/` |
| Postman + Deploy | `postman-deploy` | Mục 2.4, 2.5 | `postman/`, cấu hình deploy |
| Báo cáo | `bao-cao` | Mục 2.6 + ôn vấn đáp | không sửa code |

Mỗi session: đọc `guide.md` → hướng dẫn bạn từng bước → **bạn gõ** → session soát lỗi → bạn commit.
Xong phần nào, báo session Tổng hợp để cập nhật `PROGRESS.md`.

---

## 5. Lỗi thường gặp

| Hiện tượng | Nguyên nhân |
|---|---|
| `MongoDB Error: bad auth` | sai user/password Atlas, hoặc chưa thêm IP ở Network Access |
| Frontend "Không kết nối được máy chủ" dù server chạy | origin chưa có trong `CORS_ORIGINS`; mở file bằng `file://` |
| Mọi request sau đăng nhập đều 401 | thiếu chữ `Bearer `; `JWT_SECRET` thay đổi giữa lúc ký và kiểm tra |
| `GET /users/abc` trả 500 | chưa kiểm tra ObjectId trước khi truy vấn |
| Trùng email trả 500 / 409 `CONFLICT` | chưa làm B3 (`err.code === 11000`) |
| Tìm kiếm với `(` trả 500 | chưa `escapeRegex` |
| Gỡ vai trò nhưng vẫn thao tác được | lấy quyền từ token thay vì CSDL |
| Sửa họ tên làm mất số điện thoại | ghi đè cả document thay vì chỉ trường được gửi |
| `roles` trả về là mảng ObjectId | quên `.populate("roles")` |
| Request treo không trả lời | route chưa gọi `res.json` / `res.status(...).end()` ở mọi nhánh |
