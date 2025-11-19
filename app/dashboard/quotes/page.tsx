'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getQuotes, deleteQuote, updateQuoteStatus } from '@/app/actions/quotes'
import { getClients } from '@/app/actions/clients'
import { createQuote } from '@/app/actions/quotes'
import { Plus, Edit, Trash2, FileText } from 'lucide-react'
import type { QuoteInput, QuoteItemInput } from '@/lib/validations/quote'
import type { Database } from '@/types/database'

type Quote = Database['public']['Tables']['quotes']['Row'] & {
  clients: { client_name: string } | null
}
type Client = Database['public']['Tables']['clients']['Row']

export default function QuotesPage() {
  const router = useRouter()
  const [quotes, setQuotes] = useState<Quote[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState<QuoteInput>({
    client_id: '',
    quote_date: new Date().toISOString().split('T')[0],
    expiry_date: '',
    subject: '',
    notes: '',
    items: [{ item_name: '', quantity: 1, unit_price: 0, tax_rate: 10 }],
  })
  const [errors, setErrors] = useState<Record<string, any>>({})

  useEffect(() => {
    Promise.all([loadQuotes(), loadClients()])
  }, [])

  async function loadQuotes() {
    try {
      const data = await getQuotes()
      setQuotes(data)
    } catch (error) {
      console.error('Failed to load quotes:', error)
    } finally {
      setIsLoading(false)
    }
  }

  async function loadClients() {
    try {
      const data = await getClients()
      setClients(data)
    } catch (error) {
      console.error('Failed to load clients:', error)
    }
  }

  function openCreateModal() {
    setFormData({
      client_id: '',
      quote_date: new Date().toISOString().split('T')[0],
      expiry_date: '',
      subject: '',
      notes: '',
      items: [{ item_name: '', quantity: 1, unit_price: 0, tax_rate: 10 }],
    })
    setErrors({})
    setShowModal(true)
  }

  function addItem() {
    setFormData({
      ...formData,
      items: [
        ...formData.items,
        { item_name: '', quantity: 1, unit_price: 0, tax_rate: 10 },
      ],
    })
  }

  function removeItem(index: number) {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    })
  }

  function updateItem(index: number, field: keyof QuoteItemInput, value: any) {
    const newItems = [...formData.items]
    newItems[index] = { ...newItems[index], [field]: value }
    setFormData({ ...formData, items: newItems })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErrors({})

    const result = await createQuote(formData)

    if (result?.error) {
      setErrors(result.error)
    } else if (result?.success) {
      setShowModal(false)
      loadQuotes()
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('本当に削除しますか？')) return
    const result = await deleteQuote(id)
    if (!result?.error) loadQuotes()
  }

  const calculateTotal = () => {
    const subtotal = formData.items.reduce(
      (sum, item) => sum + (item.quantity || 0) * (item.unit_price || 0),
      0
    )
    const tax = formData.items.reduce(
      (sum, item) =>
        sum +
        ((item.quantity || 0) * (item.unit_price || 0) * (item.tax_rate || 10)) /
          100,
      0
    )
    return { subtotal, tax, total: subtotal + tax }
  }

  const totals = calculateTotal()

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold">見積書</h1>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          <Plus className="h-5 w-5" />
          新規作成
        </button>
      </div>

      {isLoading ? (
        <p>読み込み中...</p>
      ) : quotes.length === 0 ? (
        <div className="rounded-lg bg-white p-8 text-center shadow">
          <p className="text-gray-600">見積書がまだありません</p>
          <button
            onClick={openCreateModal}
            className="mt-4 text-blue-600 hover:text-blue-700"
          >
            最初の見積書を作成
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg bg-white shadow">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  見積番号
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  取引先
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  件名
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  合計金額
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  ステータス
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {quotes.map((quote) => (
                <tr key={quote.id}>
                  <td className="whitespace-nowrap px-6 py-4 font-medium text-gray-900">
                    {quote.quote_number}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-gray-500">
                    {quote.clients?.client_name || '-'}
                  </td>
                  <td className="px-6 py-4 text-gray-500">{quote.subject}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-gray-500">
                    ¥{quote.total_amount.toLocaleString()}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-semibold ${
                        quote.status === 'sent'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {quote.status === 'sent' ? '送付済み' : '下書き'}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                    <button
                      onClick={() => handleDelete(quote.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <Trash2 className="inline h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-lg bg-white p-6">
            <h2 className="mb-4 text-2xl font-bold">見積書作成</h2>

            {errors._form && (
              <div className="mb-4 rounded-md bg-red-50 p-4">
                <p className="text-sm text-red-800">{errors._form[0]}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    取引先 <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                    value={formData.client_id}
                    onChange={(e) =>
                      setFormData({ ...formData, client_id: e.target.value })
                    }
                  >
                    <option value="">選択してください</option>
                    {clients.map((client) => (
                      <option key={client.id} value={client.id}>
                        {client.client_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    見積日 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                    value={formData.quote_date}
                    onChange={(e) =>
                      setFormData({ ...formData, quote_date: e.target.value })
                    }
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700">
                    件名 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                    value={formData.subject}
                    onChange={(e) =>
                      setFormData({ ...formData, subject: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="block text-sm font-medium text-gray-700">
                    明細
                  </label>
                  <button
                    type="button"
                    onClick={addItem}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    + 行を追加
                  </button>
                </div>
                <div className="space-y-2">
                  {formData.items.map((item, index) => (
                    <div key={index} className="grid grid-cols-12 gap-2">
                      <input
                        placeholder="商品名"
                        className="col-span-5 rounded border px-2 py-1"
                        value={item.item_name}
                        onChange={(e) =>
                          updateItem(index, 'item_name', e.target.value)
                        }
                      />
                      <input
                        type="number"
                        placeholder="数量"
                        className="col-span-2 rounded border px-2 py-1"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(index, 'quantity', parseFloat(e.target.value) || 0)
                        }
                      />
                      <input
                        type="number"
                        placeholder="単価"
                        className="col-span-2 rounded border px-2 py-1"
                        value={item.unit_price}
                        onChange={(e) =>
                          updateItem(index, 'unit_price', parseFloat(e.target.value) || 0)
                        }
                      />
                      <input
                        type="number"
                        placeholder="税率"
                        className="col-span-2 rounded border px-2 py-1"
                        value={item.tax_rate}
                        onChange={(e) =>
                          updateItem(index, 'tax_rate', parseFloat(e.target.value) || 10)
                        }
                      />
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="col-span-1 text-red-600"
                        disabled={formData.items.length === 1}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded bg-gray-50 p-4">
                <div className="flex justify-between">
                  <span>小計:</span>
                  <span>¥{totals.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>消費税:</span>
                  <span>¥{totals.tax.toLocaleString()}</span>
                </div>
                <div className="flex justify-between border-t pt-2 font-bold">
                  <span>合計:</span>
                  <span>¥{totals.total.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-md border border-gray-300 px-4 py-2 hover:bg-gray-50"
                >
                  キャンセル
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                >
                  作成
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
