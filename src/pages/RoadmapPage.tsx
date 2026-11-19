import React, { useState } from 'react';
import { CheckCircle2, Circle, Compass, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEPARTMENTS, SUBJECTS_BY_DEPT } from '../data/seedData';
import type { LearningRoadmap } from '../types';
import { generateRoadmapWithAI } from '../utils/aiClient';

export const RoadmapPage: React.FC = () => {
  const { state, currentUser, saveRoadmap, toggleRoadmapStep, setActivePage } = useApp();

  const [department, setDepartment] = useState(currentUser?.department || 'CSE');
  const [semester, setSemester] = useState(currentUser?.semester || 4);
  const [subject, setSubject] = useState('Database Management Systems');
  const [skillLevel, setSkillLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [learningGoal, setLearningGoal] = useState('Master Normalization, B+ Trees & Transaction Concurrency');
  const [hoursPerWeek, setHoursPerWeek] = useState(8);
  const [generating, setGenerating] = useState(false);
  const [notice, setNotice] = useState('');

  if (!currentUser) return null;

  const userRoadmaps = state.roadmaps.filter((r) => r.userId === currentUser.id);
  const approvedForSubject = state.resources.filter(
    (r) => r.status === 'Approved' && r.subject === subject
  );

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setNotice('');

    const res = await generateRoadmapWithAI({
      department,
      semester,
      subject,
      skillLevel,
      learningGoal,
      hoursPerWeek,
      availableResources: approvedForSubject,
    });

    const newRoadmap: LearningRoadmap = {
      id: `rm-${Date.now()}`,
      userId: currentUser.id,
      department,
      semester,
      subject,
      skillLevel,
      learningGoal,
      hoursPerWeek,
      generatedBy: res.generatedBy,
      steps: res.steps,
      createdAt: new Date().toISOString(),
    };

    saveRoadmap(newRoadmap);
    if (res.notice) setNotice(res.notice);
    setGenerating(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4 p-6 rounded-2xl bg-white border border-blue-100 shadow-xs h-fit">
        <h2 className="font-display text-lg font-semibold text-slate-900 flex items-center gap-2">
          <Compass className="w-4 h-4 text-blue-600" />
          <span>Generate Learning Roadmap</span>
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Build a milestone-based study path tailored to your semester, skill level, and weekly hours.
        </p>

        <form onSubmit={handleGenerate} className="mt-5 space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="rm-dept" className="block text-xs font-medium text-slate-700 mb-1">
                Department
              </label>
              <select
                id="rm-dept"
                value={department}
                onChange={(e) => {
                  setDepartment(e.target.value);
                  setSubject(SUBJECTS_BY_DEPT[e.target.value]?.[0] || 'Operating Systems');
                }}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="rm-sem" className="block text-xs font-medium text-slate-700 mb-1">
                Semester
              </label>
              <select
                id="rm-sem"
                value={semester}
                onChange={(e) => setSemester(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <option key={s} value={s}>Sem {s}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="rm-subj" className="block text-xs font-medium text-slate-700 mb-1">
              Subject
            </label>
            <select
              id="rm-subj"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
            >
              {(SUBJECTS_BY_DEPT[department] || ['Operating Systems']).map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="rm-level" className="block text-xs font-medium text-slate-700 mb-1">
                Current Skill Level
              </label>
              <select
                id="rm-level"
                value={skillLevel}
                onChange={(e) => setSkillLevel(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label htmlFor="rm-hours" className="block text-xs font-medium text-slate-700 mb-1">
                Study Time (hrs/wk)
              </label>
              <input
                id="rm-hours"
                type="number"
                min={2}
                max={40}
                value={hoursPerWeek}
                onChange={(e) => setHoursPerWeek(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="rm-goal" className="block text-xs font-medium text-slate-700 mb-1">
              Learning Goal
            </label>
            <textarea
              id="rm-goal"
              rows={2}
              required
              value={learningGoal}
              onChange={(e) => setLearningGoal(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={generating}
            className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 shadow-xs"
          >
            <Sparkles className="w-4 h-4" />
            <span>{generating ? 'Building Roadmap...' : 'Generate Personalized Roadmap'}</span>
          </button>
        </form>

        {notice && (
          <p className="mt-3 text-xs text-slate-500">{notice}</p>
        )}
      </div>

      <div className="lg:col-span-8 space-y-5">
        {userRoadmaps.length === 0 ? (
          <div className="p-10 rounded-2xl bg-white border border-blue-100 shadow-xs text-center text-sm text-slate-500">
            Generate your first personalized study roadmap on the left.
          </div>
        ) : (
          userRoadmaps.map((rm) => {
            const done = rm.steps.filter((s) => s.completed).length;
            const pct = Math.round((done / Math.max(1, rm.steps.length)) * 100);
            return (
              <div
                key={rm.id}
                className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-blue-100 pb-4">
                  <div>
                    <div className="text-xs font-medium text-blue-600">
                      {rm.department} · Sem {rm.semester} · {rm.skillLevel} · {rm.hoursPerWeek} hrs/week
                    </div>
                    <h3 className="font-display text-lg font-semibold text-slate-900 mt-0.5">
                      {rm.subject} Roadmap
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">{rm.learningGoal}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-lg font-bold text-emerald-700 tabular-nums">
                      {pct}%
                    </div>
                    <div className="text-[11px] text-slate-500 tabular-nums">
                      {done}/{rm.steps.length} milestones
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  {rm.steps.map((step) => (
                    <div
                      key={step.id}
                      className={`p-4 rounded-xl border transition-colors ${
                        step.completed
                          ? 'bg-emerald-50 border-emerald-200'
                          : 'bg-[#F8FBFF] border-blue-100'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => toggleRoadmapStep(rm.id, step.id)}
                          aria-label={`Mark ${step.topic} ${step.completed ? 'incomplete' : 'complete'}`}
                          className="mt-0.5 text-blue-600 hover:text-emerald-600 shrink-0"
                        >
                          {step.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                          ) : (
                            <Circle className="w-5 h-5 text-slate-400" />
                          )}
                        </button>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs text-slate-500">
                            Week {step.week} · {step.milestoneLevel}
                          </div>
                          <div className="text-sm font-semibold text-slate-900 mt-0.5">
                            {step.topic}
                          </div>
                          <p className="text-xs text-slate-600 mt-1">{step.goal}</p>
                          <div className="text-xs text-blue-700 mt-1.5 font-medium">
                            Practice: {step.practiceActivity}
                          </div>
                          {step.recommendedResourceTitles.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setActivePage('resources')}
                              className="mt-2 text-xs text-blue-600 hover:text-blue-700 font-medium underline-offset-2 hover:underline"
                            >
                              Recommended: {step.recommendedResourceTitles[0]}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
