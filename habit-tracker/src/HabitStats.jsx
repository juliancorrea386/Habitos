// src/components/HabitStats.jsx
import React, { useEffect, useState } from "react";
import CalendarHeatmap from "react-calendar-heatmap";
import "react-calendar-heatmap/dist/styles.css";
import { subDays } from "date-fns";

export default function HabitStats({ habitId }) {
    const [history, setHistory] = useState([]);

    useEffect(() => {
        const token = localStorage.getItem("token");

        fetch(`http://localhost:4000/api/habits/${habitId}/history`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        })
            .then((res) => {
                if (!res.ok) {
                    throw new Error("Error al obtener historial");
                }
                return res.json();
            })
            .then(setHistory)
            .catch((err) => {
                console.error(err);
                alert("Error al cargar historial del hábito");
            });
    }, [habitId]);

    const today = new Date();
    const startDate = subDays(today, 120);

    return (
        <div className="mt-4">
            <h3 className="text-md font-semibold mb-2">Historial de completados</h3>
            <CalendarHeatmap
                startDate={startDate}
                endDate={today}
                values={history.map(h => ({
                    date: h.completed_date,
                    count: 1,
                }))}
                classForValue={value => {
                    if (!value) return "color-empty";
                    return "color-github-4";
                }}
                showWeekdayLabels
            />
        </div>
    );
}
