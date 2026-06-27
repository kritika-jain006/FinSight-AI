import mongoose, { Document, Schema } from "mongoose";

export interface IInterest extends Document {
  user: mongoose.Types.ObjectId;
  interests: string[];
}

const interestSchema = new Schema<IInterest>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    interests: [
      {
        type: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IInterest>(
  "Interest",
  interestSchema
);