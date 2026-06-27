import { Request, Response } from "express";
import Savings from "../models/Savings";

export const createSavings = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { currentBalance } = req.body;

    const existingSavings = await Savings.findOne({
      user: (req as any).user._id,
    });

    if (existingSavings) {
      res.status(400).json({
        message: "Savings record already exists",
      });
      return;
    }

    const savings = await Savings.create({
      user: (req as any).user._id,
      currentBalance,
    });

    res.status(201).json(savings);
  } catch (error) {
    res.status(500).json({
      message: "Failed to create savings",
    });
  }
};
export const getSavings = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const savings = await Savings.findOne({
      user: (req as any).user._id,
    });

    res.status(200).json(savings);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch savings",
    });
  }
};
export const updateSavings = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const savings = await Savings.findOne({
      user: (req as any).user._id,
    });

    if (!savings) {
      res.status(404).json({
        message: "Savings record not found",
      });
      return;
    }

    savings.currentBalance =
      req.body.currentBalance;

    const updatedSavings =
      await savings.save();

    res.status(200).json(updatedSavings);
  } catch (error) {
    res.status(500).json({
      message: "Failed to update savings",
    });
  }
};