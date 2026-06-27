import { Request, Response } from "express";
import Expense from "../models/Expense";

export const addExpense = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { title, category, amount, date } = req.body;

    const expense = await Expense.create({
      user: (req as any).user._id,
      title,
      category,
      amount,
      date,
    });

    res.status(201).json(expense);
  } catch (error) {
    res.status(500).json({
      message: "Failed to add expense",
    });
  }
};
export const getExpenses = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const expenses = await Expense.find({
      user: (req as any).user._id,
    });

    res.json(expenses);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch expenses",
    });
  }
};
export const updateExpense = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const expense = await Expense.findOneAndUpdate(
      {
        _id: req.params.id,
        user: (req as any).user._id,
      },
      req.body,
      {
        new: true,
      }
    );

    if (!expense) {
      res.status(404).json({
        message: "Expense not found",
      });
      return;
    }

    res.json(expense);
  } catch (error) {
    res.status(500).json({
      message: "Failed to update expense",
    });
  }
};
export const deleteExpense = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      user: (req as any).user._id,
    });

    if (!expense) {
      res.status(404).json({
        message: "Expense not found",
      });
      return;
    }

    res.json({
      message: "Expense deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete expense",
    });
  }
};