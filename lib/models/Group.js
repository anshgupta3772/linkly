import mongoose from "mongoose";

const GroupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 40,
    },

    userId: {
      type: String,
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

GroupSchema.index(
  { userId: 1, name: 1 },
  { unique: true }
);

const Group =
  mongoose.models.Group ||
  mongoose.model("Group", GroupSchema);

export default Group;