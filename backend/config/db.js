import mongoose from 'mongoose';

export async function connectToMongoDB() {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;

  if (!uri) {
    console.error("Error: Ni MONGODB_URI ni MONGO_URI están configuradas en las variables de entorno.");
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log("Conectado a MongoDB");
  } catch (err) {
    console.error("Error conectando a MongoDB:", err);
    process.exit(1);
  }
}

export async function disconnectFromMongoDB() {
  await mongoose.connection.close();
  console.log("Desconectado de MongoDB");
}
