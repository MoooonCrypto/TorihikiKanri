'use server'

import { createClient as createSupabaseClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { quoteSchema, type QuoteInput } from '@/lib/validations/quote'

export async function getQuotes() {
  const supabase = await createSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) throw new Error('Unauthorized')

  const { data, error } = await supabase
    .from('quotes')
    .select(`
      *,
      clients (client_name)
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data || []
}

export async function getQuote(id: string) {
  const supabase = await createSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) throw new Error('Unauthorized')

  const { data: quote, error: quoteError } = await supabase
    .from('quotes')
    .select(`
      *,
      clients (*)
    `)
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (quoteError) throw quoteError

  const { data: items, error: itemsError } = await supabase
    .from('quote_items')
    .select('*')
    .eq('quote_id', id)
    .order('line_number')

  if (itemsError) throw itemsError

  return { ...quote, items: items || [] }
}

export async function createQuote(formData: QuoteInput) {
  const validatedFields = quoteSchema.safeParse(formData)
  if (!validatedFields.success) {
    return { error: validatedFields.error.flatten().fieldErrors }
  }

  const supabase = await createSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: { _form: ['認証が必要です'] } }

  // Generate quote number
  const { data: quoteNumber, error: numberError } = await supabase.rpc(
    'generate_quote_number',
    { p_user_id: user.id }
  )

  if (numberError) return { error: { _form: [numberError.message] } }

  const { items, ...quoteData } = validatedFields.data

  // Calculate totals
  const subtotal = items.reduce(
    (sum, item) => sum + item.quantity * item.unit_price,
    0
  )
  const tax_amount = items.reduce(
    (sum, item) =>
      sum + (item.quantity * item.unit_price * item.tax_rate) / 100,
    0
  )
  const total_amount = subtotal + tax_amount

  // Insert quote
  const { data: newQuote, error: quoteError } = await supabase
    .from('quotes')
    .insert([
      {
        user_id: user.id,
        quote_number: quoteNumber,
        subtotal,
        tax_amount,
        total_amount,
        status: 'draft',
        ...quoteData,
      },
    ])
    .select()
    .single()

  if (quoteError) return { error: { _form: [quoteError.message] } }

  // Insert items
  const quoteItems = items.map((item, index) => ({
    quote_id: newQuote.id,
    line_number: index + 1,
    ...item,
    amount: item.quantity * item.unit_price,
  }))

  const { error: itemsError } = await supabase
    .from('quote_items')
    .insert(quoteItems)

  if (itemsError) return { error: { _form: [itemsError.message] } }

  revalidatePath('/dashboard/quotes')
  return { success: '見積書を作成しました', id: newQuote.id }
}

export async function updateQuoteStatus(id: string, status: 'draft' | 'sent') {
  const supabase = await createSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: '認証が必要です' }

  const { error } = await supabase
    .from('quotes')
    .update({ status })
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/dashboard/quotes')
  return { success: 'ステータスを更新しました' }
}

export async function deleteQuote(id: string) {
  const supabase = await createSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: '認証が必要です' }

  const { error } = await supabase
    .from('quotes')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/dashboard/quotes')
  return { success: '見積書を削除しました' }
}
