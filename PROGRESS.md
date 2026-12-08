# Tiến độ – Ex3 Fullstack RBAC

> Session **Tổng hợp** cập nhật file này. Trạng thái: ⬜ chưa làm · 🟨 đang làm · ✅ xong.
> Hạn: **2 ngày** (bắt đầu 07/12/2026).

## Khung dự án (đã chuẩn bị sẵn)
- ✅ Cấu trúc thư mục, `package.json`, cài thư viện (express 5, mongoose 9, bcryptjs, jsonwebtoken, cors, dotenv)
- ✅ Chép code mẫu PDF: models, `utils/http.js`, `utils/rbac.js`, `server.js`, `seed.js`, `middleware/auth.js`,
  `routes/auth.js`, GET/POST `/users`, PUT gán vai trò, frontend App/Login/UsersPage/UserTable/RoleAssignModal + CSS
- ✅ Phần TODO được đánh dấu `TODO` / trả `501 NOT_IMPLEMENTED`
- ✅ Repo GitHub (Private): https://github.com/Tuna195/it4409-rbac — nhánh `main`

## Ngày 1 – Backend (✅ xong 09/12 — đạt 24/24 test T01–T24 + 14 test phụ)
| # | Việc | Session | Trạng thái |
|---|---|---|---|
| 1 | Atlas + `.env` + VS Code Live Server + Postman | Backend Users | ✅ |
| B1 | Seed dữ liệu thật (+ 4 tài khoản giảng viên) | Backend Users | ✅ |
| B2 | `ACCOUNT_LOCKED` | Backend Users | ✅ |
| B3 | Lỗi 11000 → EMAIL_ALREADY_EXISTS / ROLE_CODE_EXISTS | Backend Users | ✅ |
| B4 | `loadRole` | Backend Users | ✅ |
| B5 | Kiểm tra `roleId`, `q` | Backend Users | ✅ |
| B6 | `roleIds` + chống leo thang khi tạo | Backend Users | ✅ |
| B7 | PATCH `/users/:userId` | Backend Users | ✅ |
| B8 | DELETE `/users/:userId` | Backend Users | ✅ |
| B9 | GET `/users/:userId/roles` | Backend Users | ✅ |
| B10 | DELETE gỡ vai trò | Backend Users | ✅ |
| R1 | GET `/permissions` | Backend Roles | ✅ |
| R2–R6 | CRUD `/roles` + `/roles/:id/permissions` | Backend Roles | ✅ |

## Ngày 2 – Frontend, kiểm thử, deploy, báo cáo
| # | Việc | Session | Trạng thái |
|---|---|---|---|
| F1–F5 | MyProfile, Pagination, Toolbar, Khóa/Xóa, UserModal | Frontend | 🟨 giao diện + phân quyền đã kiểm tra, modal chưa thử |
| F6 | RolesPage + RoleModal | Frontend | 🟨 bảng vai trò chạy, modal chưa thử |
| F7 | Responsive | Frontend | ✅ có @media 768px |
| P | Postman T01–T24 | Postman + Deploy | ✅ postman/IT4409-RBAC.postman_collection.json — Newman trên bản online: 37 request, 62 assertion, 0 lỗi |
| D | Deploy Render + Atlas | Postman + Deploy | ✅ https://it4409-rbac-20235452.onrender.com |
| R | Báo cáo + ảnh chụp | Báo cáo | 🟨 docs/20235452_HoangMinhTuan_Ex4_RBAC.docx — đã điền mục 1–5, 7.1–7.2, nháp mục 9; còn ảnh online, mục 2.2, 3.1 (giờ), 7.3, 8, 10, cam kết |
| V | Ôn vấn đáp (10 câu mục 8) | Báo cáo | ⬜ |

## Nhật ký lỗi (ghi ngay khi gặp – dùng cho báo cáo mục 3.1 và Câu 6)
| Thời điểm | Lỗi / hiện tượng | Nguyên nhân | Cách sửa | Commit |
|---|---|---|---|---|
| 09/12 | Kết nối Atlas báo `MongoParseError: Invalid scheme` | Dòng trong `.env` bị lặp thành `MONGODB_URI=MONGODB_URI=...` | Xóa phần lặp, kiểm tra lại bằng `ping` | – (`.env` không commit) |
| 09/12 | Render: API chạy nhưng `GET /` trả 404 `ENDPOINT_NOT_FOUND` | Root Directory = `backend` nên Render không có thư mục `frontend/` | Root Directory để trống, Build `npm install --prefix backend`, Start `npm start --prefix backend` | 8f5e901 |
| 09/12 | Gọi API online bằng Node `fetch` bị `UND_ERR_CONNECT_TIMEOUT` (curl vẫn được) | Bắt tay TLS tới Render ~11 s > timeout mặc định 10 s của fetch | Tăng connect timeout khi chạy script kiểm thử | – |
| | | | | |
