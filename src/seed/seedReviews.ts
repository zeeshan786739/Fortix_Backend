import dotenv from "dotenv";
dotenv.config();

import { connectDB } from "../config/db";
import { Review } from "../models/Review";

const testimonials = [
  { customerName: "Emily R.", customerTitle: "Chicago, IL", rating: 5, comment: "ok these earbuds actually stay in my ears?? that's rare for me lol. bass is decent, calls are clear. ordered on a whim and now i'm back for a power bank" },
  { customerName: "Marcus T.", customerTitle: "Verified purchase", rating: 5, comment: "returned a calphalon set that cost 3x more. eggs slide right off these. only complaint is the smallest pot feels tiny but we basically never use it anyway" },
  { customerName: "Priya S.", customerTitle: "San Diego, CA", rating: 4, comment: "checkout was painless — hate when sites make you create an account for no reason. showed up in a plain brown box, no weird plastic filler. works for me" },
  { customerName: "Sarah K.", customerTitle: "Verified purchase", rating: 5, comment: "was skeptical bc the price seemed too good but yeah it's legit. feels sturdy not flimsy. got here before the tracking email did somehow" },
  { customerName: "Daniel M.", customerTitle: "Denver, CO", rating: 5, comment: "bought one then two more for my brothers for christmas. mom already asked where we got them. take that as you will" },
  { customerName: "Lina J.", customerTitle: "Verified purchase", rating: 4, comment: "product's good, does what i needed. knocked off a star bc it came in a kinda cheap-looking box — felt weird to give as a gift without rewrapping it myself" },
  { customerName: "James W.", customerTitle: "Atlanta, GA", rating: 5, comment: "yoga mat doesn't smell like chemicals which is apparently a thing with cheap mats?? bands are fine. had a sizing question and someone emailed back same day" },
  { customerName: "Aisha N.", customerTitle: "Verified purchase", rating: 5, comment: "got the desk lamp + usb hub for my wfh setup. lamp brightness is adjustable without being annoying about it. hub runs warm but not hot. ordered sunday night, showed up tuesday" },
];

async function seed() {
  const force = process.argv.includes("--force");
  await connectDB();
  console.log("Seeding reviews…\n");

  for (let i = 0; i < testimonials.length; i++) {
    const t = testimonials[i];
    const existing = await Review.findOne({ customerName: t.customerName, comment: t.comment });
    if (existing && !force) {
      console.log(`  ↷ Skip (exists): ${t.customerName}`);
      continue;
    }
    if (existing && force) {
      await Review.deleteOne({ _id: existing._id });
    }
    await Review.create({
      ...t,
      status: "active",
      isFeatured: i < 4,
      sortOrder: i,
    });
    console.log(`  ✓ ${t.customerName}`);
  }

  console.log("\nReviews seed complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
