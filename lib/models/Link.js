import mongoose from "mongoose";


const LinkSchema = new mongoose.Schema(
{
originalUrl: {
type: String,
required: true,
trim: true,
},

shortCode: {
type: String,
required: true,
unique: true,
index: true,
},

clicks: {
type: Number,
default: 0,
},

lastClickedAt: {
type: Date,
default: null,
},
},
{
timestamps: true,
}
);

const Link =
mongoose.models.Link ||
mongoose.model("Link", LinkSchema);

export default Link;