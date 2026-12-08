/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { PROJECT_SECTIONS, VIVA_QUESTIONS, VivaQuestion } from '../services/reportData';
import { SimulationLogEntry } from '../types/traffic';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  FileSpreadsheet,
  GraduationCap,
  HelpCircle,
  Layers,
  Search,
} from 'lucide-react';

interface AcademicReportViewProps {
  simulationLogs: SimulationLogEntry[];
}

export const AcademicReportView: React.FC<AcademicReportViewProps> = ({ simulationLogs }) => {
  const [activeTab, setActiveTab] = useState<'SECTIONS' | 'VIVA'>('VIVA');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedQuestions, setExpandedQuestions] = useState<Record<number, boolean>>({
    1: true,
    2: true,
    4: true,
  });

  const categories = ['ALL', 'Edge Computing', 'Analytics', 'Machine Learning', 'ITS & Control', 'Hardware & Practical'];

  const filteredQuestions = VIVA_QUESTIONS.filter((q) => {
    const matchesCategory = selectedCategory === 'ALL' || q.category === selectedCategory;
    const matchesSearch =
      q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const toggleExpand = (num: number) => {
    setExpandedQuestions((prev) => ({
      ...prev,
      [num]: !prev[num],
    }));
  };

  const handleExportCSV = () => {
    if (simulationLogs.length === 0) {
      alert('No simulation cycles recorded yet. Please run the simulation first.');
      return;
    }

    const headers = [
      'id',
      'timestamp',
      'northCount',
      'southCount',
      'eastCount',
      'westCount',
      'totalVehicles',
      'activeRoad',
      'greenAllocated',
      'decisionLatencyMs',
      'avgWaitTime',
      'mode',
      'notes',
    ];

    const rows = simulationLogs.map((entry) => [
      entry.id,
      `"${entry.timestamp}"`,
      entry.northCount,
      entry.southCount,
      entry.eastCount,
      entry.westCount,
      entry.totalVehicles,
      `"${entry.activeRoad}"`,
      entry.greenAllocated,
      entry.decisionLatencyMs,
      entry.avgWaitTime,
      `"${entry.mode}"`,
      `"${entry.notes}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `edge_traffic_logs_${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-5">
      {/* Header and Mode Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-purple-400" />
            <h3 className="text-base font-bold text-white">
              Course Case Study Deliverables & Viva Voce Exam Guide
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Module 3 – Edge Analytics Case Studies | AI Edge Computing (23CIT73) | B.Tech CSE (AI&ML)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('VIVA')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                activeTab === 'VIVA'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Viva Voce (25 Q&As)</span>
            </button>
            <button
              onClick={() => setActiveTab('SECTIONS')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                activeTab === 'SECTIONS'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Project Report & Math</span>
            </button>
          </div>

          <button
            onClick={handleExportCSV}
            className="px-3 py-1.5 rounded-lg bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 border border-emerald-500/40 text-xs font-semibold flex items-center gap-1.5 transition"
            title="Export local edge SQLite/CSV telemetry logs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* TAB 1: VIVA VOCE QUESTIONS */}
      {activeTab === 'VIVA' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search Viva questions by keyword (e.g., starvation, latency, Ridge, formula)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700/80 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500"
              />
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap gap-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2 py-1 rounded-md text-[11px] font-medium transition ${
                    selectedCategory === cat
                      ? 'bg-purple-600 text-white font-semibold shadow'
                      : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Questions Accordion List */}
          <div className="space-y-2.5 max-h-[580px] overflow-y-auto pr-1">
            {filteredQuestions.map((q) => {
              const isExpanded = !!expandedQuestions[q.questionNumber];
              return (
                <div
                  key={q.questionNumber}
                  className="bg-slate-950/80 border border-slate-800 rounded-xl overflow-hidden transition-all"
                >
                  <button
                    onClick={() => toggleExpand(q.questionNumber)}
                    className="w-full p-3.5 text-left flex items-start justify-between gap-3 hover:bg-slate-900/60 transition"
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="w-6 h-6 rounded-md bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-xs font-mono font-bold text-purple-400 shrink-0">
                        {q.questionNumber}
                      </span>
                      <div>
                        <span className="text-xs font-bold text-slate-200 block">
                          {q.question}
                        </span>
                        <span className="text-[10px] text-purple-400 font-medium uppercase tracking-wider mt-0.5 inline-block">
                          {q.category}
                        </span>
                      </div>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="px-4 pb-4 pt-1 text-xs text-slate-300 leading-relaxed border-t border-slate-900 bg-slate-900/40">
                      <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-200">
                        <strong className="text-purple-300 block mb-1">Model Answer:</strong>
                        {q.answer}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {filteredQuestions.length === 0 && (
              <div className="p-8 text-center text-slate-500 text-xs">
                No Viva questions found matching "{searchQuery}".
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: PROJECT SECTIONS */}
      {activeTab === 'SECTIONS' && (
        <div className="space-y-4 max-h-[580px] overflow-y-auto pr-1">
          {PROJECT_SECTIONS.map((sec) => (
            <div key={sec.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <h4 className="text-sm font-bold text-cyan-300 flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                {sec.title}
              </h4>
              <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-line font-mono bg-slate-900/60 p-3 rounded-lg border border-slate-800/80">
                {sec.content}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
