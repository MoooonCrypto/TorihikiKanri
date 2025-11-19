'use server'

import { createClient as createSupabaseClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { invoiceSchema, type InvoiceInput } from '@/lib/validations/invoice'

export async function getInvoices() {
  const supabase = await createSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) throw new Error('Unauthorized')

  const { data, error } = await supabase
    .from('invoices')
    .select(`
      *,
      clients (client_name)
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data || []
}

export async function createInvoice(formData: InvoiceInput) {
  const validatedFields = invoiceSchema.safeParse(formData)
  if (!validatedFields.success) {
    return { error: validatedFields.error.flatten().fieldErrors }
  }

  const supabase = await createSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: { _form: ['認証が必要です'] } }

  // Generate invoice number
  const { data: invoiceNumber, error: numberError } = await supabase.rpc(
    'generate_invoice_number',
    { p_user_id: user.id }
  )

  if (numberError) return { error: { _form: [numberError.message] } }

  const { items, ...invoiceData } = validatedFields.data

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

  // Insert invoice
  const { data: newInvoice, error: invoiceError } = await supabase
    .from('invoices')
    .insert([
      {
        user_id: user.id,
        invoice_number: invoiceNumber,
        subtotal,
        tax_amount,
        total_amount,
        status: 'draft',
        ...invoiceData,
      },
    ])
    .select()
    .single()

  if (invoiceError) return { error: { _form: [invoiceError.message] } }

  // Insert items
  const invoiceItems = items.map((item, index) => ({
    invoice_id: newInvoice.id,
    line_number: index + 1,
    ...item,
    amount: item.quantity * item.unit_price,
  }))

  const { error: itemsError } = await supabase
    .from('invoice_items')
    .insert(invoiceItems)

  if (itemsError) return { error: { _form: [itemsError.message] } }

  revalidatePath('/dashboard/invoices')
  return { success: '請求書を作成しました', id: newInvoice.id }
}

export async function updateInvoiceStatus(
  id: string,
  status: 'draft' | 'sent' | 'paid'
) {
  const supabase = await createSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: '認証が必要です' }

  const updateData: any = { status }
  if (status === 'paid') {
    updateData.payment_date = new Date().toISOString().split('T')[0]
  }

  const { error } = await supabase
    .from('invoices')
    .update(updateData)
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/dashboard/invoices')
  return { success: 'ステータスを更新しました' }
}

export async function deleteInvoice(id: string) {
  const supabase = await createSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: '認証が必要です' }

  const { error } = await supabase
    .from('invoices')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/dashboard/invoices')
  return { success: '請求書を削除しました' }
}
