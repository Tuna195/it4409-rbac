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

// Middleware nạp role theo :roleId
async function loadRole(req, res, next) {
  const { roleId } = req.params;
  const role = isObjectId(roleId) ? await Role.findById(roleId) : null;
  if (!role) return fail(res, 404, "ROLE_NOT_FOUND", "Không tìm thấy vai trò.");
  req.role = role;
  next();
}

// GET /roles — q (name/code), page, limit, sort (name | code | createdAt, mặc định name), kèm userCount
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
// POST /roles — allow-list, checkPermissionList, chống leo thang, trùng code -> 409, 201 + Location
router.post("/", requirePermission("roles:create"), async (req, res) => {
  const body = req.body || {};
  const details = notAllowedFields(body, ["code", "name", "description", "permissions"]);
  if (details.length) return fail(res, 400, "VALIDATION_ERROR", "Dữ liệu đầu vào không hợp lệ.", details);

  const perms = body.permissions ?? [];
  const err = await checkPermissionList(perms);
  if (err) return fail(res, err.status, err.code, "Danh sách quyền không hợp lệ.", err.details);
  const missing = missingPermissions(perms, req.permissions);
  if (missing.length)
    return fail(res, 403, "PRIVILEGE_ESCALATION", `Không thể tạo role vì bạn không có quyền: ${missing.join(", ")}.`);

  // Trùng code -> unique index -> error handler trả 409 ROLE_CODE_EXISTS
  const role = await Role.create({ code: body.code, name: body.name, description: body.description ?? null, permissions: perms });
  res.status(201).location(`${req.baseUrl}/${role._id}`).json(roleView(role, 0));
});

// GET /roles/:roleId
router.get("/:roleId", requirePermission("roles:read"), loadRole, async (req, res) =>
  res.json(roleView(req.role, await countUsers(req.role._id))));

// PATCH /roles/:roleId — chỉ name, description
router.patch("/:roleId", requirePermission("roles:update"), loadRole, async (req, res) => {
  const body = req.body || {};
  const details = notAllowedFields(body, ["name", "description"]);
  if (details.length) return fail(res, 400, "VALIDATION_ERROR", "Dữ liệu đầu vào không hợp lệ.", details);
  for (const k of ["name", "description"]) if (k in body) req.role[k] = body[k];
  await req.role.save();
  res.json(roleView(req.role, await countUsers(req.role._id)));
});

// DELETE /roles/:roleId — hệ thống -> 409 SYSTEM_ROLE_PROTECTED; đang dùng -> 409 ROLE_IN_USE; 204
router.delete("/:roleId", requirePermission("roles:delete"), loadRole, async (req, res) => {
  if (req.role.isSystem) return fail(res, 409, "SYSTEM_ROLE_PROTECTED", "Không thể xóa vai trò hệ thống.");
  if ((await countUsers(req.role._id)) > 0) return fail(res, 409, "ROLE_IN_USE", "Vai trò đang được gán cho người dùng.");
  await req.role.deleteOne();
  res.status(204).end();
});

// GET /roles/:roleId/permissions
router.get("/:roleId/permissions", requirePermission("roles:read"), loadRole, async (req, res) => {
  const items = await Permission.find({ code: { $in: req.role.permissions } }).sort({ resource: 1, code: 1 });
  res.json({
    data: items.map(({ code, resource, action, description }) => ({ code, resource, action, description })),
    meta: { totalItems: items.length },
  });
});

// PUT /roles/:roleId/permissions — thay toàn bộ; chống leo thang trên phần thay đổi; 200 + Role
router.put("/:roleId/permissions", requirePermission("roles:update"), loadRole, async (req, res) => {
  const body = req.body || {};
  if (req.role.isSystem) return fail(res, 409, "SYSTEM_ROLE_PROTECTED", "Không thể sửa quyền của vai trò hệ thống.");
  const err = await checkPermissionList(body.permissions);
  if (err) return fail(res, err.status, err.code, "Danh sách quyền không hợp lệ.", err.details);

  const added = body.permissions.filter((p) => !req.role.permissions.includes(p));
  const removed = req.role.permissions.filter((p) => !body.permissions.includes(p));
  const missing = missingPermissions([...added, ...removed], req.permissions);
  if (missing.length)
    return fail(res, 403, "PRIVILEGE_ESCALATION", `Không thể thay đổi quyền vì bạn không có quyền: ${missing.join(", ")}.`);

  req.role.permissions = body.permissions;
  await req.role.save();
  res.json(roleView(req.role, await countUsers(req.role._id)));
});

module.exports = router;
