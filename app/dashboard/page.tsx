export default function DashboardPage() {
  return (
    <div>
      <h1 className="mb-8 text-3xl font-bold">ダッシュボード</h1>

      {/* サマリーカード */}
      <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg bg-white p-6 shadow">
          <p className="text-sm text-gray-600">今月の売上</p>
          <p className="mt-2 text-3xl font-bold">¥0</p>
        </div>
        <div className="rounded-lg bg-white p-6 shadow">
          <p className="text-sm text-gray-600">未払い請求書</p>
          <p className="mt-2 text-3xl font-bold">0件</p>
        </div>
        <div className="rounded-lg bg-white p-6 shadow">
          <p className="text-sm text-gray-600">今月の請求書</p>
          <p className="mt-2 text-3xl font-bold">0件</p>
        </div>
        <div className="rounded-lg bg-white p-6 shadow">
          <p className="text-sm text-gray-600">取引先</p>
          <p className="mt-2 text-3xl font-bold">0件</p>
        </div>
      </div>

      {/* 未払い請求書 */}
      <div className="mb-8 rounded-lg bg-white p-6 shadow">
        <h2 className="mb-4 text-xl font-bold">未払い請求書</h2>
        <p className="text-gray-600">未払いの請求書はありません</p>
      </div>

      {/* 最近の取引 */}
      <div className="rounded-lg bg-white p-6 shadow">
        <h2 className="mb-4 text-xl font-bold">最近の取引</h2>
        <p className="text-gray-600">最近の取引はありません</p>
      </div>
    </div>
  )
}
