import { Request, Response } from "express";
import Income from "../models/Income";
import Expense from "../models/Expense";

export const getDashboard = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = (req as any).user._id;

    const incomes = await Income.find({ user: userId });
    const expenses = await Expense.find({ user: userId });

    const totalIncome = incomes.reduce(
      (sum, income) => sum + income.amount,
      0
    );

    const totalExpense = expenses.reduce(
      (sum, expense) => sum + expense.amount,
      0
    );

    const savings = totalIncome - totalExpense;

    res.status(200).json({
      totalIncome,
      totalExpense,
      savings,
    });
  } catch (error) {
    res.status(500).json({
      message: "Dashboard fetch failed",
    });
  }
};