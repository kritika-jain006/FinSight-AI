import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db";
import authRoutes from "./routes/authRoutes";
import incomeRoutes from "./routes/incomeRoutes";
import expenseRoutes from "./routes/expenseRoutes";
import dashboardRoutes from "./routes/dashboardRoutes";
import savingsRoutes from "./routes/savingsRoutes";
import goalRoutes from "./routes/goalRoutes";
import predictionRoutes from "./routes/predictionRoutes";
import interestRoutes from "./routes/interestRoutes";
import productRoutes from "./routes/productRoutes";
import recommendationRoutes from "./routes/recommendationRputes";

dotenv.config();
connectDB();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.send("FinSight API Running");
});
app.use("/api/income", incomeRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/savings", savingsRoutes);
app.use("/api/goals", goalRoutes);
app.use("/api/interests", interestRoutes);
app.use("/api/products", productRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use(
  "/api/predictions",
  predictionRoutes
);
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
