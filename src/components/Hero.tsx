export default function Hero({ onStart }: { onStart: () => void }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-accent-400 rounded-full blur-3xl" />
      </div>
      <div className="relative max-w-4xl mx-auto px-4 py-20 sm:py-28 text-center">
        <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-full px-4 py-1.5 text-sm mb-6">
          <span className="w-2 h-2 bg-accent-400 rounded-full animate-pulse" />
          あなたに合った制度をすぐに検索
        </div>
        <h1 className="text-3xl sm:text-5xl font-bold leading-tight mb-6">
          使える助成金・給付金、
          <br />
          <span className="text-accent-300">見逃していませんか？</span>
        </h1>
        <p className="text-lg sm:text-xl text-primary-100 max-w-2xl mx-auto mb-10 leading-relaxed">
          簡単な質問に答えるだけで、あなたの状況にぴったりの
          助成金・給付金を提案。手続き方法や申請期限も
          わかりやすくご案内します。
        </p>
        <button
          onClick={onStart}
          className="inline-flex items-center gap-2 bg-white text-primary-700 font-bold text-lg px-8 py-4 rounded-xl shadow-lg hover:shadow-xl hover:bg-primary-50 transition-all duration-200 cursor-pointer"
        >
          無料で診断スタート
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        <p className="mt-4 text-sm text-primary-200">所要時間：約1分 ・ 個人情報の入力不要</p>
      </div>
    </section>
  );
}
