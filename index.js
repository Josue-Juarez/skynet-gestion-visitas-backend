import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Conexión con SERVICE ROLE KEY (solo backend)
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

// 🟩 Ruta para crear usuarios desde el panel de Admin
app.post("/api/create-user", async (req, res) => {
  try {
    const { nombre, correo, rol, password } = req.body;

    if (!nombre || !correo || !rol || !password) {
      return res.status(400).json({ message: "Todos los campos son obligatorios." });
    }

    // 1️⃣ Crear usuario en Supabase Auth
    const { data: userData, error: userError } =
      await supabase.auth.admin.createUser({
        email: correo,
        password,
        email_confirm: true,
      });

    if (userError) throw userError;

    const userId = userData.user.id;

    // 2️⃣ Convertir rol a rol_id (tabla roles)
    const rol_id = rol === "supervisor" ? 2 : 3;

    // 3️⃣ Insertar en tabla profiles
    const { error: profileError } = await supabase
      .from("profiles")
      .insert([{ id: userId, nombre, rol_id }]);

    if (profileError) throw profileError;

    res.status(200).json({
      message: "Usuario creado correctamente",
      userId
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error interno", error: error.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () =>
  console.log(`🚀 Servidor backend corriendo en puerto ${PORT}`)
);
