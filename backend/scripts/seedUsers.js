import 'dotenv/config';
import bcrypt from 'bcrypt';
import { connectToMongoDB, disconnectFromMongoDB } from '../config/db.js';
import Usuario from '../models/userModel.js';

const usuariosIniciales = [
  {
    nombre: process.env.ADMIN_NOMBRE || 'Administrador Hermanos Jota',
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
    rol: 'administrador'
  },
  {
    nombre: process.env.CLIENT_NOMBRE || 'Cliente de Prueba',
    email: process.env.CLIENT_EMAIL,
    password: process.env.CLIENT_PASSWORD,
    rol: 'cliente'
  }
];

const seedUsers = async () => {
  const faltantes = usuariosIniciales
    .filter((u) => !u.email || !u.password)
    .map((u) => u.rol);

  if (faltantes.length > 0) {
    console.error(
      `Error: Faltan variables de entorno (email/password) para: ${faltantes.join(', ')}. ` +
      'Configurá ADMIN_EMAIL, ADMIN_PASSWORD, CLIENT_EMAIL y CLIENT_PASSWORD en backend/.env'
    );
    process.exit(1);
  }

  await connectToMongoDB();

  try {
    for (const data of usuariosIniciales) {
      const emailNormalizado = data.email.toLowerCase().trim();
      const existente = await Usuario.findOne({ email: emailNormalizado });

      if (existente) {
        if (existente.rol !== data.rol) {
          existente.rol = data.rol;
          await existente.save();
          console.log(`↻ Rol actualizado a '${data.rol}' para: ${emailNormalizado}`);
        } else {
          console.log(`• Ya existe (${data.rol}): ${emailNormalizado}`);
        }
        continue;
      }

      const hashedPassword = await bcrypt.hash(data.password, 10);
      await Usuario.create({
        nombre: data.nombre.trim(),
        email: emailNormalizado,
        password: hashedPassword,
        rol: data.rol
      });

      console.log(`✓ Usuario creado (${data.rol}): ${emailNormalizado}`);
    }

    console.log('✓ Seed de usuarios completado exitosamente');
  } finally {
    await disconnectFromMongoDB();
  }
};

seedUsers()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Error en seedUsers:', err);
    process.exit(1);
  });