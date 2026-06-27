import { Request, Response } from "express";
import Interest from "../models/Interest";

export const createInterest = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { interests } = req.body;

    const existingInterest = await Interest.findOne({
      user: (req as any).user._id,
    });

    if (existingInterest) {
      res.status(400).json({
        message: "Interests already exist",
      });
      return;
    }

    const interest = await Interest.create({
      user: (req as any).user._id,
      interests,
    });

    res.status(201).json(interest);
  } catch (error) {
    res.status(500).json({
      message: "Failed to create interests",
    });
  }
};
export const getInterest = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const interest = await Interest.findOne({
      user: (req as any).user._id,
    });

    res.status(200).json(interest);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch interests",
    });
  }
};
export const updateInterest = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const interest = await Interest.findOne({
      user: (req as any).user._id,
    });

    if (!interest) {
      res.status(404).json({
        message: "Interest record not found",
      });
      return;
    }

    interest.interests = req.body.interests;

    const updatedInterest =
      await interest.save();

    res.status(200).json(updatedInterest);
  } catch (error) {
    res.status(500).json({
      message: "Failed to update interests",
    });
  }
};