
import mongoose from "mongoose";

let connectionPromise = null;

const connectDB = async () => {
  try {
    // Reuse an existing connection
    if (mongoose.connection.readyState === 1) {
      return;
    }

    // Reuse an ongoing connection attempt
    if (!connectionPromise) {
      // eslint-disable-next-line no-undef
      connectionPromise = mongoose.connect(process.env.MONGO_URI).catch((error) => {
        connectionPromise = null;
        throw error;
      });
    }

    await connectionPromise;

    console.log("MongoDB Connected");
  } catch (error) {
    console.error("MongoDB Connection Error:", error.message);
    throw error;
  }
};

export default connectDB;
