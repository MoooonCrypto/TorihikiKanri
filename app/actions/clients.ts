'use server'

import { createClient as createSupabaseClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { clientSchema, type ClientInput } from '@/lib/validations/client'

export async function getClients() {
  const supabase = await createSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) throw new Error('Unauthorized')

  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data || []
}

export async function getClient(id: string) {
  const supabase = await createSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) throw new Error('Unauthorized')

  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (error) throw error
  return data
}

export async function createClient(formData: ClientInput) {
  const validatedFields = clientSchema.safeParse(formData)
  if (!validatedFields.success) {
    return { error: validatedFields.error.flatten().fieldErrors }
  }

  const supabase = await createSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: { _form: ['認証が必要です'] } }

  const { error } = await supabase.from('clients').insert([
    {
      user_id: user.id,
      ...validatedFields.data,
    },
  ])

  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/dashboard/clients')
  return { success: '取引先を作成しました' }
}

export async function updateClient(id: string, formData: ClientInput) {
  const validatedFields = clientSchema.safeParse(formData)
  if (!validatedFields.success) {
    return { error: validatedFields.error.flatten().fieldErrors }
  }

  const supabase = await createSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: { _form: ['認証が必要です'] } }

  const { error } = await supabase
    .from('clients')
    .update(validatedFields.data)
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/dashboard/clients')
  return { success: '取引先を更新しました' }
}

export async function deleteClient(id: string) {
  const supabase = await createSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: '認証が必要です' }

  const { error } = await supabase
    .from('clients')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/dashboard/clients')
  return { success: '取引先を削除しました' }
}
