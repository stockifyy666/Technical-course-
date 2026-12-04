// Creates (or updates) the default admin account from .env.local
// Usage: npm run seed
import { createClient } from "@supabase/supabase-js";

const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key,
  ADMIN_EMAIL: email, ADMIN_PASSWORD: password, ADMIN_NAME: name = "Instructor" } = process.env;

if (!url || !key || !email || !password) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ADMIN_EMAIL or ADMIN_PASSWORD in .env.local");
  process.exit(1);
}

const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

let userId;
const { data: created, error } = await db.auth.admin.createUser({
  email, password, email_confirm: true, user_metadata: { full_name: name },
});
if (created?.user) {
  userId = created.user.id;
  console.log("Created admin user:", email);
} else {
  // Already exists: find it and reset the password
  const { data: list } = await db.auth.admin.listUsers({ perPage: 1000 });
  const existing = list?.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
  if (!existing) { console.error("Could not create admin:", error?.message); process.exit(1); }
  userId = existing.id;
  await db.auth.admin.updateUserById(userId, { password, email_confirm: true });
  console.log("Admin user already existed, password updated:", email);
}

const { error: pErr } = await db.from("profiles")
  .upsert({ id: userId, email: email.toLowerCase(), full_name: name, role: "admin" });
if (pErr) { console.error("Profile error (did you run supabase/schema.sql?):", pErr.message); process.exit(1); }
console.log("✓ Admin ready. Log in at http://localhost:3000/login");
