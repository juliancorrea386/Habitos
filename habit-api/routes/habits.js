const express = require("express");
const router = express.Router();
const db = require("../db");
const { authenticateToken } = require('../middleware/auth');

// Obtener todos los hábitos del usuario autenticado
router.get("/", authenticateToken, async (req, res) => {
    try {
        const [habits] = await db.query('SELECT * FROM habits WHERE user_id = ?', [req.userId]);
        res.json(habits);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Error al obtener hábitos" });
    }
});

// Crear un nuevo hábito para el usuario autenticado
router.post("/", authenticateToken, async (req, res) => {
    const { name } = req.body;
    try {
        const [result] = await db.query(
            "INSERT INTO habits (name, user_id) VALUES (?, ?)",
            [name, req.userId]
        );
        res.json({ id: result.insertId, name, streak: 0 });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Error al crear hábito" });
    }
});

// Aumentar la racha de un hábito (sin validación de fecha)
router.put("/:id/complete", authenticateToken, async (req, res) => {
    const { id } = req.params;
    try {
        await db.query("UPDATE habits SET streak = streak + 1 WHERE id = ? AND user_id = ?", [id, req.userId]);
        res.json({ message: "Hábito actualizado" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Error al actualizar racha" });
    }
});

// Completar hábito validando historial (una vez al día)
router.put('/:id/streak', authenticateToken, async (req, res) => {
    const { id } = req.params;
    const today = new Date().toISOString().split("T")[0];
    
    try {
        // Verificar si ya fue completado hoy
        const [existing] = await db.query(
            "SELECT * FROM habit_history WHERE habit_id = ? AND completed_date = ?",
            [id, today]
        );

        if (existing.length > 0) {
            return res.status(400).json({ error: "Ya fue completado hoy" });
        }

        // Incrementar racha y actualizar fecha
        const [update] = await db.query(
            "UPDATE habits SET streak = streak + 1, last_completed = ? WHERE id = ? AND user_id = ?",
            [today, id, req.userId]
        );

        
        // Registrar historial
        await db.query(
            "INSERT INTO habit_history (habit_id, completed_date) VALUES (?, ?)",
            [id, today]
        );

        const [updatedHabit] = await db.query("SELECT * FROM habits WHERE id = ?", [id]);
        res.json(updatedHabit[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Error al completar hábito" });
    }
});

// Eliminar un hábito (y su historial)
router.delete("/:id", authenticateToken, async (req, res) => {
    const { id } = req.params;
    try {
        await db.query("DELETE FROM habit_history WHERE habit_id = ?", [id]);

        const [result] = await db.query(
            "DELETE FROM habits WHERE id = ? AND user_id = ?",
            [id, req.userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Hábito no encontrado o no autorizado" });
        }

        res.json({ message: "Hábito y su historial eliminados correctamente" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Error al eliminar el hábito" });
    }
});

// Obtener historial de completados de un hábito
router.get("/:id/history", authenticateToken, async (req, res) => {
    const { id } = req.params;
    try {
        const [rows] = await db.query(
            "SELECT completed_date FROM habit_history WHERE habit_id = ?",
            [id]
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Error al obtener el historial" });
    }
});

// Registrar finalización de un hábito
router.post('/:habitId/complete', authenticateToken, async (req, res) => {
  const { habitId } = req.params;
  const userId = req.userId;

  try {
    // Verificar si ya lo completó hoy
    const [existing] = await db.query(
      'SELECT * FROM habit_completions WHERE user_id = ? AND habit_id = ? AND DATE(completed_at) = CURDATE()',
      [userId, habitId]
    );

    if (existing.length > 0) {
      return res.status(400).json({ error: 'Ya has marcado este hábito como completado hoy' });
    }

    // Registrar la finalización
    await db.query(
      'INSERT INTO habit_completions (user_id, habit_id) VALUES (?, ?)',
      [userId, habitId]
    );

    res.json({ success: true, message: 'Hábito marcado como completado' });
  } catch (error) {
    console.error('Error al registrar finalización de hábito:', error);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

module.exports = router;
