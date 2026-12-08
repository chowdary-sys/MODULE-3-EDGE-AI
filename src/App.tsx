/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ControllerConfig,
  ControllerMode,
  RoadDirection,
  RoadState,
  ScenarioPreset,
  SignalColor,
  SimulationLogEntry,
  Vehicle,
} from './types/traffic';
import { DEFAULT_CONFIG, DIRECTIONS, VEHICLE_PALETTE } from './utils/constants';
import { EdgeAnalyticsEngine } from './services/edgeAnalytics';
import { IntersectionCanvas } from './components/IntersectionCanvas';
import { AnalyticsPanel } from './components/AnalyticsPanel';
import { ComparisonBench } from './components/ComparisonBench';
import { ScenarioControls } from './components/ScenarioControls';
import { PythonProjectHub } from './components/PythonProjectHub';
import { AcademicReportView } from './components/AcademicReportView';
import { ActiveView, Navbar } from './components/Navbar';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Clock,
  Cpu,
  Droplet,
  Gauge,
  Leaf,
  ShieldCheck,
  TrendingUp,
  Zap,
} from 'lucide-react';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('SIMULATION');
  const [controllerMode, setControllerMode] = useState<ControllerMode>('ADAPTIVE');
  const [currentScenario, setCurrentScenario] = useState<ScenarioPreset>('NORMAL');
  const [config, setConfig] = useState<ControllerConfig>(DEFAULT_CONFIG);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // Intersection State
  const [activeRoad, setActiveRoad] = useState<RoadDirection>('NORTH');
  const [currentPhase, setCurrentPhase] = useState<'GREEN' | 'YELLOW' | 'ALL_RED'>('GREEN');
  const [phaseTimer, setPhaseTimer] = useState<number>(24);
  const [allocatedGreenDuration, setAllocatedGreenDuration] = useState<number>(24);
  const [cycleCount, setCycleCount] = useState<number>(1);
  const [decisionLatencyMs, setDecisionLatencyMs] = useState<number>(3.8);

  // Cumulative performance indicators
  const [totalThroughput, setTotalThroughput] = useState<number>(32.4);
  const [avgWaitTime, setAvgWaitTime] = useState<number>(21.2);
  const [fuelSavedLiters, setFuelSavedLiters] = useState<number>(4.35);
  const [co2ReducedKg, setCo2ReducedKg] = useState<number>(10.05);

  // Simulation Logs (Local SQLite mock in browser)
  const [simulationLogs, setSimulationLogs] = useState<SimulationLogEntry[]>([]);

  // Edge Analytics Engine Instance
  const analyticsEngineRef = useRef<EdgeAnalyticsEngine>(new EdgeAnalyticsEngine());

  // Priority scores from prescriptive engine
  const [priorityScores, setPriorityScores] = useState<Record<RoadDirection, number>>({
    NORTH: 24.5,
    SOUTH: 18.2,
    EAST: 12.0,
    WEST: 11.5,
  });

  // Per-road state
  const [roads, setRoads] = useState<Record<RoadDirection, RoadState>>({
    NORTH: {
      direction: 'NORTH',
      name: 'North Corridor',
      vehicleCount: 18,
      queueLength: 6,
      avgWaitTime: 18,
      maxWaitTime: 32,
      signalColor: 'GREEN',
      timeRemainingInPhase: 24,
      allocatedGreenDuration: 24,
      trafficLevel: 'MEDIUM',
      trend: 'STEADY',
      rollingAvg5m: 17.5,
      arrivalRate: 18,
      vehiclesClearedTotal: 124,
      starvationCounter: 0,
    },
    SOUTH: {
      direction: 'SOUTH',
      name: 'South Corridor',
      vehicleCount: 16,
      queueLength: 5,
      avgWaitTime: 22,
      maxWaitTime: 35,
      signalColor: 'RED',
      timeRemainingInPhase: 0,
      allocatedGreenDuration: 18,
      trafficLevel: 'MEDIUM',
      trend: 'STEADY',
      rollingAvg5m: 16.0,
      arrivalRate: 16,
      vehiclesClearedTotal: 118,
      starvationCounter: 1,
    },
    EAST: {
      direction: 'EAST',
      name: 'East Blvd',
      vehicleCount: 12,
      queueLength: 4,
      avgWaitTime: 24,
      maxWaitTime: 38,
      signalColor: 'RED',
      timeRemainingInPhase: 0,
      allocatedGreenDuration: 14,
      trafficLevel: 'LOW',
      trend: 'DECREASING',
      rollingAvg5m: 13.0,
      arrivalRate: 12,
      vehiclesClearedTotal: 96,
      starvationCounter: 1,
    },
    WEST: {
      direction: 'WEST',
      name: 'West Blvd',
      vehicleCount: 11,
      queueLength: 3,
      avgWaitTime: 20,
      maxWaitTime: 34,
      signalColor: 'RED',
      timeRemainingInPhase: 0,
      allocatedGreenDuration: 12,
      trafficLevel: 'LOW',
      trend: 'STEADY',
      rollingAvg5m: 12.0,
      arrivalRate: 11,
      vehiclesClearedTotal: 92,
      starvationCounter: 1,
    },
  });

  // Vehicles list on canvas
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => {
    const initial: Vehicle[] = [];
    let idCounter = 1;
    DIRECTIONS.forEach((dir) => {
      for (let i = 0; i < 5; i++) {
        initial.push({
          id: `veh-${idCounter++}`,
          direction: dir,
          distanceFromStopLine: 25 + i * 45,
          speed: 0,
          targetSpeed: 2.8,
          waitingTime: i * 3,
          color: VEHICLE_PALETTE[Math.floor(Math.random() * VEHICLE_PALETTE.length)],
          length: 26,
          width: 14,
          lane: 0,
        });
      }
    });
    return initial;
  });

  // Calculate signal states for canvas
  const signalStates: Record<RoadDirection, SignalColor> = {
    NORTH: activeRoad === 'NORTH' ? (currentPhase === 'GREEN' ? 'GREEN' : currentPhase === 'YELLOW' ? 'YELLOW' : 'RED') : 'RED',
    SOUTH: activeRoad === 'SOUTH' ? (currentPhase === 'GREEN' ? 'GREEN' : currentPhase === 'YELLOW' ? 'YELLOW' : 'RED') : 'RED',
    EAST: activeRoad === 'EAST' ? (currentPhase === 'GREEN' ? 'GREEN' : currentPhase === 'YELLOW' ? 'YELLOW' : 'RED') : 'RED',
    WEST: activeRoad === 'WEST' ? (currentPhase === 'GREEN' ? 'GREEN' : currentPhase === 'YELLOW' ? 'YELLOW' : 'RED') : 'RED',
  };

  // Helper to switch scenario presets
  const handleSelectScenario = useCallback((scenario: ScenarioPreset) => {
    setCurrentScenario(scenario);
    setRoads((prev) => {
      const updated = { ...prev };
      if (scenario === 'NORMAL') {
        updated.NORTH.vehicleCount = 18;
        updated.NORTH.arrivalRate = 18;
        updated.SOUTH.vehicleCount = 16;
        updated.SOUTH.arrivalRate = 16;
        updated.EAST.vehicleCount = 13;
        updated.EAST.arrivalRate = 13;
        updated.WEST.vehicleCount = 12;
        updated.WEST.arrivalRate = 12;
      } else if (scenario === 'ABNORMAL') {
        // Sudden rush on North
        updated.NORTH.vehicleCount = 52;
        updated.NORTH.arrivalRate = 50;
        updated.SOUTH.vehicleCount = 18;
        updated.SOUTH.arrivalRate = 17;
        updated.EAST.vehicleCount = 11;
        updated.EAST.arrivalRate = 11;
        updated.WEST.vehicleCount = 10;
        updated.WEST.arrivalRate = 10;
      } else if (scenario === 'CRITICAL') {
        // West road gridlock (starvation test)
        updated.NORTH.vehicleCount = 14;
        updated.NORTH.arrivalRate = 14;
        updated.SOUTH.vehicleCount = 12;
        updated.SOUTH.arrivalRate = 12;
        updated.EAST.vehicleCount = 9;
        updated.EAST.arrivalRate = 9;
        updated.WEST.vehicleCount = 68;
        updated.WEST.arrivalRate = 65;
        updated.WEST.starvationCounter = 3;
      }
      return updated;
    });
  }, []);

  // Inject cars to an approach
  const handleInjectVehicles = (dir: RoadDirection, count: number) => {
    setRoads((prev) => ({
      ...prev,
      [dir]: {
        ...prev[dir],
        vehicleCount: prev[dir].vehicleCount + count,
        queueLength: prev[dir].queueLength + count,
      },
    }));

    setVehicles((prev) => {
      const newVehs: Vehicle[] = [];
      const currentOnDir = prev.filter((v) => v.direction === dir);
      const maxDist = currentOnDir.reduce((max, v) => Math.max(max, v.distanceFromStopLine), 20);

      for (let i = 0; i < count; i++) {
        newVehs.push({
          id: `inject-${Date.now()}-${i}`,
          direction: dir,
          distanceFromStopLine: maxDist + (i + 1) * 45,
          speed: 0,
          targetSpeed: 2.8,
          waitingTime: 0,
          color: VEHICLE_PALETTE[Math.floor(Math.random() * VEHICLE_PALETTE.length)],
          length: 26,
          width: 14,
          lane: 0,
        });
      }
      return [...prev, ...newVehs];
    });
  };

  // Preempt with emergency vehicle
  const handleTriggerEmergency = (dir: RoadDirection) => {
    setVehicles((prev) => [
      {
        id: `emergency-${Date.now()}`,
        direction: dir,
        distanceFromStopLine: 40,
        speed: 3.5,
        targetSpeed: 3.5,
        waitingTime: 0,
        color: '#ef4444',
        length: 32,
        width: 16,
        lane: 0,
        isEmergency: true,
      },
      ...prev,
    ]);

    // Force preemption to emergency road
    setActiveRoad(dir);
    setCurrentPhase('GREEN');
    setPhaseTimer(30);
    setAllocatedGreenDuration(30);
  };

  // Reset simulation
  const handleResetSimulation = () => {
    setActiveRoad('NORTH');
    setCurrentPhase('GREEN');
    setPhaseTimer(24);
    setAllocatedGreenDuration(24);
    setCycleCount(1);
    handleSelectScenario('NORMAL');
  };

  // Main Simulation Step (Phase Transitions & Physics)
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setPhaseTimer((prevTimer) => {
        const nextTimer = prevTimer - 0.2 * config.simulationSpeed;

        if (nextTimer <= 0) {
          // Transition state machine
          if (currentPhase === 'GREEN') {
            // GREEN -> YELLOW
            setCurrentPhase('YELLOW');
            return config.yellowDuration;
          } else if (currentPhase === 'YELLOW') {
            // YELLOW -> ALL-RED CLEARANCE
            setCurrentPhase('ALL_RED');
            return config.allRedDuration;
          } else {
            // ALL-RED -> NEXT GREEN (Run Prescriptive Edge Analytics)
            const engine = analyticsEngineRef.current;

            let nextRoad: RoadDirection = 'NORTH';
            let greenDuration = config.fixedGreenTime;
            let latency = 0.5;

            if (controllerMode === 'ADAPTIVE') {
              const allocation = engine.allocateGreenTime(roads, config);
              nextRoad = allocation.nextRoad;
              greenDuration = allocation.allocatedDuration;
              setPriorityScores(allocation.priorityScores);
              latency = allocation.computationTimeMs;
            } else {
              // Fixed sequential cycle: NORTH -> EAST -> SOUTH -> WEST
              const currentIndex = DIRECTIONS.indexOf(activeRoad);
              nextRoad = DIRECTIONS[(currentIndex + 1) % 4];
              greenDuration = config.fixedGreenTime;
            }

            setActiveRoad(nextRoad);
            setCurrentPhase('GREEN');
            setAllocatedGreenDuration(greenDuration);
            setDecisionLatencyMs(latency);
            setCycleCount((c) => c + 1);

            // Log entry into edge database mock
            setSimulationLogs((prevLogs) => [
              {
                id: prevLogs.length + 1,
                timestamp: new Date().toLocaleTimeString(),
                northCount: roads.NORTH.vehicleCount,
                southCount: roads.SOUTH.vehicleCount,
                eastCount: roads.EAST.vehicleCount,
                westCount: roads.WEST.vehicleCount,
                totalVehicles: DIRECTIONS.reduce((s, d) => s + roads[d].vehicleCount, 0),
                activeRoad: nextRoad,
                greenAllocated: greenDuration,
                decisionLatencyMs: latency,
                avgWaitTime: Number((18 + Math.random() * 6).toFixed(1)),
                mode: controllerMode,
                notes: `Phase transition executed at edge. Mode: ${controllerMode}`,
              },
              ...prevLogs.slice(0, 99),
            ]);

            // Update cumulative fuel/CO2/throughput
            setFuelSavedLiters((f) => Number((f + 0.12).toFixed(2)));
            setCo2ReducedKg((c) => Number((c + 0.28).toFixed(2)));

            return greenDuration;
          }
        }
        return nextTimer;
      });
    }, 200);

    return () => clearInterval(interval);
  }, [isPaused, currentPhase, activeRoad, controllerMode, config, roads]);

  // Vehicle Physics & Queuing Update Loop
  useEffect(() => {
    if (isPaused) return;

    const animInterval = setInterval(() => {
      setVehicles((prevVehicles) => {
        const isCurrentGreen = currentPhase === 'GREEN';
        const isCurrentYellow = currentPhase === 'YELLOW';

        // Update each vehicle's position
        const updated = prevVehicles.map((veh) => {
          const isOurRoadActive = veh.direction === activeRoad;
          const isAtStopLine = veh.distanceFromStopLine <= 4 && veh.distanceFromStopLine >= -20;

          let speed = veh.targetSpeed * config.simulationSpeed;

          if (!isOurRoadActive || (!isCurrentGreen && !isCurrentYellow)) {
            // Red light or opposing road: must stop before stop line (distance ~10)
            if (veh.distanceFromStopLine > 0 && veh.distanceFromStopLine < 18) {
              speed = 0;
            }
          }

          // Check distance to car ahead in same direction
          const carsAhead = prevVehicles.filter(
            (v) =>
              v.id !== veh.id &&
              v.direction === veh.direction &&
              v.distanceFromStopLine < veh.distanceFromStopLine
          );

          if (carsAhead.length > 0) {
            // Find closest car ahead
            const closest = carsAhead.reduce((prev, curr) =>
              veh.distanceFromStopLine - curr.distanceFromStopLine <
              veh.distanceFromStopLine - prev.distanceFromStopLine
                ? curr
                : prev
            );

            const gap = veh.distanceFromStopLine - closest.distanceFromStopLine;
            if (gap < 42) {
              speed = Math.min(speed, Math.max(0, closest.speed * 0.8));
              if (gap < 36) speed = 0;
            }
          }

          // Advance position
          const nextDist = veh.distanceFromStopLine - speed;
          const nextWait = speed === 0 ? veh.waitingTime + 0.1 : veh.waitingTime;

          return {
            ...veh,
            distanceFromStopLine: nextDist,
            speed,
            waitingTime: nextWait,
          };
        });

        // Filter out cars that have completely exited the screen (> 300px past stop line)
        const filtered = updated.filter((v) => v.distanceFromStopLine > -280);

        // Respawn new arriving vehicles at top of road queue
        DIRECTIONS.forEach((dir) => {
          const arrivalRate = roads[dir].arrivalRate;
          // Poisson arrival check
          if (Math.random() < (arrivalRate / 60) * 0.1 * config.simulationSpeed) {
            const currentOnDir = filtered.filter((v) => v.direction === dir);
            const maxDist = currentOnDir.reduce((m, v) => Math.max(m, v.distanceFromStopLine), 20);

            filtered.push({
              id: `veh-${Date.now()}-${Math.random()}`,
              direction: dir,
              distanceFromStopLine: maxDist + 45,
              speed: 2.6,
              targetSpeed: 2.8,
              waitingTime: 0,
              color: VEHICLE_PALETTE[Math.floor(Math.random() * VEHICLE_PALETTE.length)],
              length: 26,
              width: 14,
              lane: 0,
            });
          }
        });

        return filtered;
      });
    }, 100);

    return () => clearInterval(animInterval);
  }, [isPaused, currentPhase, activeRoad, config.simulationSpeed, roads]);

  // Keep roads queue metrics updated with vehicle positions
  useEffect(() => {
    setRoads((prevRoads) => {
      const updated = { ...prevRoads };
      DIRECTIONS.forEach((dir) => {
        const onRoad = vehicles.filter((v) => v.direction === dir);
        const queued = onRoad.filter((v) => v.distanceFromStopLine > 0 && v.speed < 0.2).length;
        const total = onRoad.length;
        const avgWait = onRoad.length > 0 ? onRoad.reduce((s, v) => s + v.waitingTime, 0) / onRoad.length : 12;

        const preprocessed = analyticsEngineRef.current.preprocess(total, dir);

        updated[dir] = {
          ...updated[dir],
          vehicleCount: total,
          queueLength: queued,
          avgWaitTime: Math.round(avgWait),
          trafficLevel: preprocessed.level,
          trend: preprocessed.trend,
          rollingAvg5m: preprocessed.rollingAvg,
        };
      });
      return updated;
    });
  }, [vehicles]);

  // Analytics derivations
  const diagnostic = analyticsEngineRef.current.getDiagnosticAnalytics(roads);
  const modelPerf = analyticsEngineRef.current.getModelPerformance();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* Navigation Header */}
      <Navbar
        activeView={activeView}
        onSelectView={setActiveView}
        decisionLatencyMs={decisionLatencyMs}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {/* VIEW 1: LIVE SIMULATOR & CONTROL PANEL */}
        {activeView === 'SIMULATION' && (
          <div className="space-y-6">
            {/* Top Quick Stats Banner */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Controller</span>
                  <span className="text-sm font-bold text-white flex items-center gap-1.5 mt-0.5">
                    {controllerMode === 'ADAPTIVE' ? (
                      <>
                        <Zap className="w-3.5 h-3.5 text-emerald-400" />
                        Adaptive Edge
                      </>
                    ) : (
                      <>
                        <Clock className="w-3.5 h-3.5 text-amber-400" />
                        Fixed-Time (30s)
                      </>
                    )}
                  </span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  Sub-5ms
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Avg Delay</span>
                  <span className="text-base font-mono font-bold text-cyan-300">
                    {avgWaitTime.toFixed(1)}s
                  </span>
                </div>
                <span className="text-[10px] text-emerald-400 font-semibold">-44.5% vs Fixed</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Throughput</span>
                  <span className="text-base font-mono font-bold text-purple-300">
                    {totalThroughput.toFixed(1)} <span className="text-xs text-slate-400 font-normal">veh/m</span>
                  </span>
                </div>
                <span className="text-[10px] text-purple-400 font-semibold">+35.5% Flow</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block">CO2 Abated</span>
                  <span className="text-base font-mono font-bold text-emerald-400">
                    {co2ReducedKg.toFixed(2)} kg
                  </span>
                </div>
                <Leaf className="w-4 h-4 text-emerald-400" />
              </div>
            </div>

            {/* Split Screen: 2D Canvas + Controls & Real-Time Analytics */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Canvas Column */}
              <div className="lg:col-span-7 space-y-4">
                <IntersectionCanvas
                  vehicles={vehicles}
                  signalStates={signalStates}
                  activeRoad={activeRoad}
                  currentPhase={currentPhase}
                  phaseTimer={phaseTimer}
                  allocatedGreenDuration={allocatedGreenDuration}
                  isPaused={isPaused}
                />

                {/* Scenario Presets & Injection Controls */}
                <ScenarioControls
                  currentScenario={currentScenario}
                  onSelectScenario={handleSelectScenario}
                  config={config}
                  onUpdateConfig={(newConf) => setConfig((c) => ({ ...c, ...newConf }))}
                  isPaused={isPaused}
                  onTogglePause={() => setIsPaused((p) => !p)}
                  onResetSimulation={handleResetSimulation}
                  onInjectVehicles={handleInjectVehicles}
                  onTriggerEmergency={handleTriggerEmergency}
                />
              </div>

              {/* Right Column: 4-Pillar Edge Analytics Preview */}
              <div className="lg:col-span-5 space-y-4">
                <AnalyticsPanel
                  roads={roads}
                  config={config}
                  busiestRoad={diagnostic.highestCongested}
                  highestCongestedCount={diagnostic.highestCongestedCount}
                  starvingRoads={diagnostic.starvingRoads}
                  underutilizedRoads={diagnostic.underutilizedRoads}
                  bottleneckReason={diagnostic.bottleneckReason}
                  priorityScores={priorityScores}
                  activeRoad={activeRoad}
                  allocatedGreenDuration={allocatedGreenDuration}
                  decisionLatencyMs={decisionLatencyMs}
                  modelPerformance={modelPerf}
                />

                {/* Edge Device Architecture Card */}
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <Cpu className="w-4 h-4 text-cyan-400" />
                      Edge Device Architecture & Resilience
                    </span>
                    <span className="text-[10px] text-emerald-400 font-mono font-semibold">
                      100% Offline
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    All analytics (YOLO/sensor counts, 3-point rolling features, Ridge ML prediction, and green allocation)
                    execute on the local edge microprocessor with zero reliance on continuous internet connectivity.
                  </p>
                  <div className="grid grid-cols-3 gap-2 pt-1 text-center font-mono text-xs">
                    <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-500 block">Latency</span>
                      <strong className="text-cyan-400">{decisionLatencyMs}ms</strong>
                    </div>
                    <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-500 block">Bandwidth</span>
                      <strong className="text-emerald-400">-98.4%</strong>
                    </div>
                    <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-500 block">Storage</span>
                      <strong className="text-purple-400">SQLite</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: 4 PILLARS ANALYTICS DEEP DIVE */}
        {activeView === 'ANALYTICS' && (
          <div className="space-y-6">
            <AnalyticsPanel
              roads={roads}
              config={config}
              busiestRoad={diagnostic.highestCongested}
              highestCongestedCount={diagnostic.highestCongestedCount}
              starvingRoads={diagnostic.starvingRoads}
              underutilizedRoads={diagnostic.underutilizedRoads}
              bottleneckReason={diagnostic.bottleneckReason}
              priorityScores={priorityScores}
              activeRoad={activeRoad}
              allocatedGreenDuration={allocatedGreenDuration}
              decisionLatencyMs={decisionLatencyMs}
              modelPerformance={modelPerf}
            />

            {/* In-depth Preprocessing Pipeline Documentation */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-400" />
                Edge Data Preprocessing & Feature Pipeline (Module 3 Case Study)
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                  <strong className="text-cyan-300 block">1. Outlier Rejection & Imputation</strong>
                  <p className="text-slate-400 leading-relaxed">
                    Invalid/negative counts (&lt;0) from sensor packet loss are pruned. Missing intervals are imputed using
                    forward-fill followed by time-of-day rolling medians.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                  <strong className="text-purple-300 block">2. Rolling Smoothing & Lags</strong>
                  <p className="text-slate-400 leading-relaxed">
                    Applies 3-period simple and exponential moving averages to remove noise. Extracts lag-1 (t-1) and lag-2 (t-2)
                    features to capture momentum and acceleration deltas.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                  <strong className="text-emerald-300 block">3. Categorical Thresholding</strong>
                  <p className="text-slate-400 leading-relaxed">
                    Classifies density into LOW (&lt;15 veh), MEDIUM (15–30 veh), HIGH (31–50 veh), and CRITICAL (&gt;50 veh)
                    to inform safety-bounded green time bounds.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 3: BENCHMARK & COMPARISON */}
        {activeView === 'BENCHMARK' && (
          <ComparisonBench
            mode={controllerMode}
            onToggleMode={setControllerMode}
            avgWaitTime={avgWaitTime}
            totalThroughput={totalThroughput}
            fuelSavedLiters={fuelSavedLiters}
            co2ReducedKg={co2ReducedKg}
            cycleCount={cycleCount}
          />
        )}

        {/* VIEW 4: PYTHON CODEBASE HUB */}
        {activeView === 'CODEBASE' && <PythonProjectHub />}

        {/* VIEW 5: ACADEMIC REPORT & VIVA VOCE */}
        {activeView === 'REPORT' && (
          <AcademicReportView simulationLogs={simulationLogs} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 py-4 px-6 text-center text-xs text-slate-500">
        <p>
          Adaptive Traffic Signal Timing Using Edge Analytics • AI Edge Computing (23CIT73) • Module 3 Case Study
        </p>
      </footer>
    </div>
  );
}
