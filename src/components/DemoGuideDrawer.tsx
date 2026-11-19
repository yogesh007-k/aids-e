import React from 'react';
import { CheckCircle2, Circle, ArrowRight, RotateCcw, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { UserRole } from '../types';
import type { ActivePage } from '../context/AppContext';

interface DemoGuideDrawerProps {
  open: boolean;
  onClose: () => void;
}

export const DemoGuideDrawer: React.FC<DemoGuideDrawerProps> = ({ open, onClose }) => {
  const { state, currentUser, loginAsDemoRole, setActivePage, resetDemoData } = useApp();
  if (!open) return null;

  const steps: {
    num: number;
    title: string;
    role: UserRole;
    page: ActivePage;
    done: boolean;
    hint: string;
  }[] = [
    {
      num: 1,
      title: 'Senior uploads a study resource',
      role: 'senior',
      page: 'upload-resource',
      done: state.demoFlow.step1Uploaded,
      hint: 'Switch to Senior & submit a new study note or slide deck.',
    },
    {
      num: 2,
      title: 'Tutor approves the resource',
      role: 'tutor',
      page: 'file-approval',
      done: state.demoFlow.step2Approved,
      hint: 'Switch to Tutor & approve a pending file in File Approval.',
    },
    {
      num: 3,
      title: 'Junior discovers and downloads it',
      role: 'junior',
      page: 'resources',
      done: state.demoFlow.step3Downloaded,
      hint: 'Switch to Junior, open Explore Resources & click Download / View.',
    },
    {
      num: 4,
      title: 'Junior asks a doubt about the resource',
      role: 'junior',
      page: 'ask-doubt',
      done: state.demoFlow.step4DoubtAsked,
      hint: 'Ask a question in English, Tamil, or Tanglish & submit.',
    },
    {
      num: 5,
      title: 'MATE AI explains with source references',
      role: 'junior',
      page: 'ask-doubt',
      done: state.demoFlow.step5MateAiExplained,
      hint: 'Generate an AI explanation grounded in approved notes.',
    },
    {
      num: 6,
      title: 'Senior or tutor replies to the doubt',
      role: 'senior',
      page: 'student-doubts',
      done: state.demoFlow.step6ReplyAdded,
      hint: 'Switch to Senior or Tutor & post a reply on the routed doubt.',
    },
    {
      num: 7,
      title: 'Junior submits feedback & rating',
      role: 'junior',
      page: 'feedback',
      done: state.demoFlow.step7FeedbackSubmitted,
      hint: 'Rate the resource 1–5 stars & submit constructive feedback.',
    },
    {
      num: 8,
      title: 'Contribution score updates live',
      role: 'senior',
      page: 'leaderboard',
      done: state.demoFlow.step8PointsUpdated,
      hint: 'Verify updated verified points & rankings on Leaderboard.',
    },
  ];

  const completedCount = steps.filter((s) => s.done).length;

  const jumpTo = (role: UserRole, page: ActivePage) => {
    if (currentUser?.role !== role) {
      loginAsDemoRole(role);
    }
    setActivePage(page);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-xs"
      role="dialog"
      aria-label="Guided Hackathon Demo Flow"
    >
      <div className="w-full max-w-md bg-white border-l border-blue-100 shadow-2xl h-full flex flex-col">
        <div className="p-5 border-b border-blue-100 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Guided 8-Step Live Demo Flow
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {completedCount} of 8 steps demonstrated · Local Demo Persistence
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close demo flow guide"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-blue-50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1 space-y-3">
          <div className="w-full bg-blue-50 rounded-full h-2 overflow-hidden border border-blue-100">
            <div
              className="bg-blue-600 h-full transition-all duration-300"
              style={{ width: `${(completedCount / 8) * 100}%` }}
            />
          </div>

          {steps.map((step) => (
            <div
              key={step.num}
              className={`p-3.5 rounded-xl border transition-colors ${
                step.done
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-[#F8FBFF] border-blue-100'
              }`}
            >
              <div className="flex items-start gap-3">
                {step.done ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-slate-500 tabular-nums">
                    Step {step.num} · Role: <span className="capitalize font-medium text-blue-700">{step.role}</span>
                  </div>
                  <div className="text-sm font-medium text-slate-900 mt-0.5">{step.title}</div>
                  <p className="text-xs text-slate-600 mt-1">{step.hint}</p>
                  <button
                    type="button"
                    onClick={() => jumpTo(step.role, step.page)}
                    className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                  >
                    <span>Jump to Step {step.num}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-blue-100 flex items-center justify-between bg-[#F4F8FF]">
          <span className="text-xs text-slate-500">Reset sample state anytime</span>
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white hover:bg-blue-50 border border-blue-200 text-slate-700 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </div>
    </div>
  );
};
