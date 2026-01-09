import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectToDatabase } from "./connectDB/dbConnect.js";
import userRoutes from "./Routes/userRoutes.js";
import vehicleRoutes from "./Routes/vehicleRoutes.js";
import customerRoutes from "./Routes/customerRoutes.js";

dotenv.config();
const app = express();
connectToDatabase();

const PORT = process.env.PORT || 8000;

app.use(express.json());
app.use(cors());

app.use("/api/user", userRoutes);
app.use("/api/vehicle", vehicleRoutes);
app.use("/api/customer", customerRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
