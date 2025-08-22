import React from "react";
import { useEffect, useState } from "react";
import HabitStats from "./HabitStats";

export default function HabitCard({ habit, onStreakIncrement, onDelete }) {

  const [history, setHistory] = useState([]);
  const today = new Date().toISOString().split("T")[0];
  const completedToday = habit.last_completed?.split("T")[0] === today;

  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch(`http://localhost:4000/api/habits/${habit.id}/history`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then(setHistory)
      .catch(console.error);
  }, [habit.id]);

  const handleClick = () => {
    onStreakIncrement(habit.id); // 🔁 solo llama la función del padre
  };

  return (
    <div className="bg-white p-5 shadow rounded-xl mb-4 flex flex-col gap-4 md:flex-row md:items-start justify-between">
      {/* Información principal del hábito */}
      <div className="flex-1">
        <h2 className="text-xl font-bold text-gray-800 mb-1">{habit.name}</h2>
        <p className="text-gray-600 text-sm">Racha: <span className="font-semibold">{habit.streak}</span></p>
        <p className="text-sm text-gray-500">
          Última vez: {habit.last_completed ? new Date(habit.last_completed).toLocaleDateString() : "Nunca"}
        </p>
        <div className="mt-4 flex gap-2">
          <button
            onClick={handleClick}
            disabled={completedToday}
            className={`px-4 py-1 rounded text-white font-semibold transition ${completedToday
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-green-500 hover:bg-green-600"
              }`}
          >
            +1
          </button>
          <button
            onClick={() => onDelete(habit.id)}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-1 rounded font-semibold transition"
          >
            🗑
          </button>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="md:w-[320px] border-t md:border-t-0 md:border-l border-gray-200 md:pl-6 pt-4 md:pt-0">
        <h3 className="text-md font-semibold text-gray-700 mb-2 flex items-center gap-2">
          📊 Historial de completados
        </h3>
        <HabitStats habitId={habit.id} />
      </div>
    </div>
  );
}