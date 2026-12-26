const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const pool = require("../config");

router.get("/me", auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, home_area, avatar_url, privacy_plans_created,
              privacy_outings_count, privacy_places_explored, privacy_home_area,
              plans_created, outings_count, places_explored, fav_categories, created_at
       FROM users WHERE id = $1`,
      [req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.patch("/me", auth, async (req, res) => {
  try {
    const allowed = [
      "name",
      "home_area",
      "avatar_url",
      "privacy_plans_created",
      "privacy_outings_count",
      "privacy_places_explored",
      "privacy_home_area",
      "fav_categories",
    ];
    const updates = [];
    const values = [];
    let idx = 1;

    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        updates.push(`${key} = $${idx}`);
        values.push(req.body[key]);
        idx++;
      }
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: "No fields to update" });
    }

    values.push(req.user.id);
    const query = `UPDATE users SET ${updates.join(", ")} WHERE id = $${idx} RETURNING id, name, email, home_area, avatar_url, fav_categories`;
    const result = await pool.query(query, values);
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
