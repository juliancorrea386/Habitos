import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./Dashboard";
import Login from "./Login";
import Register from "./Register";
import AdminPanel from "./AdminPanel";

function App() {
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem("token"));
  const [user, setUser] = useState(undefined); // undefined mientras carga

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUserJSON = localStorage.getItem("user");

    let parsedUser = null;
    try {
      parsedUser = storedUserJSON ? JSON.parse(storedUserJSON) : null;
    } catch (e) {
      console.error("Error al parsear el usuario:", e);
    }

    setLoggedIn(!!token);
    setUser(parsedUser);
  }, []);

  if (user === undefined) return <div className="p-4">Cargando...</div>;

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            loggedIn
              ? user?.role === "admin"
                ? <Navigate to="/admin" />
                : <Navigate to="/dashboard" />
              : <Navigate to="/login" />
          }
        />

        <Route
          path="/login"
          element={
            <Login
              onLoginSuccess={() => {
                setLoggedIn(true);
                const storedUser = JSON.parse(localStorage.getItem("user"));
                setUser(storedUser);
              }}
            />
          }
        />

        <Route path="/register" element={<Register />} />

        <Route
          path="/dashboard"
          element={
            loggedIn ? (
              <Dashboard
                onLogout={() => {
                  setLoggedIn(false);
                  setUser(null);
                  localStorage.removeItem("token");
                  localStorage.removeItem("user");
                }}
              />
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/admin"
          element={
            loggedIn && user?.role === "admin" ? (
              <AdminPanel />
            ) : (
              <Navigate to="/dashboard" />
            )
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
