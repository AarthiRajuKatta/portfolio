import mongoose from 'mongoose';

let connecting;

export async function connectDb() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error('MONGODB_URI is missing in server/.env');
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!connecting) {
    connecting = mongoose.connect(uri).then((conn) => {
      console.log('MongoDB connected');
      return conn.connection;
    });
  }

  return connecting;
}

export function isDbReady() {
  return mongoose.connection.readyState === 1;
}
