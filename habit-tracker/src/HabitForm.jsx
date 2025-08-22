import React from "react";
import { useState } from "react";

export default function HabitForm({ onHabitCreated }) {
  const [name, setName] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:4000/api/habits", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // ✅ Agregar el token aquí
        },
        body: JSON.stringify({ name }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Error al crear hábito");
      }

      const data = await res.json();
      onHabitCreated(data);
      setName("");
    } catch (err) {
      console.error("Error al crear hábito:", err);
      alert(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Nombre del hábito"
        className="p-2 border rounded w-full"
      />
      <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
        Crear
      </button>
    </form>
  );
}
