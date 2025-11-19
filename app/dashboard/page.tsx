import { getDashboardData } from '@/app/actions/dashboard'

export default async function DashboardPage() {
  const data = await getDashboardData()

  return (
    <div>
      <h1 className="mb-8 text-3xl font-bold">ダッシュボード</h1>

      {/* サマリーカード */}
      <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg bg-white p-6 shadow">
          <p className="text-sm text-gray-600">今月の売上</p>
          <p className="mt-2 text-3xl font-bold">
            ¥{data.monthTotal.toLocaleString()}
          </p>
        </div>
        <div className="rounded-lg bg-white p-6 shadow">
          <p className="text-sm text-gray-600">未払い請求書</p>
          <p className="mt-2 text-3xl font-bold">{data.unpaidCount}件</p>
        </div>
        <div className="rounded-lg bg-white p-6 shadow">
          <p className="text-sm text-gray-600">今月の請求書</p>
          <p className="mt-2 text-3xl font-bold">{data.monthCount}件</p>
        </div>
        <div className="rounded-lg bg-white p-6 shadow">
          <p className="text-sm text-gray-600">取引先</p>
          <p className="mt-2 text-3xl font-bold">{data.clientsCount}件</p>
        </div>
      </div>

      {/* 未払い請求書 */}
      <div className="mb-8 rounded-lg bg-white p-6 shadow">
        <h2 className="mb-4 text-xl font-bold">未払い請求書</h2>
        {data.unpaidInvoices.length === 0 ? (
          <p className="text-gray-600">未払いの請求書はありません</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">
                    請求番号
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">
                    取引先
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">
                    金額
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">
                    支払期限
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.unpaidInvoices.map((invoice) => (
                  <tr key={invoice.id}>
                    <td className="px-4 py-2 text-sm">{invoice.invoice_number}</td>
                    <td className="px-4 py-2 text-sm">
                      {invoice.clients?.client_name || '-'}
                    </td>
                    <td className="px-4 py-2 text-sm">
                      ¥{invoice.total_amount.toLocaleString()}
                    </td>
                    <td className="px-4 py-2 text-sm">{invoice.due_date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 最近の取引 */}
      <div className="rounded-lg bg-white p-6 shadow">
        <h2 className="mb-4 text-xl font-bold">最近の取引</h2>
        <div className="space-y-4">
          {data.recentQuotes.length === 0 && data.recentInvoices.length === 0 ? (
            <p className="text-gray-600">最近の取引はありません</p>
          ) : (
            <>
              {data.recentQuotes.map((quote) => (
                <div key={quote.id} className="flex items-center justify-between border-b pb-2">
                  <div>
                    <p className="font-medium">{quote.quote_number}</p>
                    <p className="text-sm text-gray-600">{quote.clients?.client_name}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">¥{quote.total_amount.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">見積書</p>
                  </div>
                </div>
              ))}
              {data.recentInvoices.map((invoice) => (
                <div key={invoice.id} className="flex items-center justify-between border-b pb-2">
                  <div>
                    <p className="font-medium">{invoice.invoice_number}</p>
                    <p className="text-sm text-gray-600">{invoice.clients?.client_name}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">¥{invoice.total_amount.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">請求書</p>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
