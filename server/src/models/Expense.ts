import mongoose, { Document, Schema } from "mongoose";

export interface IExpense extends Document {
  user: mongoose.Types.ObjectId;
  title: string;
  category: string;
  amount: number;
  date: Date;
}

const expenseSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      required: true,
    },

    amount: {
      type: Number,
      required: true,
    },

    date: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IExpense>("Expense", expenseSchema);