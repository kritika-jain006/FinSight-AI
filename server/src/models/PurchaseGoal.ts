import mongoose, { Document, Schema } from "mongoose";

export interface IPurchaseGoal extends Document {
  user: mongoose.Types.ObjectId;
  itemName: string;
  estimatedPrice: number;
  priority: string;
  status: string;
}

const purchaseGoalSchema = new Schema<IPurchaseGoal>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    itemName: {
      type: String,
      required: true,
    },
    estimatedPrice: {
      type: Number,
      required: true,
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },
    status: {
      type: String,
      enum: ["Pending", "Achieved"],
      default: "Pending",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IPurchaseGoal>(
  "PurchaseGoal",
  purchaseGoalSchema
);