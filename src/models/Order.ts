import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const ItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product" },
    name: String,
    slug: String,
    image: String,
    price: Number,
    quantity: Number,
    size: String,
    color: String,
  },
  { _id: false }
);

const OrderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    customer: {
      name: { type: String, required: true },
      phone: { type: String, required: true, index: true },
      email: String,
      address: { type: String, required: true },
      city: String,
      note: String,
    },
    items: { type: [ItemSchema], default: [] },
    subtotal: Number,
    deliveryZone: { type: String, enum: ["inside", "outside"], default: "inside" },
    deliveryCharge: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    couponCode: String,
    total: Number,
    paymentMethod: { type: String, enum: ["cod", "bkash", "nagad"], default: "cod" },
    paymentStatus: { type: String, enum: ["unpaid", "paid"], default: "unpaid" },
    paymentNumber: String,
    transactionId: String,
    status: {
      type: String,
      enum: ["pending", "confirmed", "processing", "on_hold", "shipped", "delivered", "cancelled", "returned"],
      default: "pending",
      index: true,
    },
    statusHistory: [{ status: String, note: String, at: { type: Date, default: Date.now }, _id: false }],
    courier: { name: String, trackingId: String, consignmentId: String, status: String },
    adminNote: String,
    stockRestored: { type: Boolean, default: false },
  },
  { timestamps: true }
);

OrderSchema.index({ createdAt: -1 });
OrderSchema.index({ status: 1, createdAt: -1 });

export const Order: Model<InferSchemaType<typeof OrderSchema>> = models.Order || model("Order", OrderSchema);
