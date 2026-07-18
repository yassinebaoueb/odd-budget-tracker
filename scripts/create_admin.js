const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

async function main() {
  // 1. Manually load .env.local
  const envPath = path.join(__dirname, '..', '.env.local');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    envContent.split('\n').forEach(line => {
      line = line.replace('\r', '');
      const match = line.match(/^([^#=]+)=(.*)$/);
      if (match) {
        process.env[match[1].trim()] = match[2].trim().replace(/^['"]|['"]$/g, '');
      }
    });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    console.error("❌ Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });

  const email = "admin@odd-budget.com";
  const password = "AdminPassword123!";

  console.log("🚀 Creating toy admin account...");

  // 2. Create the user with email_confirm: true (bypasses email verification)
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: "Toy Admin" }
  });

  if (authError) {
    if (authError.message.includes("already registered")) {
      console.log("ℹ️ User already exists in auth.users.");
    } else {
      console.error("❌ Error creating user:", authError.message);
      process.exit(1);
    }
  }

  // Get the user ID (either newly created or query existing if it failed due to already existing)
  let userId = authData?.user?.id;
  if (!userId) {
    const { data: listData } = await supabase.auth.admin.listUsers();
    const existing = listData?.users.find(u => u.email === email);
    if (existing) {
      userId = existing.id;
    }
  }

  if (!userId) {
    console.error("❌ Could not determine user ID.");
    process.exit(1);
  }

  // 3. Upsert user profile as an admin
  const { error: profileError } = await supabase
    .from('user_profiles')
    .upsert({
      user_id: userId,
      full_name: "Toy Admin",
      role: "admin",
      is_active: true
    }, { onConflict: 'user_id' });

  if (profileError) {
    console.error("❌ Error creating user profile:", profileError.message);
    process.exit(1);
  }

  console.log("✅ Admin account created/updated successfully!");
  console.log("=========================================");
  console.log(`📧 Email:    ${email}`);
  console.log(`🔑 Password: ${password}`);
  console.log("=========================================");
  console.log("You can now log in with these credentials. Email verification is NOT required.");
}

main().catch(console.error);
