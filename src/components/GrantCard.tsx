import type { MatchedGrant } from '../types';

interface Props {
  matchedGrant: MatchedGrant;
  onClick: () => void;
}

export default function GrantCard({ matchedGrant, onClick }: Props) {
  const { grant, matchLevel, matchReasons } = matchedGrant;

  const levelConfig = {
    high: { label: '高', bg: 'bg-accent-500', ring: 'ring-accent-200' },
    medium: { label: '中', bg: 'bg-primary-500', ring: 'ring-primary-200' },
    low: { label: '低', bg: 'bg-warm-500', ring: 'ring-warm-100' },
  };
  const config = levelConfig[matchLevel];

  const categoryIcons: Record<string, string> = {
    '雇用・失業': '💼',
    '住居支援': '🏠',
    '医療費支援': '🏥',
    '子育て支援': '👶',
    '出産・育児': '🤱',
    '生活支援': '🏦',
    '雇用・教育': '📚',
    '介護支援': '🤝',
    '障害支援': '♿',
  };

  return (
    <button
      onClick={onClick}
      className="w-full text-left bg-white rounded-2xl border border-gray-200 hover:border-primary-300 hover:shadow-lg transition-all duration-200 p-5 cursor-pointer group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">{categoryIcons[grant.category] || '📋'}</span>
          <span className="text-xs text-gray-500 font-medium">{grant.category}</span>
        </div>
        <span className={`inline-flex items-center gap-1 text-xs font-bold text-white px-2.5 py-1 rounded-full ${config.bg} ring-2 ${config.ring}`}>
          適合度：{config.label}
        </span>
      </div>
      <h3 className="font-bold text-gray-900 mb-2 group-hover:text-primary-700 transition-colors">
        {grant.name}
      </h3>
      <p className="text-sm text-gray-600 leading-relaxed mb-3 line-clamp-2">{grant.summary}</p>
      <div className="flex items-center gap-2 mb-3">
        <svg className="w-4 h-4 text-primary-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span className="text-sm font-medium text-gray-700">{grant.amount}</span>
      </div>
      {matchReasons.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {matchReasons.slice(0, 2).map((reason, i) => (
            <span key={i} className="text-xs bg-primary-50 text-primary-700 px-2 py-0.5 rounded-full">
              {reason}
            </span>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <span className="text-xs text-red-500 font-medium">期限: {grant.deadline.slice(0, 30)}...</span>
        <span className="text-xs text-primary-600 font-medium group-hover:underline flex items-center gap-1">
          詳細を見る
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </span>
      </div>
    </button>
  );
}
