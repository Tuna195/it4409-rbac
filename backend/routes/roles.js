// routes/roles.js — TỰ VIẾT theo đặc tả mục II.3.9–3.10 và gợi ý mục III.2.8.
// File này mới chỉ có: các require, 2 hàm gợi ý có sẵn trong đề, và danh sách route trả 501.
const express = require("express");
const Role = require("../models/Role");
const User = require("../models/User");
const Permission = require("../models/Permission");
const { authenticate, requirePermission } = require("../middleware/auth");
const { missingPermissions } = require("../utils/rbac");
const { fail, detail, notAllowedFields, isObjectId, parsePaging, parseSort, escapeRegex, pageMeta, roleView } = require("../utils/http");

const router = express.Router();
router.use(authenticate);

const notImplemented = (what) => (req, res) => fail(res, 501, "NOT_IMPLEMENTED", `Chưa làm: ${what}.`);

// ---- Gợi ý có sẵn trong đề (mục 2.8) ----
// Số người dùng (chưa bị xóa) đang mang role
const countUsers = (roleId) => User.countDocuments({ roles: roleId, status: { $ne: "deleted" } });

// Kiểm tra mảng mã quyền: đúng kiểu và tồn tại trong danh mục
async function checkPermissionList(perms) {
  if (!Array.isArray(perms) || !perms.every((p) => typeof p === "string"))
    return { status: 400, code: "VALIDATION_ERROR", details: [detail("permissions", "INVALID_TYPE", "permissions phải là mảng mã quyền.")] };
  const known = new Set((await Permission.find({ code: { $in: perms } })).map((p) => p.code));
  const unknown = perms.filter((p) => !known.has(p));
  if (unknown.length)
    return { status: 400, code: "PERMISSION_NOT_FOUND", details: unknown.map((p) => detail("permissions", "NOT_FOUND", `Quyền '${p}' không tồn tại.`)) };
  return null;
}

// TODO: loadRole — nạp role theo :roleId vào req.role, sai/không có -> 404 ROLE_NOT_FOUND

// TODO R1: GET /roles — q (name/code), page, limit, sort (name | code | createdAt, mặc định name), kèm userCount
router.get("/", requirePermission("roles:read"), async (req, res) => {
  const q = req.query;
  const details = [];
  const { page, limit } = parsePaging(q, details);
  const sort = parseSort(q.sort || "name", ["name", "code", "createdAt"], details);
  if (q.q && String(q.q).trim().length < 2) details.push(detail("q", "TOO_SHORT", "q phải có ít nhất 2 ký tự."));
  if (details.length) return fail(res, 400, "INVALID_QUERY_PARAMETER", "Tham số truy vấn không hợp lệ.", details);

  const filter = {};
  if (q.q) {
    const re = { $regex: escapeRegex(String(q.q).trim()), $options: "i" };
    filter.$or = [{ name: re }, { code: re }];
  }

  const [items, totalItems] = await Promise.all([
    Role.find(filter).sort({ ...sort, _id: 1 }).skip((page - 1) * limit).limit(limit),
    Role.countDocuments(filter),
  ]);
  const counts = await Promise.all(items.map((r) => countUsers(r._id)));
  res.json({ data: items.map((r, i) => roleView(r, counts[i])), meta: pageMeta(page, limit, totalItems) });
});
// TODO R2: POST /roles — allow-list, checkPermissionList, chống leo thang, trùng code -> 409, 201 + Location
router.post("/", requirePermission("roles:create"), notImplemented("POST /roles"));
// TODO R3: GET /roles/:roleId
router.get("/:roleId", requirePermission("roles:read"), notImplemented("GET /roles/:roleId"));
// TODO R4: PATCH /roles/:roleId — chỉ name, description
router.patch("/:roleId", requirePermission("roles:update"), notImplemented("PATCH /roles/:roleId"));
// TODO R5: DELETE /roles/:roleId — hệ thống -> 409 SYSTEM_ROLE_PROTECTED; đang dùng -> 409 ROLE_IN_USE; 204
router.delete("/:roleId", requirePermission("roles:delete"), notImplemented("DELETE /roles/:roleId"));
// TODO RP1: GET /roles/:roleId/permissions
router.get("/:roleId/permissions", requirePermission("roles:read"), notImplemented("GET /roles/:roleId/permissions"));
// TODO RP2: PUT /roles/:roleId/permissions — thay toàn bộ; chống leo thang trên phần thay đổi; 200 + Role
router.put("/:roleId/permissions", requirePermission("roles:update"), notImplemented("PUT /roles/:roleId/permissions"));

module.exports = router;
