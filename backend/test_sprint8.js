import 'dotenv/config';
import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.join(import.meta.dirname, '.env') });

import bcrypt from 'bcrypt';
import express from 'express';
import cors from 'cors';
import productRoutes from './routes/productRoutes.js';
import authRoutes from './routes/authRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { connectToMongoDB, disconnectFromMongoDB } from './config/db.js';
import Usuario from './models/userModel.js';
import Pedido from './models/orderModel.js';
import { ProductModel } from './models/productModel.js';

const app = express();
app.set('trust proxy', 1);
app.use(cors());
app.use(express.json());
app.use('/api', apiLimiter);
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
  console.log('--- Iniciando Pruebas Automatizadas Sprint 8 (Auth + Roles + Rate Limit) ---');
  await connectToMongoDB();

  const timestamp = Date.now();
  const testEmail = `test_${timestamp}@example.com`;
  const adminEmail = `admin_test_${timestamp}@example.com`;
  const testPassword = 'PasswordSeguro123!';
  const testNombre = 'Usuario de Prueba Sprint 8';
  const testProdNombre = `Mesa Prueba ${timestamp}`;

  let pedidoId = null;
  let testProductSlug = null;
  let server;
  const port = 3009;

  await new Promise((resolve) => {
    server = app.listen(port, resolve);
  });

  const baseUrl = `http://localhost:${port}`;

  try {
    // 1. Registro exitoso (intentando inyectar rol administrador para verificar que siempre asigna cliente)
    console.log('\n1. Test POST /api/auth/registro (Exitoso + rol forzado a cliente)');
    const resReg = await fetch(`${baseUrl}/api/auth/registro`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: testNombre,
        email: testEmail,
        password: testPassword,
        rol: 'administrador'
      })
    });
    const dataReg = await resReg.json();
    console.log('Status:', resReg.status, 'Response:', dataReg);
    if (
      resReg.status !== 201 ||
      !dataReg.success ||
      !dataReg.data.id ||
      dataReg.data.password ||
      dataReg.data.rol !== 'cliente'
    ) {
      throw new Error('Fallo en registro exitoso o en asignación forzada de rol cliente');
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

    // 3. Login exitoso (cliente)
    console.log('\n3. Test POST /api/auth/login (Credenciales correctas - cliente)');
    const resLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: testPassword })
    });
    const dataLogin = await resLogin.json();
    console.log('Status:', resLogin.status, 'Token recibido:', Boolean(dataLogin.token), 'Data:', dataLogin.data);
    if (resLogin.status !== 200 || !dataLogin.success || !dataLogin.token || dataLogin.data.rol !== 'cliente') {
      throw new Error('Fallo en login de cliente');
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
    if (
      resPerfil.status !== 200 ||
      !dataPerfil.success ||
      dataPerfil.data.email !== testEmail.toLowerCase() ||
      dataPerfil.data.rol !== 'cliente'
    ) {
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
    pedidoId = dataPed.data._id;

    // 10. Obtener mis pedidos (200)
    console.log('\n10. Test GET /api/pedidos/mis-pedidos (Listado cliente)');
    const resMisPed = await fetch(`${baseUrl}/api/pedidos/mis-pedidos`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const dataMisPed = await resMisPed.json();
    console.log('Status:', resMisPed.status, 'Cantidad de pedidos:', dataMisPed.data.length);
    if (resMisPed.status !== 200 || !dataMisPed.success || dataMisPed.data.length === 0) {
      throw new Error('Fallo en listado de pedidos del cliente');
    }

    // 11. Cliente intenta crear producto (403 Forbidden)
    console.log('\n11. Test POST /api/productos como cliente (403 Forbidden)');
    const resProdForbidden = await fetch(`${baseUrl}/api/productos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ nombre: testProdNombre, precio: 100000, stock: 2 })
    });
    const dataProdForbidden = await resProdForbidden.json();
    console.log('Status:', resProdForbidden.status, 'Response:', dataProdForbidden);
    if (resProdForbidden.status !== 403 || dataProdForbidden.success !== false) {
      throw new Error('Fallo en bloqueo RBAC (403) al crear producto como cliente');
    }

    // 12. Cliente intenta listar todos los pedidos y cambiar estado (403 Forbidden)
    console.log('\n12. Test GET /api/pedidos y PATCH /:id/estado como cliente (403 Forbidden)');
    const resAllOrdersForbidden = await fetch(`${baseUrl}/api/pedidos`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const resPatchForbidden = await fetch(`${baseUrl}/api/pedidos/${pedidoId}/estado`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ estado: 'confirmado' })
    });
    console.log('Status GET /pedidos:', resAllOrdersForbidden.status, '| Status PATCH estado:', resPatchForbidden.status);
    if (resAllOrdersForbidden.status !== 403 || resPatchForbidden.status !== 403) {
      throw new Error('Fallo en bloqueo RBAC (403) sobre rutas admin de pedidos');
    }

    // 13. Login como administrador temporal
    console.log('\n13. Test Login como administrador');
    const hashedAdminPass = await bcrypt.hash(testPassword, 10);
    await Usuario.create({
      nombre: 'Admin Prueba',
      email: adminEmail,
      password: hashedAdminPass,
      rol: 'administrador'
    });
    const resAdminLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: adminEmail, password: testPassword })
    });
    const dataAdminLogin = await resAdminLogin.json();
    console.log('Status:', resAdminLogin.status, 'Rol:', dataAdminLogin.data?.rol);
    if (resAdminLogin.status !== 200 || !dataAdminLogin.token || dataAdminLogin.data.rol !== 'administrador') {
      throw new Error('Fallo en login de administrador');
    }
    const adminToken = dataAdminLogin.token;

    // 14. Admin crea, actualiza y elimina un producto
    console.log('\n14. Test CRUD /api/productos como administrador (POST -> PUT -> DELETE)');
    const resCreateProd = await fetch(`${baseUrl}/api/productos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({ nombre: testProdNombre, precio: 150000, stock: 5 })
    });
    const dataCreateProd = await resCreateProd.json();
    if (resCreateProd.status !== 201 || !dataCreateProd.producto?.slug) {
      throw new Error('Fallo al crear producto como administrador');
    }
    testProductSlug = dataCreateProd.producto.slug;

    const resUpdateProd = await fetch(`${baseUrl}/api/productos/${testProductSlug}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({ precio: 175000, stock: 3 })
    });
    const dataUpdateProd = await resUpdateProd.json();
    if (resUpdateProd.status !== 200 || dataUpdateProd.data?.precio !== 175000) {
      throw new Error('Fallo al actualizar producto como administrador');
    }

    const resDeleteProd = await fetch(`${baseUrl}/api/productos/${testProductSlug}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    console.log('POST:', resCreateProd.status, '| PUT:', resUpdateProd.status, '| DELETE:', resDeleteProd.status);
    if (resDeleteProd.status !== 200) {
      throw new Error('Fallo al eliminar producto como administrador');
    }
    testProductSlug = null;

    // 15. Admin lista todos los pedidos y actualiza estado (válido 200 e inválido 400)
    console.log('\n15. Test GET /api/pedidos y PATCH /:id/estado como administrador');
    const resAllOrders = await fetch(`${baseUrl}/api/pedidos`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const dataAllOrders = await resAllOrders.json();

    const resPatchBad = await fetch(`${baseUrl}/api/pedidos/${pedidoId}/estado`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({ estado: 'estado_inexistente' })
    });

    const resPatchOk = await fetch(`${baseUrl}/api/pedidos/${pedidoId}/estado`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({ estado: 'confirmado' })
    });
    const dataPatchOk = await resPatchOk.json();
    console.log(
      'GET todos:', resAllOrders.status,
      '| PATCH inválido:', resPatchBad.status,
      '| PATCH válido:', resPatchOk.status,
      'Estado:', dataPatchOk.data?.estado
    );
    if (
      resAllOrders.status !== 200 ||
      !Array.isArray(dataAllOrders.data) ||
      resPatchBad.status !== 400 ||
      resPatchOk.status !== 200 ||
      dataPatchOk.data?.estado !== 'confirmado'
    ) {
      throw new Error('Fallo en gestión de pedidos como administrador');
    }

    // 16. Rate Limiting: headers estándar en /api y bloqueo 429 en /api/auth/login
    console.log('\n16. Test Rate Limiting (headers estándar + 429 Too Many Requests en auth)');
    const resPub = await fetch(`${baseUrl}/api/productos`);
    const rateHeader = resPub.headers.get('ratelimit-limit') || resPub.headers.get('ratelimit');
    console.log('Header RateLimit en /api/productos:', rateHeader);
    if (!rateHeader) {
      throw new Error('No se detectaron headers de RateLimit en /api/productos');
    }

    let bloqueo429 = false;
    for (let i = 0; i < 20; i++) {
      const resLim = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      if (resLim.status === 429) {
        const dataLim = await resLim.json();
        console.log(`Bloqueado por authLimiter - Status: ${resLim.status} Response:`, dataLim);
        if (dataLim.success === false) {
          bloqueo429 = true;
        }
        break;
      }
    }
    if (!bloqueo429) {
      throw new Error('Fallo en authLimiter: no devolvió 429 al superar el límite de intentos');
    }

    console.log('\n✓ TODAS LAS PRUEBAS (16/16) PASARON EXITOSAMENTE!');
  } finally {
    console.log('\nLimpiando datos de prueba creados...');
    if (pedidoId) await Pedido.deleteMany({ _id: pedidoId });
    if (testProductSlug) await ProductModel.deleteMany({ slug: testProductSlug });
    await Usuario.deleteMany({ email: { $in: [testEmail.toLowerCase(), adminEmail.toLowerCase()] } });
    console.log('✓ Datos de prueba limpiados correctamente.');
    server.close();
    await disconnectFromMongoDB();
  }
}

runTests().catch((err) => {
  console.error('Error durante la ejecución del test:', err);
  process.exit(1);
});