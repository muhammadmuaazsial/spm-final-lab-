import { Router } from "express";
import pool from "../db.js";
import { hashPassword, verifyPassword } from "../passwords.js";
import { requiredText, validRegistrationNumber } from "../validation.js";

const router = Router();

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    registrationNo: user.registration_no,
    role: user.role,
  };
}

router.post("/register", async (req, res, next) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const registrationNo = typeof req.body.registrationNo === "string"
      ? req.body.registrationNo.trim().toUpperCase()
      : "";
    const { password } = req.body;

    if (!requiredText(name, 100)) {
      return res.status(400).json({ error: "Enter your name (up to 100 characters)." });
    }
    if (!validRegistrationNumber(registrationNo)) {
      return res.status(400).json({ error: "Enter a valid registration number, for example FA23-BSE-026." });
    }
    if (typeof password !== "string" || password.length < 8 || password.length > 128) {
      return res.status(400).json({ error: "Password must be between 8 and 128 characters." });
    }

    const [existing] = await pool.execute(
      "SELECT id FROM users WHERE registration_no = ?",
      [registrationNo],
    );
    if (existing.length > 0) {
      return res.status(409).json({ error: "That registration number is already registered." });
    }

    const passwordHash = await hashPassword(password);
    const [result] = await pool.execute(
      "INSERT INTO users (name, registration_no, password_hash, role) VALUES (?, ?, ?, 'Student')",
      [name, registrationNo, passwordHash],
    );
    req.session.user = {
      id: result.insertId,
      name,
      registration_no: registrationNo,
      role: "Student",
    };
    return res.status(201).json({ user: publicUser(req.session.user) });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "That registration number is already registered." });
    }
    return next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const registrationNo = typeof req.body.registrationNo === "string"
      ? req.body.registrationNo.trim().toUpperCase()
      : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";

    if (!validRegistrationNumber(registrationNo) && registrationNo !== "ADMIN-001") {
      return res.status(400).json({ error: "Enter a valid registration number." });
    }
    if (!password) return res.status(400).json({ error: "Enter your password." });

    const [users] = await pool.execute(
      "SELECT id, name, registration_no, password_hash, role FROM users WHERE registration_no = ?",
      [registrationNo],
    );
    if (users.length === 0 || !(await verifyPassword(password, users[0].password_hash))) {
      return res.status(401).json({ error: "Registration number or password is incorrect." });
    }

    req.session.user = users[0];
    return res.json({ user: publicUser(users[0]) });
  } catch (error) {
    return next(error);
  }
});

router.get("/me", (req, res) => {
  if (!req.session.user) return res.status(401).json({ error: "Please sign in." });
  return res.json({ user: publicUser(req.session.user) });
});

router.post("/logout", (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie("connect.sid");
    return res.json({ message: "Signed out." });
  });
});

export default router;
