import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

const supabase = createClient(supabaseUrl, supabaseKey)

async function run() {
  const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
    email: 'analyste@test.com',
    password: 'OddTracker_2026!'
  })

  const { data: profile } = await supabase.from('user_profiles').select('*').eq('user_id', authData.user.id).single()

  const { data: codes } = await supabase.from('budget_codes').select('*').limit(1)
  
  const payload = {
    budget_code_id: codes[0].id,
    sdg_id: 1, // Deliberately violating UNIQUE constraint since this was already inserted
    sign: 1,
    weight: 1,
    status: 'draft',
    justification: 'test script 2',
    created_by: profile.id,
  }

  try {
    const { data, error } = await supabase.from('budget_code_sdg_mapping').insert(payload)
    if (error) {
      console.error("Insert error object:", JSON.stringify(error, null, 2))
    } else {
      console.log("Insert success:", data)
    }
  } catch (e) {
    console.error("Caught exception:", e)
  }
}

run()
