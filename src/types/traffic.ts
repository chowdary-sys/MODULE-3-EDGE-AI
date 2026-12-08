/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type RoadDirection = 'NORTH' | 'SOUTH' | 'EAST' | 'WEST';

export type SignalColor = 'GREEN' | 'YELLOW' | 'RED';

export type TrafficLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type TrafficTrend = 'INCREASING' | 'STEADY' | 'DECREASING';

export type ControllerMode = 'ADAPTIVE' | 'FIXED';

export type ScenarioPreset = 'NORMAL' | 'ABNORMAL' | 'CRITICAL' | 'CUSTOM';

export interface RoadState {
  direction: RoadDirection;
  name: string;
  vehicleCount: number;
  queueLength: number; // vehicles waiting at stop line
  avgWaitTime: number; // seconds
  maxWaitTime: number; // seconds
  signalColor: SignalColor;
  timeRemainingInPhase: number; // seconds
  allocatedGreenDuration: number; // seconds computed by prescriptive algorithm
  trafficLevel: TrafficLevel;
  trend: TrafficTrend;
  rollingAvg5m: number;
  arrivalRate: number; // vehicles arriving per minute
  vehiclesClearedTotal: number;
  starvationCounter: number; // cycles since last green
}

export interface IntersectionMetrics {
  totalVehicles: number;
  activeDirection: RoadDirection;
  currentPhase: 'GREEN' | 'YELLOW' | 'ALL_RED';
  phaseTimer: number;
  cycleCount: number;
  avgIntersectionWaitTime: number;
  totalThroughput: number;
  fuelSavedLiters: number;
  co2ReducedKg: number;
  decisionLatencyMs: number;
  bandwidthSavedPercent: number; // vs raw video streaming
  starvationAlert: boolean;
  starvationRoad?: RoadDirection;
}

export interface Vehicle {
  id: string;
  direction: RoadDirection;
  distanceFromStopLine: number; // pixels, > 0 means approaching stop line, < 0 means cleared
  speed: number; // pixels per frame
  targetSpeed: number;
  waitingTime: number; // seconds
  color: string;
  length: number;
  width: number;
  lane: number; // 0 or 1
  isEmergency?: boolean;
}

export interface PredictionRecord {
  timestamp: string;
  direction: RoadDirection;
  actualCount: number;
  predictedCount: number;
  error: number;
  model: 'RidgeRegression' | 'BaselineMovingAvg';
}

export interface SimulationLogEntry {
  id: number;
  timestamp: string;
  northCount: number;
  southCount: number;
  eastCount: number;
  westCount: number;
  totalVehicles: number;
  activeRoad: RoadDirection;
  greenAllocated: number;
  decisionLatencyMs: number;
  avgWaitTime: number;
  mode: ControllerMode;
  notes: string;
}

export interface ControllerConfig {
  minGreen: number; // default 10s
  maxGreen: number; // default 55s
  yellowDuration: number; // default 3s
  allRedDuration: number; // default 1.5s
  fixedGreenTime: number; // default 30s for fixed comparison
  starvationThresholdCycles: number; // default 2 cycles
  simulationSpeed: number; // 1x, 2x, 4x
}
