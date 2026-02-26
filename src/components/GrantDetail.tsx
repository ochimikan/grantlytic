import { useMemo } from 'react';
import type { MatchedGrant, UserProfile } from '../types';
import { calculatePersonalizedSchedule } from '../utils/deadlineCalculator';
import StepTimeline from './StepTimeline';

interface Props {
  matchedGrant: MatchedGrant;
  onClose: () => void;
  userProfile: UserProfile | null;
}

export default function GrantDetail({ matchedGrant, onClose, userProfile }: Props) {
  const { grant, matchLevel, matchReasons } = matchedGrant;

  const schedule = useMemo(() => {
    if (!userProfile) return null;
    return calculatePersonalizedSchedule(grant, userProfile);
  }, [grant, userProfile]);

  const levelConfig = {
    high: { label: '適合度：高', bg: 'bg-accent-100', text: 'text-accent-700', border: 'border-accent-300' },
    medium: { label: '適合度：中', bg: 'bg-primary-100', text: 'text-primary-700', border: 'border-primary-300' },
    low: { label: '適合度：低', bg: 'bg-warm-100', text: 'text-warm-600', border: 'border-warm-400' },
  };
  const config = levelConfig[matchLevel];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-10 sm:pt-20 overflow-y-auto" onClick={onClose}>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
      <div
        className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
          <div>
            <span className={`inline-block text-xs font-medium px-2.5 py-0.5 rounded-full ${config.bg} ${config.text} border ${config.border}`}>
              {config.label}
            </span>
            <span className="text-xs text-gray-400 ml-2">{grant.category}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
            aria-label="閉じる"
          >
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="px-6 py-6 space-y-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">{grant.name}</h2>
            <p className="text-gray-600 leading-relaxed">{grant.summary}</p>
          </div>

          {matchReasons.length > 0 && (
            <div className="bg-accent-50 border border-accent-200 rounded-xl p-4">
              <h3 className="font-bold text-accent-800 text-sm mb-2">あなたとマッチした理由</h3>
              <ul className="space-y-1">
                {matchReasons.map((reason, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-accent-700">
                    <svg className="w-4 h-4 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    {reason}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InfoBox icon="currency" label="支給額" value={grant.amount} />
            <InfoBox icon="clock" label="支給期間" value={grant.duration} />
          </div>

          <div>
            <h3 className="font-bold text-gray-900 mb-1 text-sm">対象者</h3>
            <p className="text-gray-600 text-sm leading-relaxed">{grant.targetDescription}</p>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <h3 className="font-bold text-red-700 text-sm mb-1 flex items-center gap-1.5">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
              </svg>
              申請期限
            </h3>
            <p className="text-red-600 text-sm leading-relaxed">{grant.deadline}</p>
          </div>

          {schedule && schedule.deadlines.length > 0 && (
            <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
              <h3 className="font-bold text-purple-800 text-sm mb-3 flex items-center gap-1.5">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                あなたのスケジュール
              </h3>
              <ul className="space-y-3">
                {schedule.deadlines.map((dl, i) => (
                  <li key={i} className={`rounded-lg p-3 ${dl.isPast ? 'bg-gray-100 opacity-60' : dl.isUrgent ? 'bg-red-50 border border-red-200' : 'bg-white border border-purple-100'}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <span className={`text-xs font-bold ${dl.isPast ? 'text-gray-500' : dl.isUrgent ? 'text-red-700' : 'text-purple-700'}`}>
                          {dl.label}
                        </span>
                        <p className={`text-sm font-bold mt-0.5 ${dl.isPast ? 'text-gray-400 line-through' : dl.isUrgent ? 'text-red-800' : 'text-purple-900'}`}>
                          {dl.date}
                        </p>
                        <p className={`text-xs mt-1 ${dl.isPast ? 'text-gray-400' : 'text-purple-600'}`}>
                          {dl.description}
                        </p>
                      </div>
                      {dl.isPast && (
                        <span className="shrink-0 text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full font-medium">
                          期限切れ
                        </span>
                      )}
                      {dl.isUrgent && !dl.isPast && (
                        <span className="shrink-0 text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">
                          ⚠️ 期限間近
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h3 className="font-bold text-gray-900 mb-3 text-sm">申請手続きの流れ</h3>
            <StepTimeline steps={grant.steps} />
          </div>

          {grant.requiredDocuments.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <h3 className="font-bold text-blue-800 text-sm mb-3 flex items-center gap-1.5">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                必要書類チェックリスト
              </h3>
              <ul className="space-y-2">
                {grant.requiredDocuments.map((doc, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <div className="mt-0.5 w-4 h-4 rounded border-2 border-blue-300 bg-white shrink-0" />
                    <div>
                      <span className="text-sm font-medium text-blue-900">{doc.name}</span>
                      {doc.detail && (
                        <span className="text-xs text-blue-600 block mt-0.5">{doc.detail}</span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {grant.notes.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <h3 className="font-bold text-amber-800 text-sm mb-2">注意事項</h3>
              <ul className="space-y-1.5">
                {grant.notes.map((note, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-amber-700">
                    <span className="mt-1.5 w-1 h-1 bg-amber-500 rounded-full shrink-0" />
                    {note}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {grant.officialLinks.length > 0 && (
            <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4">
              <h3 className="font-bold text-indigo-800 text-sm mb-3 flex items-center gap-1.5">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                申請先・公式ページ
              </h3>
              <ul className="space-y-2">
                {grant.officialLinks.map((link, i) => (
                  <li key={i}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-indigo-700 hover:text-indigo-900 hover:underline transition-colors group"
                    >
                      <svg className="w-3.5 h-3.5 shrink-0 text-indigo-400 group-hover:text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                      </svg>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="bg-gray-50 rounded-xl p-4">
            <h3 className="font-bold text-gray-800 text-sm mb-1">問い合わせ先</h3>
            <p className="text-gray-600 text-sm">{grant.contactInfo}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoBox({ icon, label, value }: { icon: 'currency' | 'clock'; label: string; value: string }) {
  return (
    <div className="bg-gray-50 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-1">
        {icon === 'currency' ? (
          <svg className="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ) : (
          <svg className="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        )}
        <span className="text-xs font-medium text-gray-500">{label}</span>
      </div>
      <p className="text-sm text-gray-800 font-medium leading-relaxed">{value}</p>
    </div>
  );
}
