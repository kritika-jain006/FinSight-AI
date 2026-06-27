import mongoose, { Document, Schema } from "mongoose";

export interface ISavings extends Document {
  user: mongoose.Types.ObjectId;
  currentBalance: number;
}

const savingsSchema = new Schema<ISavings>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    currentBalance: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<ISavings>(
  "Savings",
  savingsSchema
);