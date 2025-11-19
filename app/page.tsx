import Link from 'next/link'

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm">
        <h1 className="text-4xl font-bold mb-8">取引管理ツール</h1>
        <p className="text-lg mb-8">
          シンプルな汎用取引管理ツール - 見積書・請求書を簡単に作成
        </p>
        <div className="flex gap-4">
          <Link
            href="/login"
            className="rounded-lg bg-primary px-6 py-3 text-primary-foreground hover:bg-primary/90"
          >
            ログイン
          </Link>
          <Link
            href="/signup"
            className="rounded-lg border border-border px-6 py-3 hover:bg-accent"
          >
            新規登録
          </Link>
        </div>
      </div>
    </main>
  )
}
