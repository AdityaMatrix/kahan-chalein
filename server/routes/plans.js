const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const pool = require("../config");

router.get("/", auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.id, p.creator_id, p.title, p.date_time, p.status, p.chosen_venue_id, p.created_at,
              u.name AS creator_name
       FROM plans p
       JOIN plan_participants pp ON pp.plan_id = p.id
       JOIN users u ON u.id = p.creator_id
       WHERE pp.user_id = $1 AND pp.status = 'joined'
       ORDER BY p.created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/", auth, async (req, res) => {
  try {
    const { title, date_time, invite_friend_ids = [] } = req.body;
    if (!title) {
      return res.status(400).json({ error: "title is required" });
    }

    const planResult = await pool.query(
      `INSERT INTO plans (creator_id, title, date_time, status)
       VALUES ($1, $2, $3, 'planning')
       RETURNING id`,
      [req.user.id, title, date_time || null]
    );
    const planId = planResult.rows[0].id;

    await pool.query(
      "UPDATE users SET plans_created = plans_created + 1 WHERE id = $1",
      [req.user.id]
    );

    await pool.query(
      "INSERT INTO plan_participants (plan_id, user_id, status, joined_at) VALUES ($1, $2, 'joined', NOW())",
      [planId, req.user.id]
    );

    for (const friendId of invite_friend_ids) {
      await pool.query(
        "INSERT INTO plan_participants (plan_id, user_id, status) VALUES ($1, $2, 'invited')",
        [planId, friendId]
      );
    }

    res.status(201).json({ planId, message: "Plan created" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id", auth, async (req, res) => {
  try {
    const { id } = req.params;
    const participant = await pool.query(
      "SELECT * FROM plan_participants WHERE plan_id = $1 AND user_id = $2",
      [id, req.user.id]
    );
    if (participant.rows.length === 0) {
      return res.status(403).json({ error: "Not a participant of this plan" });
    }

    const plan = await pool.query(
      `SELECT p.*, u.name AS creator_name
       FROM plans p JOIN users u ON u.id = p.creator_id WHERE p.id = $1`,
      [id]
    );
    if (plan.rows.length === 0) {
      return res.status(404).json({ error: "Plan not found" });
    }

    const participants = await pool.query(
      `SELECT pp.user_id, pp.status, pp.joined_at, u.name, u.email
       FROM plan_participants pp JOIN users u ON u.id = pp.user_id WHERE pp.plan_id = $1`,
      [id]
    );

    res.json({ plan: plan.rows[0], participants: participants.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/:id/join", auth, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query(
      "UPDATE plan_participants SET status = 'joined', joined_at = NOW() WHERE plan_id = $1 AND user_id = $2 AND status = 'invited'",
      [id, req.user.id]
    );
    res.json({ message: "Joined plan" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/:id/preferences", auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { category, price_range, time_slots, preferred_areas } = req.body;

    await pool.query(
      `INSERT INTO preferences (plan_id, user_id, category, price_range, time_slots, preferred_areas)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (plan_id, user_id) DO UPDATE SET
         category = EXCLUDED.category,
         price_range = EXCLUDED.price_range,
         time_slots = EXCLUDED.time_slots,
         preferred_areas = EXCLUDED.preferred_areas`,
      [id, req.user.id, category, price_range, time_slots || [], preferred_areas || []]
    );

    res.json({ message: "Preferences saved" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
