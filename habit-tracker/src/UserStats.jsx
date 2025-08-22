// src/components/UserStats.jsx
import React, { useEffect, useState } from "react";
import Calendar from "react-calendar";
import "./index.css"; // Asegúrate de tener los estilos de react-calendar
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function UserStats({ userId }) {
    const [stats, setStats] = useState(null);
    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        const res = await fetch(`http://localhost:4000/api/stats/${userId}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        const data = await res.json();
        setStats(data);
    };

    if (!stats) return <p>Cargando estadísticas...</p>;

    return (
        <div className="p-4">
            <h2 className="text-2xl font-bold mb-4">Estadísticas personales</h2>

            {/* 🔥 Racha más larga */}
            <div className="mb-6">
                <h3 className="text-lg font-semibold">🔥 Racha más larga:</h3>
                <p className="text-2xl">{stats.longestStreak} días</p>
            </div>

            {/* 📅 Calendario de días completados */}
            <div className="mb-6">
                <h3 className="text-lg font-semibold">📅 Días en que completaste un hábito:</h3>
                <Calendar
                    tileClassName={({ date }) =>
                        stats.completedDays.includes(date.toISOString().split("T")[0])
                            ? "bg-green-400 text-white rounded-full"
                            : ""
                    }
                />
            </div>

            {/* 📊 Gráfico semanal/mensual */}
            <div>
                <h3 className="text-lg font-semibold">📊 Total de hábitos completados por semana:</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart width={500} height={300} data={stats.weeklySummary}>
                        <XAxis dataKey="week" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="count" fill="#8884d8" />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
