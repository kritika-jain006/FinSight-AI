import { Request, Response } from "express";
import Income from "../models/Income";
import Expense from "../models/Expense";
import Savings from "../models/Savings";
import PurchaseGoal from "../models/PurchaseGoal";

export const getPredictions = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = (req as any).user._id;

    const incomes = await Income.find({
      user: userId,
    });

    const expenses = await Expense.find({
      user: userId,
    });

    const savings = await Savings.findOne({
      user: userId,
    });

    const goals = await PurchaseGoal.find({
      user: userId,
      status: "Pending",
    });

    const totalIncome = incomes.reduce(
      (sum, income) => sum + income.amount,
      0
    );

    const totalExpense = expenses.reduce(
      (sum, expense) => sum + expense.amount,
      0
    );

    const monthlySavingCapacity =
      totalIncome - totalExpense;

    const currentSavings =
      savings?.currentBalance || 0;

    const predictions = goals.map((goal) => {
      const remainingAmount =
        goal.estimatedPrice - currentSavings;

      const monthsRequired =
        remainingAmount <= 0
          ? 0
          : Math.ceil(
              remainingAmount /
                monthlySavingCapacity
            );

      return {
        itemName: goal.itemName,
        estimatedPrice:
          goal.estimatedPrice,
        currentSavings,
        monthlySavingCapacity,
        monthsRequired,
        affordableNow:
          currentSavings >=
          goal.estimatedPrice,
      };
    });

    res.status(200).json(predictions);
  } catch (error) {
    res.status(500).json({
      message: "Prediction failed",
    });
  }
};