import Pedido, { ESTADOS_PEDIDO } from '../models/orderModel.js';
import { ProductModel } from '../models/productModel.js';
import mongoose from 'mongoose';

export const crearPedido = async (req, res, next) => {
  try {
    const usuarioId = req.usuario.id;
    const { items, total } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'El pedido debe contener al menos un producto'
      });
    }

    if (total === undefined || total === null || typeof total !== 'number' || isNaN(total) || total < 0) {
      return res.status(400).json({
        success: false,
        message: 'El total es obligatorio y debe ser un número mayor o igual a 0'
      });
    }

    // Validar y normalizar items
    const itemsValidados = [];
    for (const item of items) {
      if (!item.productoId || typeof item.productoId !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Cada item debe tener un productoId válido'
        });
      }

      const cantidad = Number(item.cantidad);
      if (isNaN(cantidad) || cantidad < 1) {
        return res.status(400).json({
          success: false,
          message: 'La cantidad debe ser mayor o igual a 1'
        });
      }

      const precio = Number(item.precio);
      if (isNaN(precio) || precio < 0) {
        return res.status(400).json({
          success: false,
          message: 'El precio debe ser un número mayor o igual a 0'
        });
      }

      let nombre = item.nombre;
      if (!nombre || typeof nombre !== 'string' || !nombre.trim()) {
        // Si no viene el nombre, intentar resolverlo desde el catálogo de productos
        const esObjectId = mongoose.Types.ObjectId.isValid(item.productoId);
        const query = esObjectId ? { _id: item.productoId } : { slug: item.productoId };
        const prod = await ProductModel.findOne(query).select('nombre');
        nombre = prod ? prod.nombre : item.productoId;
      }

      itemsValidados.push({
        productoId: item.productoId,
        nombre: nombre.trim(),
        cantidad,
        precio
      });
    }

    const nuevoPedido = new Pedido({
      usuario: usuarioId,
      items: itemsValidados,
      total,
      estado: 'pendiente'
    });

    const pedidoGuardado = await nuevoPedido.save();

    return res.status(201).json({
      success: true,
      message: 'Pedido registrado exitosamente',
      data: pedidoGuardado
    });
  } catch (error) {
    next(error);
  }
};

export const obtenerMisPedidos = async (req, res, next) => {
  try {
    const usuarioId = req.usuario.id;
    const pedidos = await Pedido.find({ usuario: usuarioId }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: pedidos
    });
  } catch (error) {
    next(error);
  }
};

export const obtenerTodosLosPedidos = async (req, res, next) => {
  try {
    const pedidos = await Pedido.find({})
      .populate('usuario', 'nombre email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: pedidos
    });
  } catch (error) {
    next(error);
  }
};

export const actualizarEstadoPedido = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    if (!estado || typeof estado !== 'string' || !ESTADOS_PEDIDO.includes(estado)) {
      return res.status(400).json({
        success: false,
        message: `Estado inválido. Valores permitidos: ${ESTADOS_PEDIDO.join(', ')}`
      });
    }

    const pedidoActualizado = await Pedido.findByIdAndUpdate(
      id,
      { estado },
      { new: true, runValidators: true }
    );

    if (!pedidoActualizado) {
      return res.status(404).json({
        success: false,
        message: 'Pedido no encontrado'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Estado del pedido actualizado exitosamente',
      data: pedidoActualizado
    });
  } catch (error) {
    next(error);
  }
};