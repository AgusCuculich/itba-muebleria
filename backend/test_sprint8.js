import 'dotenv/config';
import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.join(import.meta.dirname, '.env') });
import mongoose from 'mongoose';
import express from 'express';
import cors from 'cors';
import logger from './middleware/logger.js';
import productRoutes from './routes/productRoutes.js';
import authRoutes from './routes/authRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import { connectToMongoDB, disconnectFromMongoDB } from './config/db.js';
import Usuario from './models/userModel.js';
import Pedido from './models/orderModel.js';

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/productos', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/pedidos', orderRoutes);

// Manejador de errores
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') {
    return res.status(400).json({ success: false, message: err.message });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: `Identificador inválido: ${err.value}` });
  }
  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: 'Registro duplicado' });
  }
  res.status(err.status || 500).json({ success: false, message: err.message || 'Error interno' });
});

async function runTests() {
  console.log('--- Iniciando Pruebas Automatizadas Sprint 8 ---');
  await connectToMongoDB();

  const testEmail = `test_${Date.now()}@example.com`;
  const testPassword = 'PasswordSeguro123!';
  const testNombre = 'Usuario de Prueba Sprint 8';

  let server;
  const port = 3009;

  await new Promise((resolve) => {
    server = app.listen(port, resolve);
  });

  const baseUrl = `http://localhost:${port}`;

  try {
    // 1. Registro exitoso
    console.log('\n1. Test POST /api/auth/registro (Exitoso)');
    const resReg = await fetch(`${baseUrl}/api/auth/registro`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: testNombre, email: testEmail, password: testPassword })
    });
    const dataReg = await resReg.json();
    console.log('Status:', resReg.status, 'Response:', dataReg);
    if (resReg.status !== 201 || !dataReg.success || !dataReg.data.id || dataReg.data.password) {
      throw new Error('Fallo en registro exitoso');
    }

    // 2. Registro duplicado
    console.log('\n2. Test POST /api/auth/registro (Email duplicado)');
    const resRegDup = await fetch(`${baseUrl}/api/auth/registro`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: testNombre, email: testEmail, password: testPassword })
    });
    const dataRegDup = await resRegDup.json();
    console.log('Status:', resRegDup.status, 'Response:', dataRegDup);
    if (resRegDup.status !== 409 || dataRegDup.success !== false) {
      throw new Error('Fallo en detección de email duplicado');
    }

    // 3. Login exitoso
    console.log('\n3. Test POST /api/auth/login (Credenciales correctas)');
    const resLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: testPassword })
    });
    const dataLogin = await resLogin.json();
    console.log('Status:', resLogin.status, 'Token recibido:', Boolean(dataLogin.token), 'Data:', dataLogin.data);
    if (resLogin.status !== 200 || !dataLogin.success || !dataLogin.token) {
      throw new Error('Fallo en login');
    }
    const token = dataLogin.token;

    // 4. Login fallido
    console.log('\n4. Test POST /api/auth/login (Contraseña incorrecta)');
    const resLoginBad = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: 'password_erroneo' })
    });
    const dataLoginBad = await resLoginBad.json();
    console.log('Status:', resLoginBad.status, 'Response:', dataLoginBad);
    if (resLoginBad.status !== 401 || dataLoginBad.success !== false) {
      throw new Error('Fallo en rechazo de login inválido');
    }

    // 5. Perfil sin token (401)
    console.log('\n5. Test GET /api/auth/perfil (Sin token)');
    const resPerfilNoToken = await fetch(`${baseUrl}/api/auth/perfil`);
    const dataPerfilNoToken = await resPerfilNoToken.json();
    console.log('Status:', resPerfilNoToken.status, 'Response:', dataPerfilNoToken);
    if (resPerfilNoToken.status !== 401 || dataPerfilNoToken.success !== false) {
      throw new Error('Fallo en ruta protegida sin token');
    }

    // 6. Perfil con token (200)
    console.log('\n6. Test GET /api/auth/perfil (Con token válido)');
    const resPerfil = await fetch(`${baseUrl}/api/auth/perfil`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const dataPerfil = await resPerfil.json();
    console.log('Status:', resPerfil.status, 'Response:', dataPerfil);
    if (resPerfil.status !== 200 || !dataPerfil.success || dataPerfil.data.email !== testEmail.toLowerCase()) {
      throw new Error('Fallo en obtención de perfil');
    }

    // 7. Crear pedido sin token (401)
    console.log('\n7. Test POST /api/pedidos (Sin token)');
    const resPedNoToken = await fetch(`${baseUrl}/api/pedidos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: [{ productoId: 'aparador-uspallata', cantidad: 1, precio: 380000 }],
        total: 380000
      })
    });
    const dataPedNoToken = await resPedNoToken.json();
    console.log('Status:', resPedNoToken.status, 'Response:', dataPedNoToken);
    if (resPedNoToken.status !== 401 || dataPedNoToken.success !== false) {
      throw new Error('Fallo en protección de POST /api/pedidos');
    }

    // 8. Crear pedido con carrito vacío (400)
    console.log('\n8. Test POST /api/pedidos (Carrito vacío)');
    const resPedVacio = await fetch(`${baseUrl}/api/pedidos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ items: [], total: 0 })
    });
    const dataPedVacio = await resPedVacio.json();
    console.log('Status:', resPedVacio.status, 'Response:', dataPedVacio);
    if (resPedVacio.status !== 400 || dataPedVacio.success !== false) {
      throw new Error('Fallo en validación de carrito vacío');
    }

    // 9. Crear pedido exitoso (201)
    console.log('\n9. Test POST /api/pedidos (Creación exitosa)');
    const resPed = await fetch(`${baseUrl}/api/pedidos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        items: [
          { productoId: 'aparador-uspallata', nombre: 'Aparador Uspallata', cantidad: 2, precio: 380000 }
        ],
        total: 760000
      })
    });
    const dataPed = await resPed.json();
    console.log('Status:', resPed.status, 'Response:', dataPed);
    if (resPed.status !== 201 || !dataPed.success || !dataPed.data._id) {
      throw new Error('Fallo al crear pedido');
    }
    const pedidoId = dataPed.data._id;

    // 10. Obtener mis pedidos (200)
    console.log('\n10. Test GET /api/pedidos/mis-pedidos (Listado)');
    const resMisPed = await fetch(`${baseUrl}/api/pedidos/mis-pedidos`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const dataMisPed = await resMisPed.json();
    console.log('Status:', resMisPed.status, 'Cantidad de pedidos:', dataMisPed.data.length);
    if (resMisPed.status !== 200 || !dataMisPed.success || dataMisPed.data.length === 0) {
      throw new Error('Fallo en listado de pedidos');
    }

    console.log('\n✓ TODAS LAS PRUEBAS PASARON EXITOSAMENTE!');

    // Limpieza de datos de prueba
    console.log('\nLimpiando datos de prueba creados...');
    await Pedido.deleteMany({ _id: pedidoId });
    await Usuario.deleteMany({ email: testEmail.toLowerCase() });
    console.log('✓ Datos de prueba limpiados correctamente.');

  } finally {
    server.close();
    await disconnectFromMongoDB();
  }
}

runTests().catch((err) => {
  console.error('Error durante la ejecución del test:', err);
  process.exit(1);
});
