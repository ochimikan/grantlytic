import { useState } from 'react';
import type { MatchedGrant, UserProfile } from '../types';
import GrantCard from './GrantCard';
import GrantDetail from './GrantDetail';

interface Props {
  results: MatchedGrant[];
  onReset: () => void;
  userProfile: UserProfile | null;
}

export default function GrantList({ results, onReset, userProfile }: Props) {
  const [selectedGrant, setSelectedGrant] = useState<MatchedGrant | null>(null);
  const [filter, setFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');

  const filtered = filter === 'all' ? results : results.filter((r) => r.matchLevel === filter);

  const counts = {
    all: results.length,
    high: results.filter((r) => r.matchLevel === 'high').length,
    medium: results.filter((r) => r.matchLevel === 'medium').length,
    low: results.filter((r) => r.matchLevel === 'low').length,
  };

  return (
    <section className="max-w-4xl mx-auto px-4 py-12" id="results">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 bg-accent-100 text-accent-700 rounded-full px-4 py-1.5 text-sm font-medium mb-4">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          診断結果
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          あなたに該当する可能性のある制度が
          <span className="text-primary-600"> {results.length}件 </span>
          見つかりました
        </h2>
        <p className="text-gray-500 text-sm">カードをクリックすると、手続き方法や期限の詳細を確認できます</p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
        {([['all', 'すべて'], ['high', '適合度：高'], ['medium', '適合度：中'], ['low', '適合度：低']] as const).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all cursor-pointer ${
              filter === key
                ? 'bg-primary-600 text-white shadow-md'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-primary-300'
            }`}
          >
            {label} ({counts[key]})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p>この条件に該当する制度はありません。</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((mg) => (
            <GrantCard key={mg.grant.id} matchedGrant={mg} onClick={() => setSelectedGrant(mg)} />
          ))}
        </div>
      )}

      <div className="text-center mt-10">
        <button
          onClick={onReset}
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary-600 transition-colors cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          条件を変えてもう一度診断する
        </button>
      </div>

      {selectedGrant && <GrantDetail matchedGrant={selectedGrant} onClose={() => setSelectedGrant(null)} userProfile={userProfile} />}
    </section>
  );
}
