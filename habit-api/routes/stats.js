// 📁 routes/stats.js
const express = require("express");
const router = express.Router();
const db = require("../db");
const { authenticateToken } = require("../middleware/auth");

// GET /api/stats/:userId
router.get("/:userId", authenticateToken, async (req, res) => {
    const { userId } = req.params;

    try {
        // 1. 🔥 Racha más larga
        const [datesResult] = await db.query(
            `SELECT DATE(completed_at) AS date
       FROM habit_completions
       WHERE user_id = ?
       ORDER BY completed_at ASC`,
            [userId]
        );

        const completedDates = datesResult.map(row => row.date);

        let longestStreak = 0, currentStreak = 0;
        let prevDate = null;

        for (let dateStr of completedDates) {
            const date = new Date(dateStr);
            if (prevDate) {
                const diff = (date - prevDate) / (1000 * 60 * 60 * 24);
                if (diff === 1) {
                    currentStreak++;
                } else {
                    currentStreak = 1;
                }
            } else {
                currentStreak = 1;
            }
            longestStreak = Math.max(longestStreak, currentStreak);
            prevDate = date;
        }

        // 2. 📅 Días completados para calendario
        const completedDays = completedDates.map(d => {
            const dateObj = new Date(d);
            return dateObj.toISOString().slice(0, 10);
        });

        // 3. 📊 Total por semana
        const [weekly] = await db.query(
            `SELECT YEARWEEK(completed_at, 1) AS week, COUNT(*) AS count
       FROM habit_completions
       WHERE user_id = ?
       GROUP BY week
       ORDER BY week`,
            [userId]
        );

        // 4. 📊 Total por mes
        const [monthly] = await db.query(
            `SELECT DATE_FORMAT(completed_at, '%Y-%m') AS month, COUNT(*) AS count
       FROM habit_completions
       WHERE user_id = ?
       GROUP BY month
       ORDER BY month`,
            [userId]
        );

        res.json({
            longestStreak,
            completedDays,
            weeklySummary: weekly.map(row => ({
                week: `${String(row.week).slice(0, 4)}-W${String(row.week).slice(4)}`,
                count: row.count
            })),
            monthlySummary: monthly.map(row => {
                const [year, month] = row.month.split("-");
                const monthNames = [
                    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
                    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
                ];
                return {
                    month: `${monthNames[parseInt(month, 10) - 1]} ${year}`,
                    count: row.count
                };
            })

        });
    } catch (error) {
        console.error("Error al obtener estadísticas:", error);
        res.status(500).json({ error: "Error al obtener estadísticas del usuario" });
    }
});

module.exports = router;
