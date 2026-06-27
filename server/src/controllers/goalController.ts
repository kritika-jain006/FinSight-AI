import { Request, Response } from "express";
import PurchaseGoal from "../models/PurchaseGoal";

export const createGoal = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { itemName, estimatedPrice, priority } = req.body;

    const goal = await PurchaseGoal.create({
      user: (req as any).user._id,
      itemName,
      estimatedPrice,
      priority,
    });

    res.status(201).json(goal);
  } catch (error) {
    res.status(500).json({
      message: "Failed to create goal",
    });
  }
};
export const getGoals = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const goals = await PurchaseGoal.find({
      user: (req as any).user._id,
    });

    res.status(200).json(goals);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch goals",
    });
  }
};
export const updateGoal = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const goal = await PurchaseGoal.findById(
      req.params.id
    );

    if (!goal) {
      res.status(404).json({
        message: "Goal not found",
      });
      return;
    }

    if (
      goal.user.toString() !==
      (req as any).user._id.toString()
    ) {
      res.status(401).json({
        message: "Not authorized",
      });
      return;
    }

    goal.itemName =
      req.body.itemName || goal.itemName;

    goal.estimatedPrice =
      req.body.estimatedPrice ||
      goal.estimatedPrice;

    goal.priority =
      req.body.priority || goal.priority;

    goal.status =
      req.body.status || goal.status;

    const updatedGoal = await goal.save();

    res.status(200).json(updatedGoal);
  } catch (error) {
    res.status(500).json({
      message: "Failed to update goal",
    });
  }
};
export const deleteGoal = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const goal = await PurchaseGoal.findById(
      req.params.id
    );

    if (!goal) {
      res.status(404).json({
        message: "Goal not found",
      });
      return;
    }

    if (
      goal.user.toString() !==
      (req as any).user._id.toString()
    ) {
      res.status(401).json({
        message: "Not authorized",
      });
      return;
    }

    await goal.deleteOne();

    res.status(200).json({
      message: "Goal deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete goal",
    });
  }
};