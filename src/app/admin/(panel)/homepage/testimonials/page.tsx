import { requirePageAdmin } from "@/lib/auth";
import { Testimonial } from "@/models/Testimonial";
import { plain } from "@/lib/db";
import { TestimonialsClient } from "./Client";

export default async function TestimonialsPage() {
  await requirePageAdmin("homepage");
  return <TestimonialsClient items={plain(await Testimonial.find().sort({ order: 1, createdAt: -1 }).lean())} />;
}
