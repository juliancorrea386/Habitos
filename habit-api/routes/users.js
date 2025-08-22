const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken: requireToken, isAdmin: requireAdmin } = require('../middleware/auth');


router.get('/', requireToken, requireAdmin, async (req, res) => {
  try {
    const [users] = await db.query('SELECT id, email, role FROM users');
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener usuarios" });
  }
});

router.delete('/:id', requireToken, requireAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.query('DELETE FROM users WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al eliminar usuario" });
  }
});

router.put('/:id', requireToken, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { email, role } = req.body;

  try {
    const [result] = await db.query(
      'UPDATE users SET email = ?, role = ? WHERE id = ?',
      [email, role, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al actualizar usuario" });
  }
});

router.get('/:id/habits', requireToken, requireAdmin, async (req, res) => {
  const { id } = req.params;

  try {
    const [habits] = await db.query(
      `SELECT id, name, streak, last_completed FROM habits WHERE user_id = ?`,
      [id]
    );
    res.json(habits);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener hábitos del usuario" });
  }
});

module.exports = router;
