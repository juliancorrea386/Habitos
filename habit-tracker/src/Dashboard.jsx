import React, { useState, useEffect } from 'react';
import { useNavigate } from "react-router-dom";
import HabitCard from './HabitCard';
import HabitForm from "./HabitForm";
import HabitStats from './HabitStats';
import UserStats from './UserStats';

export default function Dashboard() {
    const [habits, setHabits] = useState([]);
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);

    const token = localStorage.getItem("token");

    useEffect(() => {
        const token = localStorage.getItem("token");
        const user = JSON.parse(localStorage.getItem("user"));
        fetch("http://localhost:4000/api/habits", {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        })
            .then((res) => {
                if (!res.ok) {
                    throw new Error("Error al obtener hábitos");
                }
                return res.json();
            })
            .then(setHabits)
            .catch((err) => {
                console.error(err);
                alert("Error al obtener hábitos");
            });
    }, []);


    const handleHabitCreated = (newHabit) => {
        setHabits((prev) => [...prev, newHabit]);
    };

    const handleHabitDelete = async (id) => {
        const shouldDelete = window.confirm("¿Seguro que quieres eliminar este hábito?");
        if (!shouldDelete) return;

        const token = localStorage.getItem("token");

        try {
            const res = await fetch(`http://localhost:4000/api/habits/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || "Error desconocido al eliminar");
            }

            setHabits((prev) => prev.filter((habit) => habit.id !== id));
        } catch (err) {
            console.error("Error al eliminar hábito:", err);
            alert(err.message || "Error de red al eliminar hábito");
        }
    };

    const handleStreakIncrement = async (id) => {
        try {
            const res = await fetch(`http://localhost:4000/api/habits/${id}/streak`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({}), // cuerpo vacío si no se requiere nada más
            });

            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.message || "Error al actualizar racha");
            }

            const updatedHabit = await res.json();

            // Actualiza solo el hábito modificado
            setHabits((prevHabits) =>
                prevHabits.map((habit) =>
                    habit.id === updatedHabit.id ? updatedHabit : habit
                )
            );
        } catch (err) {
            console.error(err);
            alert("No se pudo actualizar la racha.");
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token"); // Borrar el token
        navigate("/login"); // Redirigir al login
    };

    return (
        <div className="p-4 max-w-2xl mx-auto">
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-bold">Mis hábitos</h1>
                <button
                    onClick={handleLogout}
                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded"
                >
                    Salir
                </button>
            </div>

            <HabitForm onHabitCreated={handleHabitCreated} />

            <div className="grid grid-cols-1 gap-4">
                {habits.map((habit) => (
                    <HabitCard
                        key={habit.id}
                        habit={habit}
                        onStreakIncrement={handleStreakIncrement}
                        onDelete={handleHabitDelete}
                    />
                ))}
            </div>
            <div className="mt-8">
                <h2 className="text-xl font-bold mb-4">Estadísticas de hábitos</h2>
                <UserStats userId={JSON.parse(localStorage.getItem("user"))?.id} />
            </div>
        </div>


    );
}