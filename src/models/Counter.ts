import { Schema, model, models, type Model } from "mongoose";

const CounterSchema = new Schema({ _id: String, seq: { type: Number, default: 1000 } });

export const Counter: Model<{ _id: string; seq: number }> = models.Counter || model("Counter", CounterSchema);

export async function nextSeq(name: string): Promise<number> {
  const c = await Counter.findOneAndUpdate({ _id: name }, { $inc: { seq: 1 } }, { new: true, upsert: true });
  return c!.seq;
}
