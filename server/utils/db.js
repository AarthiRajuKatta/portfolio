import dns from 'dns';
import mongoose from 'mongoose';

// Windows/local DNS often refuses MongoDB Atlas SRV lookups from Node.
dns.setServers(['8.8.8.8', '1.1.1.1']);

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
    connecting = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 15000,
      })
      .then((conn) => {
        console.log('MongoDB connected');
        return conn.connection;
      });
  }

  return connecting;
}

export function isDbReady() {
  return mongoose.connection.readyState === 1;
}
