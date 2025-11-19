import { z } from 'zod'

export const quoteItemSchema = z.object({
  item_name: z.string().min(1, '商品名は必須です'),
  quantity: z.number().min(0.01, '数量は0より大きい必要があります'),
  unit_price: z.number().min(0, '単価は0以上である必要があります'),
  tax_rate: z.number().min(0).default(10),
})

export const quoteSchema = z.object({
  client_id: z.string().min(1, '取引先を選択してください'),
  quote_date: z.string().min(1, '見積日は必須です'),
  expiry_date: z.string().optional(),
  subject: z.string().min(1, '件名は必須です'),
  notes: z.string().optional(),
  items: z.array(quoteItemSchema).min(1, '少なくとも1つの明細が必要です'),
})

export type QuoteItemInput = z.infer<typeof quoteItemSchema>
export type QuoteInput = z.infer<typeof quoteSchema>
