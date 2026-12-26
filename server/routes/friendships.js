const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const pool = require("../config");

router.post("/add", auth, async (req, res) => {
  try {
    const { friend_email } = req.body;
    if (!friend_email) {
      return res.status(400).json({ error: "friend_email is required" });
    }

    const friendResult = await pool.query("SELECT id FROM users WHERE email = $1", [friend_email]);
    if (friendResult.rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }
    const friendId = friendResult.rows[0].id;
    if (friendId === req.user.id) {
      return res.status(400).json({ error: "Cannot add yourself" });
    }

    const existing = await pool.query(
      "SELECT * FROM friendships WHERE (user_id = $1 AND friend_id = $2) OR (user_id = $2 AND friend_id = $1)",
      [req.user.id, friendId]
    );
    if (existing.rows.length > 0) {
      return res.status(400).json({ error: "Friendship already exists" });
    }

    await pool.query(
      "INSERT INTO friendships (user_id, friend_id, status) VALUES ($1, $2, 'pending')",
      [req.user.id, friendId]
    );
    res.status(201).json({ message: "Friend request sent" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/list", auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT f.id, f.status, f.created_at,
              u.id AS friend_id, u.name, u.email, u.home_area, u.avatar_url
       FROM friendships f
       JOIN users u ON (CASE WHEN f.user_id = $1 THEN f.friend_id = u.id ELSE f.user_id = u.id END)
       WHERE (f.user_id = $1 OR f.friend_id = $1) AND f.status = 'accepted'`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/respond", auth, async (req, res) => {
  try {
    const { friendship_id, accept } = req.body;
    const result = await pool.query(
      "UPDATE friendships SET status = $1 WHERE id = $2 AND friend_id = $3 AND status = 'pending' RETURNING id",
      [accept ? "accepted" : "blocked", friendship_id, req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Friend request not found" });
    }
    res.json({ message: accept ? "Friend added" : "Request declined" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
