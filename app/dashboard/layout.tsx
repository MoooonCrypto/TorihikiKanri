import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import {
  LayoutDashboard,
  FileText,
  Receipt,
  Users,
  Settings,
  LogOut,
} from 'lucide-react'
import { signout } from '@/app/actions/auth'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md">
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center px-6">
            <h1 className="text-xl font-bold">取引管理ツール</h1>
          </div>
          <nav className="flex-1 space-y-1 px-3 py-4">
            <Link
              href="/dashboard"
              className="flex items-center rounded-lg px-3 py-2 text-gray-700 hover:bg-gray-100"
            >
              <LayoutDashboard className="mr-3 h-5 w-5" />
              ダッシュボード
            </Link>
            <Link
              href="/dashboard/quotes"
              className="flex items-center rounded-lg px-3 py-2 text-gray-700 hover:bg-gray-100"
            >
              <FileText className="mr-3 h-5 w-5" />
              見積書
            </Link>
            <Link
              href="/dashboard/invoices"
              className="flex items-center rounded-lg px-3 py-2 text-gray-700 hover:bg-gray-100"
            >
              <Receipt className="mr-3 h-5 w-5" />
              請求書
            </Link>
            <Link
              href="/dashboard/clients"
              className="flex items-center rounded-lg px-3 py-2 text-gray-700 hover:bg-gray-100"
            >
              <Users className="mr-3 h-5 w-5" />
              取引先
            </Link>
            <Link
              href="/dashboard/settings"
              className="flex items-center rounded-lg px-3 py-2 text-gray-700 hover:bg-gray-100"
            >
              <Settings className="mr-3 h-5 w-5" />
              設定
            </Link>
          </nav>
          <div className="border-t p-4">
            <p className="mb-2 text-sm text-gray-600">{user.email}</p>
            <form action={signout}>
              <button
                type="submit"
                className="flex w-full items-center rounded-lg px-3 py-2 text-gray-700 hover:bg-gray-100"
              >
                <LogOut className="mr-3 h-5 w-5" />
                ログアウト
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  )
}
