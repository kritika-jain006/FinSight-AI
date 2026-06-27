import mongoose, {Document, Schema} from "mongoose";

export interface IIncome extends mongoose.Document{
    user: mongoose.Types.ObjectId;
    source: string;
  amount: number;
  date: Date; 
}
const incomeSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    source: {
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

export default mongoose.model<IIncome>("Income", incomeSchema);