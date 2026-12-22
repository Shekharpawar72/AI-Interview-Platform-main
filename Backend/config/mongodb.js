// import mongoose from "mongoose";

// const connectDB = async () =>{

//     mongoose.connection.on('connected' , () => console.log("Database Connected"));

//     await mongoose.connect(`${process.env.MONGODB_URI}/AI-Interview`)
// }

// export default connectDB;

import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    throw error;
  }
};

export default connectDB;