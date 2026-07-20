import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

// Product categories are limited to white / black / grey per requirements.
export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  category: text("category").notNull(), // "white" | "black" | "grey"
  price: integer("price").notNull().default(1600), // in DZD
  image: text("image").notNull().default(""),
  sizes: jsonb("sizes").$type<string[]>().notNull().default(["S", "M", "L", "XL", "XXL"]),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  reference: text("reference").notNull().unique(),
  productId: integer("product_id").references(() => products.id),
  productName: text("product_name").notNull(),
  size: text("size").notNull(),
  quantity: integer("quantity").notNull().default(1),
  unitPrice: integer("unit_price").notNull(),
  total: integer("total").notNull(),
  fullName: text("full_name").notNull(),
  phone: text("phone").notNull(),
  wilayaCode: integer("wilaya_code").notNull(),
  wilayaName: text("wilaya_name").notNull(),
  municipality: text("municipality").notNull(),
  address: text("address").notNull(),
  notes: text("notes").notNull().default(""),
  status: text("status").notNull().default("pending"), // pending | confirmed | shipped | delivered | cancelled
  deliveryTracking: text("delivery_tracking").notNull().default(""),
  deliveryStatus: text("delivery_status").notNull().default(""), // result of ecom-dz submission
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;
export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;
export type Admin = typeof admins.$inferSelect;
