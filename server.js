import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import { createClient } from "@supabase/supabase-js";
import reportesRoutes from "./routes/reportes.js"; 

const app = express();



// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rutas
app.use("/api/reportes", reportesRoutes);

app.get('/', (req, res) => {
  res.send('Servidor de Skynet Gestión de Visitas Activo.');
});

// Puerto
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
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
    console.error("❌ Error al obtener usuarios:", err);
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
    console.error("❌ Error al eliminar usuario:", err);
    return res.status(500).json({ message: "Error al eliminar usuario" });
  }
});
