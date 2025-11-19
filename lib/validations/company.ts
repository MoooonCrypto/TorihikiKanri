import { z } from 'zod'

export const companySchema = z.object({
  company_name: z.string().min(1, '会社名は必須です'),
  postal_code: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('有効なメールアドレスを入力してください').optional().or(z.literal('')),
  bank_name: z.string().optional(),
  bank_branch: z.string().optional(),
  bank_account_type: z.string().optional(),
  bank_account_number: z.string().optional(),
  bank_account_holder: z.string().optional(),
})

export type CompanyInput = z.infer<typeof companySchema>
