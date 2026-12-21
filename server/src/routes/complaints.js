import { Router } from "express";
import pool from "../db.js";
import { categories, requiredText } from "../validation.js";

const router = Router();

function requireStudent(req, res, next) {
  if (!req.session.user) return res.status(401).json({ error: "Please sign in." });
  if (req.session.user.role !== "Student") {
    return res.status(403).json({ error: "Only students can submit complaints." });
  }
  return next();
}

router.post("/", requireStudent, async (req, res, next) => {
  try {
    const { category } = req.body;
    const location = typeof req.body.location === "string" ? req.body.location.trim() : "";
    const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
    const description = typeof req.body.description === "string" ? req.body.description.trim() : "";

    if (!categories.includes(category)) {
      return res.status(400).json({ error: "Select a valid complaint category." });
    }
    if (!requiredText(location, 150)) {
      return res.status(400).json({ error: "Enter a location (up to 150 characters)." });
    }
    if (!requiredText(title, 150)) {
      return res.status(400).json({ error: "Enter a title (up to 150 characters)." });
    }
    if (!requiredText(description, 2000)) {
      return res.status(400).json({ error: "Enter a description (up to 2000 characters)." });
    }

    const [result] = await pool.execute(
      "INSERT INTO complaints (student_id, category, location, title, description, status) VALUES (?, ?, ?, ?, ?, 'Pending')",
      [req.session.user.id, category, location, title, description],
    );
    return res.status(201).json({ id: result.insertId, status: "Pending" });
  } catch (error) {
    return next(error);
  }
});

export default router;
