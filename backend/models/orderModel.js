import mongoose from 'mongoose';

export const ESTADOS_PEDIDO = [
  'pendiente',
  'confirmado',
  'en_preparacion',
  'enviado',
  'entregado',
  'cancelado'
];

const itemPedidoSchema = new mongoose.Schema(
  {
    productoId: {
      type: String,
      required: [true, 'El identificador del producto es obligatorio']
    },
    nombre: {
      type: String,
      required: [true, 'El nombre del producto es obligatorio']
    },
    cantidad: {
      type: Number,
      required: [true, 'La cantidad es obligatoria'],
      min: [1, 'La cantidad mínima es 1']
    },
    precio: {
      type: Number,
      required: [true, 'El precio es obligatorio'],
      min: [0, 'El precio no puede ser negativo']
    }
  },
  { _id: false }
);

const pedidoSchema = new mongoose.Schema(
  {
    usuario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      required: [true, 'El usuario es obligatorio']
    },
    items: {
      type: [itemPedidoSchema],
      validate: {
        validator: function (v) {
          return Array.isArray(v) && v.length > 0;
        },
        message: 'El pedido debe contener al menos un producto'
      },
      required: [true, 'Los items son obligatorios']
    },
    total: {
      type: Number,
      required: [true, 'El total es obligatorio'],
      min: [0, 'El total no puede ser negativo']
    },
    estado: {
      type: String,
      enum: {
        values: ESTADOS_PEDIDO,
        message: `El estado "{VALUE}" no es válido`
      },
      default: 'pendiente',
      trim: true
    }
  },
  {
    timestamps: true
  }
);

export const OrderModel = mongoose.model('Pedido', pedidoSchema);
export default OrderModel;