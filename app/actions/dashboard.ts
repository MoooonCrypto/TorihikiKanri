'use server'

import { createClient as createSupabaseClient } from '@/lib/supabase/server'

export async function getDashboardData() {
  const supabase = await createSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) throw new Error('Unauthorized')

  const currentMonth = new Date().toISOString().slice(0, 7) // YYYY-MM

  // Get month invoices
  const { data: invoices } = await supabase
    .from('invoices')
    .select('*')
    .eq('user_id', user.id)
    .gte('invoice_date', `${currentMonth}-01`)

  const monthTotal = invoices?.reduce((sum, inv) => sum + (inv.total_amount || 0), 0) || 0
  const monthCount = invoices?.length || 0

  // Get unpaid invoices
  const { data: unpaidInvoices } = await supabase
    .from('invoices')
    .select(`
      *,
      clients (client_name)
    `)
    .eq('user_id', user.id)
    .in('status', ['draft', 'sent'])
    .order('due_date', { ascending: true })
    .limit(5)

  const unpaidCount = unpaidInvoices?.length || 0

  // Get clients count
  const { count: clientsCount } = await supabase
    .from('clients')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)

  // Get recent items
  const { data: recentQuotes } = await supabase
    .from('quotes')
    .select(`
      *,
      clients (client_name)
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(3)

  const { data: recentInvoices } = await supabase
    .from('invoices')
    .select(`
      *,
      clients (client_name)
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(3)

  return {
    monthTotal,
    monthCount,
    unpaidCount,
    clientsCount: clientsCount || 0,
    unpaidInvoices: unpaidInvoices || [],
    recentQuotes: recentQuotes || [],
    recentInvoices: recentInvoices || [],
  }
}
