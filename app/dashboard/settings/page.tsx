'use client'

import { useEffect, useState } from 'react'
import { getCompany, upsertCompany } from '@/app/actions/company'
import type { CompanyInput } from '@/lib/validations/company'

export default function SettingsPage() {
  const [formData, setFormData] = useState<CompanyInput>({
    company_name: '',
    postal_code: '',
    address: '',
    phone: '',
    email: '',
    bank_name: '',
    bank_branch: '',
    bank_account_type: '普通',
    bank_account_number: '',
    bank_account_holder: '',
  })
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [success, setSuccess] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isInitialLoading, setIsInitialLoading] = useState(true)

  useEffect(() => {
    async function loadCompany() {
      try {
        const company = await getCompany()
        if (company) {
          setFormData({
            company_name: company.company_name || '',
            postal_code: company.postal_code || '',
            address: company.address || '',
            phone: company.phone || '',
            email: company.email || '',
            bank_name: company.bank_name || '',
            bank_branch: company.bank_branch || '',
            bank_account_type: company.bank_account_type || '普通',
            bank_account_number: company.bank_account_number || '',
            bank_account_holder: company.bank_account_holder || '',
          })
        }
      } catch (error) {
        console.error('Failed to load company:', error)
      } finally {
        setIsInitialLoading(false)
      }
    }
    loadCompany()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setErrors({})
    setSuccess(null)

    const result = await upsertCompany(formData)

    if (result?.error) {
      setErrors(result.error)
    } else if (result?.success) {
      setSuccess(result.success)
    }

    setIsLoading(false)
  }

  if (isInitialLoading) {
    return (
      <div className="flex items-center justify-center">
        <p>読み込み中...</p>
      </div>
    )
  }

  return (
    <div>
      <h1 className="mb-8 text-3xl font-bold">設定</h1>

      <div className="rounded-lg bg-white p-6 shadow">
        <h2 className="mb-6 text-xl font-bold">自社情報</h2>

        {errors._form && (
          <div className="mb-4 rounded-md bg-red-50 p-4">
            <p className="text-sm text-red-800">{errors._form[0]}</p>
          </div>
        )}
        {success && (
          <div className="mb-4 rounded-md bg-green-50 p-4">
            <p className="text-sm text-green-800">{success}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 基本情報 */}
          <div>
            <h3 className="mb-4 text-lg font-semibold">基本情報</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="company_name"
                  className="block text-sm font-medium text-gray-700"
                >
                  会社名 / 屋号 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="company_name"
                  required
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                  value={formData.company_name}
                  onChange={(e) =>
                    setFormData({ ...formData, company_name: e.target.value })
                  }
                />
                {errors.company_name && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.company_name[0]}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="postal_code"
                  className="block text-sm font-medium text-gray-700"
                >
                  郵便番号
                </label>
                <input
                  type="text"
                  id="postal_code"
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                  placeholder="123-4567"
                  value={formData.postal_code}
                  onChange={(e) =>
                    setFormData({ ...formData, postal_code: e.target.value })
                  }
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="address"
                  className="block text-sm font-medium text-gray-700"
                >
                  住所
                </label>
                <input
                  type="text"
                  id="address"
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                />
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="block text-sm font-medium text-gray-700"
                >
                  電話番号
                </label>
                <input
                  type="tel"
                  id="phone"
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700"
                >
                  メールアドレス
                </label>
                <input
                  type="email"
                  id="email"
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.email[0]}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 銀行口座情報 */}
          <div className="border-t pt-6">
            <h3 className="mb-4 text-lg font-semibold">銀行口座情報</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="bank_name"
                  className="block text-sm font-medium text-gray-700"
                >
                  銀行名
                </label>
                <input
                  type="text"
                  id="bank_name"
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                  value={formData.bank_name}
                  onChange={(e) =>
                    setFormData({ ...formData, bank_name: e.target.value })
                  }
                />
              </div>

              <div>
                <label
                  htmlFor="bank_branch"
                  className="block text-sm font-medium text-gray-700"
                >
                  支店名
                </label>
                <input
                  type="text"
                  id="bank_branch"
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                  value={formData.bank_branch}
                  onChange={(e) =>
                    setFormData({ ...formData, bank_branch: e.target.value })
                  }
                />
              </div>

              <div>
                <label
                  htmlFor="bank_account_type"
                  className="block text-sm font-medium text-gray-700"
                >
                  口座種別
                </label>
                <select
                  id="bank_account_type"
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                  value={formData.bank_account_type}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      bank_account_type: e.target.value,
                    })
                  }
                >
                  <option value="普通">普通</option>
                  <option value="当座">当座</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="bank_account_number"
                  className="block text-sm font-medium text-gray-700"
                >
                  口座番号
                </label>
                <input
                  type="text"
                  id="bank_account_number"
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                  value={formData.bank_account_number}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      bank_account_number: e.target.value,
                    })
                  }
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="bank_account_holder"
                  className="block text-sm font-medium text-gray-700"
                >
                  口座名義
                </label>
                <input
                  type="text"
                  id="bank_account_holder"
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                  value={formData.bank_account_holder}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      bank_account_holder: e.target.value,
                    })
                  }
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isLoading}
              className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {isLoading ? '保存中...' : '保存'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
