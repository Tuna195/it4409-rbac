// routes/permissions.js — TỰ VIẾT theo đặc tả mục II.3.11.
const express = require("express");
const Permission = require("../models/Permission");
const { authenticate, requirePermission } = require("../middleware/auth");
const { fail } = require("../utils/http");

const router = express.Router();
router.use(authenticate);

// TODO P1: GET /permissions — lọc theo ?resource=, sắp xếp resource rồi code, trả { data, meta }
router.get("/", requirePermission("permissions:read"), (req, res) =>
  fail(res, 501, "NOT_IMPLEMENTED", "Chưa làm: GET /permissions."));

module.exports = router;
