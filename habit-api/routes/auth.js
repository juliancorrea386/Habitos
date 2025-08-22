const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../db");

const SECRET = "secreto_predeterminado"; // ⚠️ En producción, usa variables de entorno

// Registro
router.post("/register", async (req, res) => {
  const { email, password, role = "user" } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Correo y contraseña son obligatorios" });
  }

  try {
    // Verificar si ya existe ese correo
    const [existingUser] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    if (existingUser.length > 0) {
      return res.status(409).json({ message: "El correo ya está registrado" });
    }

    // Hashear la contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insertar nuevo usuario
    await db.query(
      "INSERT INTO users (email, password, role) VALUES (?, ?, ?)",
      [email, hashedPassword, role]
    );

    return res.status(201).json({ message: "Usuario registrado exitosamente" });
  } catch (error) {
    console.error("Error al registrar usuario:", error);
    return res.status(500).json({ message: "Error del servidor" });
  }
});

// Login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const [[user]] = await db.query("SELECT * FROM users WHERE email = ?", [email]);

  if (!user) return res.status(401).json({ error: "Usuario no encontrado" });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: "Contraseña incorrecta" });

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role, }, SECRET, { expiresIn: "1d" });
  //console.log("🔐 Token generado:", token);
  //console.log("📦 Contenido del token:", jwt.decode(token));
  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role // asegúrate de tener esta columna en tu tabla `users`
    }
  });
  //console.log(`Token ${token} Token`);
});

module.exports = router;
