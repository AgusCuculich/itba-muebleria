import mongoose from 'mongoose';

const usuarioSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'El email es obligatorio'],
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: [true, 'La contraseña es obligatoria']
    },
    rol: {
      type: String,
      enum: {
        values: ['cliente', 'administrador'],
        message: `El rol "{VALUE}" no es válido`
      },
      default: 'cliente',
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Ocultar la contraseña en las conversiones a JSON
usuarioSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    return ret;
  }
});

export const UserModel = mongoose.model('Usuario', usuarioSchema);
export default UserModel;