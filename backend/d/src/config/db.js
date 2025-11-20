// src/config/db.js
import mongoose from "mongoose";

export async function connectDB(uri) {
  // recommended options for Mongoose 8+
  await mongoose.connect(uri, {
    // you can add options if you need, but Mongoose 8 is sane by default
  });
  return mongoose.connection;
}

// default export for `import connectDB from './src/config/db.js'`
export default connectDB;
