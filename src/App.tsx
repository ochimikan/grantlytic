import { useState, useRef } from 'react';
import type { UserProfile, MatchedGrant } from './types';
import { grants } from './data/grants';
import { matchGrants } from './utils/matching';
import Hero from './components/Hero';
import UserForm from './components/UserForm';
import GrantList from './components/GrantList';

type View = 'hero' | 'form' | 'results';

export default function App() {
  const [view, setView] = useState<View>('hero');
  const [results, setResults] = useState<MatchedGrant[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  const handleStart = () => {
    setView('form');
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const handleSubmit = (profile: UserProfile) => {
    const matched = matchGrants(profile, grants);
    setResults(matched);
    setUserProfile(profile);
    setView('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReset = () => {
    setView('form');
    setResults([]);
    setUserProfile(null);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <button onClick={() => { setView('hero'); setResults([]); }} className="flex items-center gap-2 cursor-pointer">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <span className="font-bold text-gray-900 text-lg">Grantlytic</span>
          </button>
          {view !== 'hero' && (
            <button
              onClick={handleStart}
              className="text-sm text-primary-600 font-medium hover:text-primary-700 transition-colors cursor-pointer"
            >
              新しく診断する
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      {view === 'hero' && <Hero onStart={handleStart} />}

      <div ref={formRef}>
        {view === 'form' && <UserForm onSubmit={handleSubmit} />}
      </div>

      {view === 'results' && <GrantList results={results} onReset={handleReset} userProfile={userProfile} />}

      {/* Features Section (only on hero) */}
      {view === 'hero' && (
        <section className="max-w-4xl mx-auto px-4 py-16">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">Grantlyticの特徴</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              {
                icon: (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                ),
                title: '簡単1分診断',
                desc: '4つのステップで、あなたの状況にマッチした助成金・給付金を瞬時にご提案します。',
              },
              {
                icon: (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                ),
                title: '手続きが一目瞭然',
                desc: '申請手続きをステップバイステップで表示。何をどの順番でやればいいか迷いません。',
              },
              {
                icon: (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                ),
                title: '期限を見逃さない',
                desc: '各制度の申請期限や注意事項を明確に表示。大切な申請を期限切れにしません。',
              },
            ].map((f, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-xl flex items-center justify-center mb-4">
                  {f.icon}
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 mt-12">
        <div className="max-w-4xl mx-auto px-4 py-6 text-center">
          <p className="text-xs text-gray-400">
            本サイトは情報提供を目的としています。実際の受給要件は各制度の窓口にご確認ください。
          </p>
          <p className="text-xs text-gray-300 mt-1">Grantlytic &copy; 2026</p>
        </div>
      </footer>
    </div>
  );
}
