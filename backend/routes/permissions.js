// routes/permissions.js — TỰ VIẾT theo đặc tả mục II.3.11.
const express = require("express");
const Permission = require("../models/Permission");
const { authenticate, requirePermission } = require("../middleware/auth");
const { fail } = require("../utils/http");

const router = express.Router();
router.use(authenticate);

// TODO P1: GET /permissions — lọc theo ?resource=, sắp xếp resource rồi code, trả { data, meta }
router.get("/", requirePermission("permissions:read"), async (req, res) => {
  const filter = {};
  if (req.query.resource) filter.resource = req.query.resource;
  const items = await Permission.find(filter).sort({ resource: 1, code: 1 });
  res.json({
    data: items.map(({ code, resource, action, description }) => ({ code, resource, action, description })),
    meta: { totalItems: items.length },
  });
});

module.exports = router;
