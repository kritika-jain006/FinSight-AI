import { Request, Response } from "express";
import Income from "../models/Income";

export const addIncome = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { source, amount, date } = req.body;

    const income = await Income.create({
      user: (req as any).user._id,
      source,
      amount,
      date,
    });

    res.status(201).json(income);
  } catch (error) {
    res.status(500).json({ message: "Failed to add income" });
  }
};
export const getIncome = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const income = await Income.find({
      user: (req as any).user._id,
    });

    res.json(income);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch income" });
  }
};
export const updateIncome = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const income = await Income.findOneAndUpdate(
      {
        _id: req.params.id,
        user: (req as any).user._id,
      },
      req.body,
      { new: true }
    );

    if (!income) {
      res.status(404).json({ message: "Income not found" });
      return;
    }

    res.json(income);
  } catch (error) {
    res.status(500).json({ message: "Failed to update income" });
  }
};
export const deleteIncome = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const income = await Income.findOneAndDelete({
      _id: req.params.id,
      user: (req as any).user._id,
    });

    if (!income) {
      res.status(404).json({
        message: "Income not found",
      });
      return;
    }

    res.json({
      message: "Income deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete income",
    });
  }
};