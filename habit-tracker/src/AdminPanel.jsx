import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
export default function AdminPanel() {
    const [habitsModalVisible, setHabitsModalVisible] = useState(false);
    const [selectedHabits, setSelectedHabits] = useState([]);
    const [selectedUserEmail, setSelectedUserEmail] = useState('');
    const [users, setUsers] = useState([]);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({ email: "", role: "" });
    const token = localStorage.getItem("token");
    const navigate = useNavigate();
    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await fetch("http://localhost:4000/api/users", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            const data = await res.json();
            setUsers(data);
        } catch (err) {
            console.error("Error al obtener usuarios:", err);
        }
    };
    const openHabitsModal = async (userId, email) => {
        try {
            const res = await fetch(`http://localhost:4000/api/users/${userId}/habits`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (!res.ok) throw new Error('Error al obtener hábitos');

            const data = await res.json();
            setSelectedHabits(data);
            setSelectedUserEmail(email);
            setHabitsModalVisible(true);
        } catch (err) {
            console.error("Error al obtener hábitos:", err);
        }
    };


    const handleDelete = async (id) => {
        const confirm = window.confirm("¿Seguro que deseas eliminar este usuario?");
        if (!confirm) return;

        try {
            const res = await fetch(`http://localhost:4000/api/users/${id}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
            });

            if (res.ok) {
                setUsers((prev) => prev.filter((user) => user.id !== id));
            } else {
                const error = await res.json();
                alert(error.error || "Error al eliminar usuario");
            }
        } catch (err) {
            console.error(err);
            alert("Error de red al eliminar usuario");
        }
    };

    const openEditModal = (user) => {
        setEditingUser(user);
        setFormData({ email: user.email, role: user.role });
    };

    const closeModal = () => {
        setEditingUser(null);
        setFormData({ email: "", role: "" });
    };

    const handleUpdate = async () => {
        await fetch(`http://localhost:4000/api/users/${editingUser.id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(formData),
        });

        closeModal();
        fetchUsers();
    };
    const handleLogout = () => {
        localStorage.removeItem("token"); // Borrar el token
        navigate("/login"); // Redirigir al login
    };

    return (
        <div className="p-4">
            <h1 className="text-2xl font-bold mb-4">Panel de Administración</h1>
            <button
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded"
            >
                Salir
            </button>

            <table className="w-full border">
                <thead>
                    <tr className="bg-gray-100">
                        <th className="border px-4 py-2">ID</th>
                        <th className="border px-4 py-2">Email</th>
                        <th className="border px-4 py-2">Rol</th>
                        <th className="border px-4 py-2">Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map((user) => (
                        <tr key={user.id}>
                            <td className="border px-4 py-2">{user.id}</td>
                            <td className="border px-4 py-2">{user.email}</td>
                            <td className="border px-4 py-2">{user.role}</td>
                            <td className="border px-4 py-2 space-x-2">
                                <button
                                    onClick={() => openEditModal(user)}
                                    className="bg-yellow-500 text-white px-2 py-1 rounded hover:bg-yellow-600"
                                >
                                    Editar
                                </button>
                                <button
                                    onClick={() => handleDelete(user.id)}
                                    className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600"
                                >
                                    Eliminar
                                </button>
                                <button
                                    onClick={() => openHabitsModal(user.id, user.email)}
                                    className="text-sm bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
                                >
                                    Ver Hábitos
                                </button>


                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* Modal fuera del map */}
            {editingUser && (
                <div style={{
                    position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
                    background: "rgba(0,0,0,0.5)", display: "flex",
                    alignItems: "center", justifyContent: "center",
                    zIndex: 1000
                }}>
                    <div style={{ background: "#fff", padding: 20, borderRadius: 8, width: "300px" }}>
                        <h3 className="text-lg font-semibold mb-4">Editar Usuario</h3>
                        <input
                            type="email"
                            className="w-full border px-2 py-1 mb-2"
                            placeholder="Email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                        <select
                            className="w-full border px-2 py-1 mb-4"
                            value={formData.role}
                            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                        >
                            <option value="user">Usuario</option>
                            <option value="admin">Administrador</option>
                        </select>
                        <div className="flex justify-between">
                            <button
                                onClick={handleUpdate}
                                className="bg-green-500 text-white px-4 py-1 rounded hover:bg-green-600"
                            >
                                Guardar
                            </button>
                            <button
                                onClick={closeModal}
                                className="bg-gray-400 text-white px-4 py-1 rounded hover:bg-gray-500"
                            >
                                Cancelar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {habitsModalVisible && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-semibold">Hábitos de: {selectedUserEmail}</h2>
                            <button
                                onClick={() => setHabitsModalVisible(false)}
                                className="text-gray-500 hover:text-gray-700 text-xl font-bold"
                            >
                                &times;
                            </button>
                        </div>

                        {selectedHabits.length > 0 ? (
                            <table className="w-full border text-sm">
                                <thead>
                                    <tr className="bg-gray-100">
                                        <th className="border px-4 py-2">Nombre</th>
                                        <th className="border px-4 py-2">Racha</th>
                                        <th className="border px-4 py-2">Última vez completado</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedHabits.map((habit) => (
                                        <tr key={habit.id}>
                                            <td className="border px-4 py-2">{habit.name}</td>
                                            <td className="border px-4 py-2">{habit.streak}</td>
                                            <td className="border px-4 py-2">
                                                {habit.last_completed
                                                    ? new Date(habit.last_completed).toLocaleDateString()
                                                    : "Nunca"}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <p className="text-gray-600">Este usuario no tiene hábitos registrados.</p>
                        )}

                        <div className="flex justify-end mt-4">
                            <button
                                onClick={() => setHabitsModalVisible(false)}
                                className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
