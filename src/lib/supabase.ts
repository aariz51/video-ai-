import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseKey)

// Database Tables Schema
export const createTables = async () => {
  // Users table (extends auth.users)
  const { error: usersError } = await supabase.rpc('create_users_table')
  
  // Projects table
  const { error: projectsError } = await supabase.rpc('create_projects_table')
  
  // Templates table
  const { error: templatesError } = await supabase.rpc('create_templates_table')
  
  if (usersError || projectsError || templatesError) {
    console.error('Database setup error:', { usersError, projectsError, templatesError })
  }
}
