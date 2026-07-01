import mongoose from "mongoose";

export async function connectDB(): Promise<void> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not defined in environment variables");
  }
  if (uri.includes("<db_password>")) {
    throw new Error(
      "Replace <db_password> in MONGODB_URI with your actual MongoDB Atlas password",
    );
  }
  await mongoose.connect(uri);
  console.log("MongoDB connected");
}
