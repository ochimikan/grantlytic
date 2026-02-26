import { useState } from 'react';
import type { UserProfile, EmploymentStatus, Concern } from '../types';

interface Props {
  onSubmit: (profile: UserProfile) => void;
}

const TOTAL_STEPS = 4;

const employmentOptions: { value: EmploymentStatus; label: string; icon: string }[] = [
  { value: 'employed', label: '会社員・公務員', icon: '🏢' },
  { value: 'self_employed', label: '自営業・フリーランス', icon: '💻' },
  { value: 'part_time', label: 'パート・アルバイト', icon: '🕐' },
  { value: 'unemployed', label: '無職・求職中', icon: '🔍' },
  { value: 'student', label: '学生', icon: '🎓' },
];

const concernOptions: { value: Concern; label: string; icon: string }[] = [
  { value: 'unemployment', label: '失業・転職', icon: '💼' },
  { value: 'illness', label: '病気・ケガ', icon: '🏥' },
  { value: 'housing', label: '住居の問題', icon: '🏠' },
  { value: 'childcare', label: '子育て', icon: '👶' },
  { value: 'pregnancy', label: '妊娠・出産', icon: '🤱' },
  { value: 'nursing', label: '介護', icon: '🤝' },
  { value: 'living_cost', label: '生活費が苦しい', icon: '💰' },
  { value: 'education', label: '教育・スキルアップ', icon: '📚' },
];

const incomeOptions = [
  { value: 100, label: '100万円未満' },
  { value: 200, label: '100〜200万円' },
  { value: 300, label: '200〜300万円' },
  { value: 400, label: '300〜400万円' },
  { value: 500, label: '400〜500万円' },
  { value: 600, label: '500〜600万円' },
  { value: 800, label: '600〜800万円' },
  { value: 1000, label: '800万円以上' },
];

export default function UserForm({ onSubmit }: Props) {
  const [step, setStep] = useState(1);
  const [age, setAge] = useState('');
  const [employmentStatus, setEmploymentStatus] = useState<EmploymentStatus | ''>('');
  const [annualIncome, setAnnualIncome] = useState<number | null>(null);
  const [hasSpouse, setHasSpouse] = useState<boolean | null>(null);
  const [childrenCount, setChildrenCount] = useState(0);
  const [isSingleParent, setIsSingleParent] = useState(false);
  const [isPregnant, setIsPregnant] = useState(false);
  const [hasDisability, setHasDisability] = useState(false);
  const [concerns, setConcerns] = useState<Concern[]>([]);

  const toggleConcern = (c: Concern) => {
    setConcerns((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  };

  const canProceed = () => {
    switch (step) {
      case 1: return age !== '' && parseInt(age) > 0 && employmentStatus !== '';
      case 2: return annualIncome !== null;
      case 3: return hasSpouse !== null;
      case 4: return concerns.length > 0;
      default: return false;
    }
  };

  const handleSubmit = () => {
    const profile: UserProfile = {
      age: parseInt(age),
      employmentStatus: employmentStatus as EmploymentStatus,
      annualIncome: annualIncome!,
      hasSpouse: hasSpouse!,
      childrenCount,
      childrenAges: [],
      isSingleParent,
      isPregnant,
      hasDisability,
      concerns,
    };
    onSubmit(profile);
  };

  const nextStep = () => {
    if (step < TOTAL_STEPS) setStep(step + 1);
    else handleSubmit();
  };

  return (
    <section className="max-w-2xl mx-auto px-4 py-12" id="form">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        {/* Progress bar */}
        <div className="bg-gray-50 px-6 py-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">ステップ {step} / {TOTAL_STEPS}</span>
            <span className="text-sm text-gray-400">{Math.round((step / TOTAL_STEPS) * 100)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-primary-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
            />
          </div>
        </div>

        <div className="p-6 sm:p-8">
          {/* Step 1: Basic Info */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">基本情報</h3>
                <p className="text-sm text-gray-500">年齢と現在のお仕事の状況を教えてください</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">年齢</label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="例: 35"
                  min={0}
                  max={120}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition text-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">就業状態</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {employmentOptions.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setEmploymentStatus(opt.value)}
                      className={`flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                        employmentStatus === opt.value
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-gray-200 hover:border-gray-300 text-gray-700'
                      }`}
                    >
                      <span className="text-xl">{opt.icon}</span>
                      <span className="font-medium text-sm">{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Income */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">世帯の収入</h3>
                <p className="text-sm text-gray-500">世帯全体のおおよその年収を選択してください</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {incomeOptions.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setAnnualIncome(opt.value)}
                    className={`p-3 rounded-xl border-2 text-sm font-medium transition-all cursor-pointer ${
                      annualIncome === opt.value
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-200 hover:border-gray-300 text-gray-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Family */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">ご家族について</h3>
                <p className="text-sm text-gray-500">ご家族の状況を教えてください</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">配偶者</label>
                <div className="flex gap-3">
                  {[{ v: true, l: 'いる' }, { v: false, l: 'いない' }].map(({ v, l }) => (
                    <button
                      key={l}
                      onClick={() => setHasSpouse(v)}
                      className={`flex-1 p-3 rounded-xl border-2 text-sm font-medium transition-all cursor-pointer ${
                        hasSpouse === v
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-gray-200 hover:border-gray-300 text-gray-700'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">お子さまの人数</label>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setChildrenCount(Math.max(0, childrenCount - 1))}
                    className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center hover:border-gray-400 transition cursor-pointer"
                  >
                    −
                  </button>
                  <span className="text-2xl font-bold text-gray-900 w-8 text-center">{childrenCount}</span>
                  <button
                    onClick={() => setChildrenCount(childrenCount + 1)}
                    className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center hover:border-gray-400 transition cursor-pointer"
                  >
                    ＋
                  </button>
                  <span className="text-sm text-gray-500">人</span>
                </div>
              </div>
              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">その他（該当するものを選択）</label>
                {[
                  { checked: isSingleParent, set: setIsSingleParent, label: 'ひとり親である' },
                  { checked: isPregnant, set: setIsPregnant, label: '妊娠中・出産予定がある' },
                  { checked: hasDisability, set: setHasDisability, label: '障害がある（本人または家族）' },
                ].map(({ checked, set, label }) => (
                  <button
                    key={label}
                    onClick={() => set(!checked)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 text-left text-sm transition-all cursor-pointer ${
                      checked
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-200 hover:border-gray-300 text-gray-700'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 ${
                      checked ? 'bg-primary-600 border-primary-600' : 'border-gray-300'
                    }`}>
                      {checked && (
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 4: Concerns */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">現在の困りごと</h3>
                <p className="text-sm text-gray-500">該当するものをすべて選択してください（複数選択可）</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {concernOptions.map((opt) => {
                  const selected = concerns.includes(opt.value);
                  return (
                    <button
                      key={opt.value}
                      onClick={() => toggleConcern(opt.value)}
                      className={`flex items-center gap-2 p-3 rounded-xl border-2 text-left text-sm transition-all cursor-pointer ${
                        selected
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-gray-200 hover:border-gray-300 text-gray-700'
                      }`}
                    >
                      <span className="text-lg">{opt.icon}</span>
                      <span className="font-medium">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-100">
            {step > 1 ? (
              <button
                onClick={() => setStep(step - 1)}
                className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                前へ
              </button>
            ) : (
              <div />
            )}
            <button
              onClick={nextStep}
              disabled={!canProceed()}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all cursor-pointer ${
                canProceed()
                  ? 'bg-primary-600 text-white hover:bg-primary-700 shadow-md hover:shadow-lg'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              {step === TOTAL_STEPS ? '診断結果を見る' : '次へ'}
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
