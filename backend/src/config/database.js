import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB connected.");
  } catch (error) {
    console.error("MongoDB connection failed. Check MONGODB_URI and database access.");
    process.exit(1);
  }
};

export default connectDB;
