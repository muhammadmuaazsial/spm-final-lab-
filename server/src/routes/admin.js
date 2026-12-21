import { Router } from "express";
import pool from "../db.js";
import { categories, statuses } from "../validation.js";

const router = Router();

function requireAdministrator(req, res, next) {
  if (!req.session.user) return res.status(401).json({ error: "Please sign in." });
  if (req.session.user.role !== "Administrator") {
    return res.status(403).json({ error: "Administrator access is required." });
  }
  return next();
}

router.use(requireAdministrator);

router.get("/complaints", async (_req, res, next) => {
  try {
    const [complaints] = await pool.execute(
      `SELECT c.id, c.category, c.location, c.title, c.description, c.status, c.created_at,
              u.name AS student_name, u.registration_no
       FROM complaints c
       INNER JOIN users u ON u.id = c.student_id
       ORDER BY c.created_at DESC, c.id DESC`,
    );
    const [statusCounts] = await pool.execute(
      "SELECT status, COUNT(*) AS count FROM complaints GROUP BY status",
    );
    const [categoryCounts] = await pool.execute(
      "SELECT category, COUNT(*) AS count FROM complaints GROUP BY category",
    );

    const byStatus = Object.fromEntries(statuses.map((status) => [status, 0]));
    const byCategory = Object.fromEntries(categories.map((category) => [category, 0]));
    for (const row of statusCounts) byStatus[row.status] = Number(row.count);
    for (const row of categoryCounts) byCategory[row.category] = Number(row.count);

    return res.json({
      complaints,
      summary: {
        total: complaints.length,
        byStatus,
        byCategory,
      },
    });
  } catch (error) {
    return next(error);
  }
});

router.patch("/complaints/:id/status", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    if (!Number.isSafeInteger(id) || id < 1) {
      return res.status(400).json({ error: "Invalid complaint ID." });
    }
    if (!statuses.includes(status)) {
      return res.status(400).json({ error: "Select Pending, In Progress or Resolved." });
    }

    const [result] = await pool.execute(
      "UPDATE complaints SET status = ? WHERE id = ?",
      [status, id],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Complaint not found." });
    }
    return res.json({ id, status });
  } catch (error) {
    return next(error);
  }
});

export default router;
