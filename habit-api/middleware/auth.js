const jwt = require('jsonwebtoken');
const secret = process.env.JWT_SECRET || 'secreto_predeterminado';

// Middleware para verificar si el usuario tiene un token válido
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return res.status(401).json({ error: 'Token no proporcionado' });
    }

    console.log("🔐 Token recibido:", token); // 👈 Agregado

    jwt.verify(token, secret, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Token inválido' });
        }

      //console.log("✅ Payload decodificado:", user); // 👈 Agregado

        req.userId = user.id;
        req.userRole = user.role;
        next();
    });
}

// Middleware para verificar si el usuario es admin
function isAdmin(req, res, next) {
    if (req.userRole !== 'admin') {
        return res.status(403).json({ error: 'Acceso denegado: se requiere rol de administrador' });
    }
    next();
}

module.exports = {
    authenticateToken,
    isAdmin
};
