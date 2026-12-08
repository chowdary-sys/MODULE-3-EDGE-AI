/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ControllerConfig, RoadDirection, ScenarioPreset } from '../types/traffic';
import { DIRECTIONS } from '../utils/constants';
import {
  AlertOctagon,
  CheckCircle2,
  FastForward,
  Gauge,
  Pause,
  Play,
  PlusCircle,
  RotateCcw,
  ShieldAlert,
  Siren,
  SlidersHorizontal,
} from 'lucide-react';

interface ScenarioControlsProps {
  currentScenario: ScenarioPreset;
  onSelectScenario: (scenario: ScenarioPreset) => void;
  config: ControllerConfig;
  onUpdateConfig: (newConfig: Partial<ControllerConfig>) => void;
  isPaused: boolean;
  onTogglePause: () => void;
  onResetSimulation: () => void;
  onInjectVehicles: (direction: RoadDirection, count: number) => void;
  onTriggerEmergency: (direction: RoadDirection) => void;
}

export const ScenarioControls: React.FC<ScenarioControlsProps> = ({
  currentScenario,
  onSelectScenario,
  config,
  onUpdateConfig,
  isPaused,
  onTogglePause,
  onResetSimulation,
  onInjectVehicles,
  onTriggerEmergency,
}) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-4">
      {/* Top Header: Scenario Presets */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
            Curated Course Test Scenarios (23CIT73 Module 3)
          </span>
          <span className="text-[11px] text-cyan-400 font-mono">
            Active: {currentScenario}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {/* Scenario 1: Normal Balanced */}
          <button
            onClick={() => onSelectScenario('NORMAL')}
            className={`p-2.5 rounded-xl border text-left transition-all ${
              currentScenario === 'NORMAL'
                ? 'bg-blue-950/40 border-blue-500/60 shadow-md ring-1 ring-blue-500/30'
                : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-slate-200">1. Normal Traffic</span>
              <CheckCircle2
                className={`w-3.5 h-3.5 ${
                  currentScenario === 'NORMAL' ? 'text-blue-400' : 'text-slate-600'
                }`}
              />
            </div>
            <p className="text-[11px] text-slate-400 leading-tight">
              Balanced flow (12–20 veh/approach). Tests baseline proportional fairness.
            </p>
          </button>

          {/* Scenario 2: Abnormal Rush Surge */}
          <button
            onClick={() => onSelectScenario('ABNORMAL')}
            className={`p-2.5 rounded-xl border text-left transition-all ${
              currentScenario === 'ABNORMAL'
                ? 'bg-amber-950/40 border-amber-500/60 shadow-md ring-1 ring-amber-500/30'
                : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-slate-200">2. Abnormal Surge</span>
              <CheckCircle2
                className={`w-3.5 h-3.5 ${
                  currentScenario === 'ABNORMAL' ? 'text-amber-400' : 'text-slate-600'
                }`}
              />
            </div>
            <p className="text-[11px] text-slate-400 leading-tight">
              Sudden spike on North corridor (45+ veh). Tests adaptive green-extension.
            </p>
          </button>

          {/* Scenario 3: Critical Congestion */}
          <button
            onClick={() => onSelectScenario('CRITICAL')}
            className={`p-2.5 rounded-xl border text-left transition-all ${
              currentScenario === 'CRITICAL'
                ? 'bg-rose-950/40 border-rose-500/60 shadow-md ring-1 ring-rose-500/30'
                : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-slate-200">3. Critical Congestion</span>
              <CheckCircle2
                className={`w-3.5 h-3.5 ${
                  currentScenario === 'CRITICAL' ? 'text-rose-400' : 'text-slate-600'
                }`}
              />
            </div>
            <p className="text-[11px] text-slate-400 leading-tight">
              Gridlock on West road (60+ veh). Tests anti-starvation policy & G_max safety bound.
            </p>
          </button>
        </div>
      </div>

      {/* Playback Controls & Injection Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
        {/* Play / Pause / Reset / Speed */}
        <div className="flex items-center gap-2">
          <button
            onClick={onTogglePause}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              isPaused
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
            }`}
          >
            {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{isPaused ? 'Resume' : 'Pause'}</span>
          </button>

          <button
            onClick={onResetSimulation}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center gap-1.5 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          {/* Speed selector */}
          <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-xs">
            {[1, 2, 4].map((spd) => (
              <button
                key={spd}
                onClick={() => onUpdateConfig({ simulationSpeed: spd })}
                className={`px-2 py-1 rounded font-mono font-semibold transition ${
                  config.simulationSpeed === spd
                    ? 'bg-cyan-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>

        {/* Live Vehicle Injection */}
        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-slate-400 text-[11px]">Inject (+6):</span>
          {DIRECTIONS.map((dir) => (
            <button
              key={dir}
              onClick={() => onInjectVehicles(dir, 6)}
              className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded border border-slate-700 font-mono text-[11px] font-semibold transition"
              title={`Add 6 vehicles to ${dir} approach`}
            >
              +{dir[0]}
            </button>
          ))}

          {/* Emergency Ambulance Button */}
          <button
            onClick={() => onTriggerEmergency('NORTH')}
            className="ml-2 px-2.5 py-1 bg-rose-600/30 hover:bg-rose-600/50 text-rose-300 border border-rose-500/40 rounded text-[11px] font-semibold flex items-center gap-1 transition"
            title="Preempt phase with Emergency Ambulance on North road"
          >
            <Siren className="w-3 h-3 text-rose-400 animate-pulse" />
            <span>Ambulance</span>
          </button>
        </div>
      </div>

      {/* Safety & Timing Parameters Sliders */}
      <div className="pt-3 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
        <div>
          <div className="flex justify-between text-slate-400 mb-1">
            <span>Min Green (G_min)</span>
            <span className="font-mono text-cyan-300 font-bold">{config.minGreen}s</span>
          </div>
          <input
            type="range"
            min="6"
            max="18"
            value={config.minGreen}
            onChange={(e) => onUpdateConfig({ minGreen: Number(e.target.value) })}
            className="w-full accent-cyan-400 bg-slate-800 rounded-lg cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between text-slate-400 mb-1">
            <span>Max Green (G_max)</span>
            <span className="font-mono text-cyan-300 font-bold">{config.maxGreen}s</span>
          </div>
          <input
            type="range"
            min="35"
            max="75"
            value={config.maxGreen}
            onChange={(e) => onUpdateConfig({ maxGreen: Number(e.target.value) })}
            className="w-full accent-cyan-400 bg-slate-800 rounded-lg cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between text-slate-400 mb-1">
            <span>Yellow Clearance</span>
            <span className="font-mono text-amber-300 font-bold">{config.yellowDuration}s</span>
          </div>
          <input
            type="range"
            min="2"
            max="5"
            value={config.yellowDuration}
            onChange={(e) => onUpdateConfig({ yellowDuration: Number(e.target.value) })}
            className="w-full accent-amber-400 bg-slate-800 rounded-lg cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between text-slate-400 mb-1">
            <span>Fixed Baseline Green</span>
            <span className="font-mono text-slate-300 font-bold">{config.fixedGreenTime}s</span>
          </div>
          <input
            type="range"
            min="20"
            max="45"
            value={config.fixedGreenTime}
            onChange={(e) => onUpdateConfig({ fixedGreenTime: Number(e.target.value) })}
            className="w-full accent-slate-400 bg-slate-800 rounded-lg cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};
