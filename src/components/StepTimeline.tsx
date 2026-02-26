import type { GrantStep } from '../types';

export default function StepTimeline({ steps }: { steps: GrantStep[] }) {
  return (
    <div className="space-y-0">
      {steps.map((step, idx) => (
        <div key={step.step} className="relative flex gap-4">
          <div className="flex flex-col items-center">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary-600 text-white text-sm font-bold shrink-0">
              {step.step}
            </div>
            {idx < steps.length - 1 && (
              <div className="w-0.5 h-full bg-primary-200 min-h-[24px]" />
            )}
          </div>
          <div className="pb-6">
            <h4 className="font-bold text-gray-800 text-sm">{step.title}</h4>
            <p className="text-gray-600 text-sm mt-0.5 leading-relaxed">{step.description}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
