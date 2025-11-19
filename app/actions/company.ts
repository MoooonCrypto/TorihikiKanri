'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { companySchema, type CompanyInput } from '@/lib/validations/company'

export async function getCompany() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  const { data, error } = await supabase
    .from('companies')
    .select('*')
    .eq('user_id', user.id)
    .single()

  if (error && error.code !== 'PGRST116') {
    throw error
  }

  return data
}

export async function upsertCompany(formData: CompanyInput) {
  const validatedFields = companySchema.safeParse(formData)

  if (!validatedFields.success) {
    return {
      error: validatedFields.error.flatten().fieldErrors,
    }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return {
      error: { _form: ['認証が必要です'] },
    }
  }

  // Check if company exists
  const { data: existingCompany } = await supabase
    .from('companies')
    .select('id')
    .eq('user_id', user.id)
    .single()

  const companyData = {
    user_id: user.id,
    ...validatedFields.data,
  }

  let error

  if (existingCompany) {
    // Update
    const result = await supabase
      .from('companies')
      .update(companyData)
      .eq('user_id', user.id)
    error = result.error
  } else {
    // Insert
    const result = await supabase.from('companies').insert([companyData])
    error = result.error
  }

  if (error) {
    return {
      error: { _form: [error.message] },
    }
  }

  revalidatePath('/dashboard/settings')

  return {
    success: '自社情報を保存しました',
  }
}
