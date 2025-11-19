import { z } from 'zod'

export const invoiceItemSchema = z.object({
  item_name: z.string().min(1, '商品名は必須です'),
  quantity: z.number().min(0.01, '数量は0より大きい必要があります'),
  unit_price: z.number().min(0, '単価は0以上である必要があります'),
  tax_rate: z.number().min(0).default(10),
})

export const invoiceSchema = z.object({
  client_id: z.string().min(1, '取引先を選択してください'),
  quote_id: z.string().optional(),
  invoice_date: z.string().min(1, '請求日は必須です'),
  due_date: z.string().min(1, '支払期限は必須です'),
  subject: z.string().min(1, '件名は必須です'),
  notes: z.string().optional(),
  items: z.array(invoiceItemSchema).min(1, '少なくとも1つの明細が必要です'),
})

export type InvoiceItemInput = z.infer<typeof invoiceItemSchema>
export type InvoiceInput = z.infer<typeof invoiceSchema>
