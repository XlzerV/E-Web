import "dotenv/config";
import pkg from "pg";
import { scryptSync, randomBytes } from "crypto";

const { Pool } = pkg;

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const adminEmail = (process.env.ADMIN_EMAIL || "admin@sb.dz").toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD || "SB@admin2026";

const PRODUCTS = [
  {
    name: "SB Classic Tee — Noir",
    description:
      "T-shirt en coton premium, coupe régulière. Noir intemporel pour toutes les occasions.",
    category: "black",
    price: 1600,
    image: "/images/tshirt-black.jpg",
    sizes: ["S", "M", "L", "XL", "XXL"],
  },
  {
    name: "SB Classic Tee — Blanc",
    description:
      "T-shirt en coton premium, coupe régulière. Blanc pur, essentiel de toute garde-robe.",
    category: "white",
    price: 1600,
    image: "/images/tshirt-white.jpg",
    sizes: ["S", "M", "L", "XL", "XXL"],
  },
  {
    name: "SB Classic Tee — Gris",
    description:
      "T-shirt en coton premium, coupe régulière. Gris élégant et polyvalent.",
    category: "grey",
    price: 1600,
    image: "/images/tshirt-grey.jpg",
    sizes: ["S", "M", "L", "XL", "XXL"],
  },
];

async function main() {
  // Admin
  const { rows: existingAdmin } = await pool.query(
    "SELECT id FROM admins WHERE email = $1",
    [adminEmail]
  );
  if (existingAdmin.length === 0) {
    await pool.query(
      "INSERT INTO admins (email, password_hash) VALUES ($1, $2)",
      [adminEmail, hashPassword(adminPassword)]
    );
    console.log(`✅ Admin created: ${adminEmail}`);
  } else {
    // Keep password in sync with env for convenience
    await pool.query("UPDATE admins SET password_hash = $2 WHERE email = $1", [
      adminEmail,
      hashPassword(adminPassword),
    ]);
    console.log(`ℹ️  Admin already exists, password synced: ${adminEmail}`);
  }

  // Products (only seed if table is empty)
  const { rows: count } = await pool.query("SELECT COUNT(*)::int AS c FROM products");
  if (count[0].c === 0) {
    for (const p of PRODUCTS) {
      await pool.query(
        `INSERT INTO products (name, description, category, price, image, sizes, active)
         VALUES ($1, $2, $3, $4, $5, $6, true)`,
        [p.name, p.description, p.category, p.price, p.image, JSON.stringify(p.sizes)]
      );
    }
    console.log(`✅ Seeded ${PRODUCTS.length} products`);
  } else {
    console.log(`ℹ️  Products already present (${count[0].c}), skipping seed`);
  }

  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
