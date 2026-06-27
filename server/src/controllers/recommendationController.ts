import { Request, Response } from "express";
import Interest from "../models/Interest";
import Product from "../models/Product";
import Income from "../models/Income";
import Expense from "../models/Expense";
import Savings from "../models/Savings";

export const getRecommendations = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = (req as any).user._id;

    // User interests
    const userInterest = await Interest.findOne({
      user: userId,
    });

    if (!userInterest) {
      res.status(404).json({
        message: "No interests found",
      });
      return;
    }

    // Financial data
    const incomes = await Income.find({
      user: userId,
    });

    const expenses = await Expense.find({
      user: userId,
    });

    const savings = await Savings.findOne({
      user: userId,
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

    // Matching products
    const products = await Product.find({
      category: {
        $in: userInterest.interests,
      },
    });

    const recommendations = products.map(
      (product) => {
        let monthsRequired = 0;

        if (
          product.price > currentSavings
        ) {
          const remainingAmount =
            product.price -
            currentSavings;

          if (
            monthlySavingCapacity > 0
          ) {
            monthsRequired =
              Math.ceil(
                remainingAmount /
                  monthlySavingCapacity
              );
          } else {
            monthsRequired = -1;
          }
        }

        return {
          name: product.name,
          category:
            product.category,
          price: product.price,
          affordableNow:
            currentSavings >=
            product.price,
          monthsRequired,
        };
      }
    );

    res.status(200).json(
      recommendations
    );
  } catch (error) {
    res.status(500).json({
      message:
        "Failed to generate recommendations",
    });
  }
};