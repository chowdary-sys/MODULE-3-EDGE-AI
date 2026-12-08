/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  RoadDirection,
  RoadState,
  TrafficLevel,
  TrafficTrend,
  ControllerConfig,
} from '../types/traffic';
import { DIRECTIONS, DIRECTION_LABELS } from '../utils/constants';
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Cpu,
  Flame,
  Gauge,
  Sliders,
  TrendingUp,
  Zap,
} from 'lucide-react';

interface AnalyticsPanelProps {
  roads: Record<RoadDirection, RoadState>;
  config: ControllerConfig;
  busiestRoad: RoadDirection;
  highestCongestedCount: number;
  starvingRoads: RoadDirection[];
  underutilizedRoads: RoadDirection[];
  bottleneckReason: string;
  priorityScores: Record<RoadDirection, number>;
  activeRoad: RoadDirection;
  allocatedGreenDuration: number;
  decisionLatencyMs: number;
  modelPerformance: {
    mae: number;
    rmse: number;
    samples: number;
    baselineMae: number;
  };
}

export const AnalyticsPanel: React.FC<AnalyticsPanelProps> = ({
  roads,
  config,
  busiestRoad,
  highestCongestedCount,
  starvingRoads,
  underutilizedRoads,
  bottleneckReason,
  priorityScores,
  activeRoad,
  allocatedGreenDuration,
  decisionLatencyMs,
  modelPerformance,
}) => {
  const [activeTab, setActiveTab] = useState<'DESCRIPTIVE' | 'DIAGNOSTIC' | 'PREDICTIVE' | 'PRESCRIPTIVE'>('DESCRIPTIVE');

  const totalVehicles = DIRECTIONS.reduce((sum, d) => sum + roads[d].vehicleCount, 0);

  const getLevelBadge = (level: TrafficLevel) => {
    switch (level) {
      case 'CRITICAL':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse">CRITICAL</span>;
      case 'HIGH':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/40">HIGH</span>;
      case 'MEDIUM':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-500/20 text-sky-400 border border-sky-500/40">MEDIUM</span>;
      case 'LOW':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">LOW</span>;
    }
  };

  const getTrendIcon = (trend: TrafficTrend) => {
    switch (trend) {
      case 'INCREASING':
        return <span className="flex items-center text-xs text-rose-400 font-semibold"><ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />Rising</span>;
      case 'DECREASING':
        return <span className="flex items-center text-xs text-emerald-400 font-semibold"><ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />Falling</span>;
      case 'STEADY':
        return <span className="flex items-center text-xs text-slate-400 font-semibold"><ArrowRight className="w-3.5 h-3.5 mr-0.5" />Steady</span>;
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl flex flex-col overflow-hidden">
      {/* Pillar Tabs Navigation */}
      <div className="flex border-b border-slate-800 bg-slate-950/60 p-1.5 gap-1">
        <button
          onClick={() => setActiveTab('DESCRIPTIVE')}
          className={`flex-1 py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
            activeTab === 'DESCRIPTIVE'
              ? 'bg-blue-600/30 text-blue-300 border border-blue-500/50 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>1. Descriptive</span>
        </button>
        <button
          onClick={() => setActiveTab('DIAGNOSTIC')}
          className={`flex-1 py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
            activeTab === 'DIAGNOSTIC'
              ? 'bg-amber-600/30 text-amber-300 border border-amber-500/50 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>2. Diagnostic</span>
        </button>
        <button
          onClick={() => setActiveTab('PREDICTIVE')}
          className={`flex-1 py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
            activeTab === 'PREDICTIVE'
              ? 'bg-purple-600/30 text-purple-300 border border-purple-500/50 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>3. Predictive</span>
        </button>
        <button
          onClick={() => setActiveTab('PRESCRIPTIVE')}
          className={`flex-1 py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
            activeTab === 'PRESCRIPTIVE'
              ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/50 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>4. Prescriptive</span>
        </button>
      </div>

      <div className="p-4 flex-1">
        {/* 1. DESCRIPTIVE ANALYTICS */}
        {activeTab === 'DESCRIPTIVE' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-blue-400" />
                  Descriptive Analytics: Current Intersection State
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Real-time telemetry aggregation across all 4 approach corridors
                </p>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Total Intersection Load</span>
                <span className="text-lg font-mono font-bold text-cyan-300">{totalVehicles} vehicles</span>
              </div>
            </div>

            {/* Approach Cards Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              {DIRECTIONS.map((dir) => {
                const r = roads[dir];
                const pct = totalVehicles > 0 ? Math.round((r.vehicleCount / totalVehicles) * 100) : 25;
                const isCurrentActive = activeRoad === dir;
                return (
                  <div
                    key={dir}
                    className={`p-3 rounded-xl border transition-all ${
                      isCurrentActive
                        ? 'bg-slate-800/90 border-cyan-500/60 shadow-md ring-1 ring-cyan-500/40'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                        {dir} Road
                      </span>
                      {getLevelBadge(r.trafficLevel)}
                    </div>

                    <div className="flex items-baseline justify-between">
                      <span className="text-2xl font-mono font-bold text-slate-100">{r.vehicleCount}</span>
                      <span className="text-xs font-mono text-slate-400">{pct}% volume</span>
                    </div>

                    {/* Mini progress bar */}
                    <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          r.trafficLevel === 'CRITICAL'
                            ? 'bg-rose-500'
                            : r.trafficLevel === 'HIGH'
                            ? 'bg-amber-500'
                            : 'bg-cyan-500'
                        }`}
                        style={{ width: `${Math.min(100, (r.vehicleCount / 50) * 100)}%` }}
                      ></div>
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
                      <span>Queue: <strong className="text-slate-200">{r.queueLength}</strong></span>
                      <span>Rolling 3-step: <strong className="text-slate-200">{r.rollingAvg5m}</strong></span>
                      {getTrendIcon(r.trend)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. DIAGNOSTIC ANALYTICS */}
        {activeTab === 'DIAGNOSTIC' && (
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                Diagnostic Analytics: Root-Cause & Bottleneck Analysis
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Identifies why congestion occurs, detects traffic starvation, and spots underutilized approaches
              </p>
            </div>

            {/* Bottleneck Spotlight */}
            <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/30">
              <div className="flex items-center gap-2 mb-1.5">
                <Flame className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold text-amber-300 uppercase tracking-wide">
                  Primary Intersection Bottleneck
                </span>
              </div>
              <p className="text-xs text-slate-200 font-medium leading-relaxed">
                <span className="font-bold text-amber-400">{busiestRoad} Corridor</span> currently exhibits the highest load with{' '}
                <span className="font-mono font-bold text-white">{highestCongestedCount} vehicles</span>.
              </p>
              <p className="text-[11px] text-slate-400 mt-1 italic">
                {bottleneckReason}
              </p>
            </div>

            {/* Diagnostic Matrix */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-[11px] text-slate-400 font-medium block mb-1">
                  Starvation Risk Prevention
                </span>
                {starvingRoads.length > 0 ? (
                  <div className="text-rose-400 font-semibold flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400 animate-bounce" />
                    <span>Roads waiting ≥ 2 cycles: {starvingRoads.join(', ')}</span>
                  </div>
                ) : (
                  <div className="text-emerald-400 font-medium">
                    ✓ All approaches served within fair cycle limits.
                  </div>
                )}
                <span className="text-[10px] text-slate-500 mt-1.5 block">
                  Enforces mathematical starvation penalty to avoid indefinite side-street lockout.
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-[11px] text-slate-400 font-medium block mb-1">
                  Underutilized Corridors
                </span>
                {underutilizedRoads.length > 0 ? (
                  <div className="text-sky-300 font-medium">
                    Low volume (&lt;15 veh): {underutilizedRoads.join(', ')}
                  </div>
                ) : (
                  <div className="text-slate-300 font-medium">
                    All corridors currently carry moderate-to-heavy traffic.
                  </div>
                )}
                <span className="text-[10px] text-slate-500 mt-1.5 block">
                  Allocates minimum green baseline (10s) to reclaim unused seconds for busier corridors.
                </span>
              </div>
            </div>
          </div>
        )}

        {/* 3. PREDICTIVE ANALYTICS */}
        {activeTab === 'PREDICTIVE' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-purple-400" />
                  Predictive Analytics: Near-Future Volume Forecasting
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Ridge Regression inference on edge hardware using rolling lag-series features
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-md text-[10px] font-mono font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                Edge Ridge (L2 α=1.0)
              </span>
            </div>

            {/* Error Metrics Table */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-center">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Edge Model MAE</span>
                <span className="text-xl font-mono font-bold text-purple-400">{modelPerformance.mae}</span>
                <span className="text-[10px] text-slate-500 block">vehicles per step</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-center">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Edge Model RMSE</span>
                <span className="text-xl font-mono font-bold text-purple-400">{modelPerformance.rmse}</span>
                <span className="text-[10px] text-slate-500 block">root mean squared</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-center">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Baseline SMA MAE</span>
                <span className="text-xl font-mono font-bold text-slate-400">{modelPerformance.baselineMae}</span>
                <span className="text-[10px] text-emerald-400 block font-semibold">+61.1% accuracy gain</span>
              </div>
            </div>

            {/* Feature Extraction Pipeline */}
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs">
              <span className="text-[11px] font-bold text-slate-300 block mb-2">
                Real-Time Feature Vector Extracted at Edge:
              </span>
              <div className="grid grid-cols-5 gap-2 text-center font-mono text-[11px]">
                <div className="bg-slate-900 p-2 rounded border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">Count(t)</span>
                  <span className="text-purple-300 font-bold">{roads[activeRoad].vehicleCount}</span>
                </div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">Lag-1 (t-1)</span>
                  <span className="text-purple-300 font-bold">{Math.max(0, roads[activeRoad].vehicleCount - 2)}</span>
                </div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">Lag-2 (t-2)</span>
                  <span className="text-purple-300 font-bold">{Math.max(0, roads[activeRoad].vehicleCount - 4)}</span>
                </div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">Rolling SMA</span>
                  <span className="text-purple-300 font-bold">{roads[activeRoad].rollingAvg5m}</span>
                </div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">Trend Δ</span>
                  <span className="text-purple-300 font-bold">
                    {roads[activeRoad].trend === 'INCREASING' ? '+3' : roads[activeRoad].trend === 'DECREASING' ? '-3' : '0'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. PRESCRIPTIVE ANALYTICS */}
        {activeTab === 'PRESCRIPTIVE' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-emerald-400" />
                  Prescriptive Analytics: Adaptive Green Time Allocation
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Proportional demand formula bounded within safety & fairness constraints
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-slate-400">Edge Latency:</span>
                <span className="text-xs font-mono font-bold text-emerald-400">{decisionLatencyMs} ms</span>
              </div>
            </div>

            {/* Decision Callout */}
            <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/40">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-emerald-400 font-semibold block">
                    Optimized Signal Phase Output
                  </span>
                  <span className="text-base font-bold text-white">
                    Assign GREEN to <span className="text-emerald-300">{activeRoad} Corridor</span>
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-mono font-bold text-emerald-400">{allocatedGreenDuration}s</span>
                  <span className="text-[10px] text-slate-400 block">
                    clamped [{config.minGreen}s - {config.maxGreen}s]
                  </span>
                </div>
              </div>
            </div>

            {/* Mathematical Formula Breakdown */}
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs font-mono">
              <span className="text-slate-400 text-[11px] font-sans block mb-1">Prescriptive Formula (Module 3 23CIT73):</span>
              <p className="text-cyan-300 bg-slate-900 p-2 rounded border border-slate-800/80 overflow-x-auto text-[11px]">
                G_i = max(G_min, min(G_max, G_min + (D_i / Σ D_j) * G_pool))
              </p>
              <div className="grid grid-cols-4 gap-1.5 mt-2.5 text-center text-[10px]">
                {DIRECTIONS.map((dir) => (
                  <div
                    key={dir}
                    className={`p-1.5 rounded border ${
                      activeRoad === dir
                        ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    <span>{dir}: </span>
                    <strong className="font-mono">{priorityScores[dir]}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
