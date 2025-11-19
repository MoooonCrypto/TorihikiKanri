import { z } from 'zod'

export const clientSchema = z.object({
  client_name: z.string().min(1, '取引先名は必須です'),
  contact_person: z.string().optional(),
  postal_code: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('有効なメールアドレスを入力してください').optional().or(z.literal('')),
  notes: z.string().optional(),
})

export type ClientInput = z.infer<typeof clientSchema>
