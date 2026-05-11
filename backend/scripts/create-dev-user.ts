import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config({ path: '.env' });

const [email, password, username, ...courseParts] = process.argv.slice(2);
const course = courseParts.join(' ');

if (!email || !password || !username || !course) {
  console.error('Usage: npm run dev:create-user -- <email> <password> <username> <course>');
  process.exit(1);
}

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in backend/.env.');
  process.exit(1);
}

const admin = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function findUserByEmail(targetEmail: string) {
  let page = 1;
  const perPage = 100;

  while (page <= 20) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
    if (error) throw error;

    const user = data.users.find((candidate) => candidate.email?.toLowerCase() === targetEmail.toLowerCase());
    if (user) return user;
    if (data.users.length < perPage) return null;
    page += 1;
  }

  return null;
}

async function main() {
  let userId: string;
  const created = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { username, course },
  });

  if (created.error) {
    const existingUser = await findUserByEmail(email);
    if (!existingUser) throw created.error;

    const updated = await admin.auth.admin.updateUserById(existingUser.id, {
      password,
      email_confirm: true,
      user_metadata: { ...(existingUser.user_metadata ?? {}), username, course },
    });
    if (updated.error) throw updated.error;

    userId = existingUser.id;
    console.log('Updated existing auth user.');
  } else {
    userId = created.data.user.id;
    console.log('Created confirmed auth user.');
  }

  const { error: profileError } = await admin.from('profiles').upsert({
    id: userId,
    username,
    display_name: username,
    course,
    interests: ['campus', 'study buddies'],
  });

  if (profileError) throw profileError;
  console.log('Profile is ready.');
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
