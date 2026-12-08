/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ControllerConfig, RoadDirection } from '../types/traffic';

export const DIRECTIONS: RoadDirection[] = ['NORTH', 'EAST', 'SOUTH', 'WEST'];

export const DIRECTION_LABELS: Record<RoadDirection, string> = {
  NORTH: 'North Corridor (Main Ave)',
  EAST: 'East Blvd (Cross St)',
  SOUTH: 'South Corridor (Main Ave)',
  WEST: 'West Blvd (Cross St)',
};

export const DIRECTION_SHORT: Record<RoadDirection, string> = {
  NORTH: 'N',
  EAST: 'E',
  SOUTH: 'S',
  WEST: 'W',
};

export const DEFAULT_CONFIG: ControllerConfig = {
  minGreen: 10,
  maxGreen: 55,
  yellowDuration: 3,
  allRedDuration: 1.5,
  fixedGreenTime: 30,
  starvationThresholdCycles: 2,
  simulationSpeed: 1,
};

export const TRAFFIC_THRESHOLDS = {
  LOW: 14,
  MEDIUM: 30,
  HIGH: 50,
  CRITICAL: 51,
};

export const VEHICLE_PALETTE = [
  '#3b82f6', // blue
  '#ef4444', // red
  '#10b981', // emerald
  '#f59e0b', // amber
  '#8b5cf6', // purple
  '#06b6d4', // cyan
  '#ec4899', // pink
  '#64748b', // slate
  '#ffffff', // white
  '#f97316', // orange
];
