import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import { createClient } from "@supabase/supabase-js";
import reportesRoutes from "./routes/reportes.js"; 

const app = express();

//  ACTUALIZAR CORS - Agrega tu frontend de Vercel
app.use(cors({
  origin: [
    'http://localhost:5173',                    
    'https://skynet-gestion-visitas.vercel.app',          
    
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rutas
app.use("/api/reportes", reportesRoutes);

//  Ruta de health check mejorada
app.get('/', (req, res) => {
  res.json({ 
    message: 'Servidor de Skynet Gestión de Visitas Activo',
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

//  Puerto - Railway usa process.env.PORT automáticamente
const PORT = process.env.PORT || 3001;
app.listen(PORT, '0.0.0.0', () => { 
  console.log(` Servidor corriendo en puerto ${PORT}`);
  console.log(` Entorno: ${process.env.NODE_ENV || 'development'}`);
});

// Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Obtener usuarios
app.get("/api/users", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("profiles")
      .select(`
        id,
        nombre,
        correo,
        rol_id,
        roles ( nombre )
      `)
      .order("created_at", { ascending: false });

    if (error) throw error;

    const users = data.map((u) => ({
      id: u.id,
      nombre: u.nombre,
      correo: u.correo,
      rol: u.roles?.nombre || "Sin rol"
    }));

    return res.json(users);

  } catch (err) {
    console.error(" Error al obtener usuarios:", err);
    return res.status(500).json({ message: "Error al obtener usuarios" });
  }
});

// Eliminar usuario
app.delete("/api/delete-user/:id", async (req, res) => {
  const { id } = req.params;

  try {
    await supabase.auth.admin.deleteUser(id);
    await supabase.from("profiles").delete().eq("id", id);

    return res.json({ message: "Usuario eliminado correctamente" });

  } catch (err) {
    console.error(" Error al eliminar usuario:", err);
    return res.status(500).json({ message: "Error al eliminar usuario" });
  }
});

//  Manejo de errores 404
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Ruta no encontrada',
    path: req.path 
  });
});

//  Manejo de errores globales
app.use((err, req, res, next) => {
  console.error(' Error no manejado:', err);
  res.status(500).json({ 
    error: 'Error interno del servidor',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Error interno'
  });
});
