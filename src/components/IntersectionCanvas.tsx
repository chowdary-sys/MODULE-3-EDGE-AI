/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';
import { RoadDirection, SignalColor, Vehicle } from '../types/traffic';
import { DIRECTIONS } from '../utils/constants';

interface IntersectionCanvasProps {
  vehicles: Vehicle[];
  signalStates: Record<RoadDirection, SignalColor>;
  activeRoad: RoadDirection;
  currentPhase: 'GREEN' | 'YELLOW' | 'ALL_RED';
  phaseTimer: number;
  allocatedGreenDuration: number;
  isPaused: boolean;
  onCanvasClick?: () => void;
}

export const IntersectionCanvas: React.FC<IntersectionCanvasProps> = ({
  vehicles,
  signalStates,
  activeRoad,
  currentPhase,
  phaseTimer,
  allocatedGreenDuration,
  isPaused,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const roadWidth = 140; // width of 2 lanes in each direction (70px per direction)
    const halfRoad = roadWidth / 2;

    // Clear background (grass / urban environment)
    ctx.fillStyle = '#0f172a'; // slate-900
    ctx.fillRect(0, 0, width, height);

    // Subtle grass texture grid
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Draw asphalt roads
    ctx.fillStyle = '#1e293b'; // slate-800 asphalt
    // North-South vertical road
    ctx.fillRect(centerX - halfRoad, 0, roadWidth, height);
    // East-West horizontal road
    ctx.fillRect(0, centerY - halfRoad, width, roadWidth);

    // Road borders / curbs
    ctx.strokeStyle = '#475569'; // slate-600
    ctx.lineWidth = 3;
    // North-West corner
    ctx.strokeRect(0, 0, centerX - halfRoad, centerY - halfRoad);
    // North-East corner
    ctx.strokeRect(centerX + halfRoad, 0, centerX - halfRoad, centerY - halfRoad);
    // South-West corner
    ctx.strokeRect(0, centerY + halfRoad, centerX - halfRoad, centerY - halfRoad);
    // South-East corner
    ctx.strokeRect(centerX + halfRoad, centerY + halfRoad, centerX - halfRoad, centerY - halfRoad);

    // Draw zebra pedestrian crossings
    const drawCrosswalk = (startX: number, startY: number, w: number, h: number, horizontal: boolean) => {
      ctx.fillStyle = '#94a3b8';
      const stripeCount = 6;
      for (let i = 0; i < stripeCount; i++) {
        if (horizontal) {
          ctx.fillRect(startX, startY + i * 12, w, 7);
        } else {
          ctx.fillRect(startX + i * 12, startY, 7, h);
        }
      }
    };

    // North crosswalk
    drawCrosswalk(centerX - halfRoad + 5, centerY - halfRoad - 22, roadWidth - 10, 18, false);
    // South crosswalk
    drawCrosswalk(centerX - halfRoad + 5, centerY + halfRoad + 4, roadWidth - 10, 18, false);
    // West crosswalk
    drawCrosswalk(centerX - halfRoad - 22, centerY - halfRoad + 5, 18, roadWidth - 10, true);
    // East crosswalk
    drawCrosswalk(centerX + halfRoad + 4, centerY - halfRoad + 5, 18, roadWidth - 10, true);

    // Draw Stop Lines (solid white)
    ctx.fillStyle = '#f8fafc';
    // North stop line (approaching southwards on west lane)
    ctx.fillRect(centerX - halfRoad, centerY - halfRoad - 26, halfRoad, 4);
    // South stop line (approaching northwards on east lane)
    ctx.fillRect(centerX, centerY + halfRoad + 22, halfRoad, 4);
    // West stop line (approaching eastwards on south lane)
    ctx.fillRect(centerX - halfRoad - 26, centerY, 4, halfRoad);
    // East stop line (approaching westwards on north lane)
    ctx.fillRect(centerX + halfRoad + 22, centerY - halfRoad, 4, halfRoad);

    // Center dashed yellow lane dividers
    ctx.strokeStyle = '#eab308'; // yellow-500
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);

    // North lane divider
    ctx.beginPath();
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, centerY - halfRoad - 26);
    ctx.stroke();

    // South lane divider
    ctx.beginPath();
    ctx.moveTo(centerX, centerY + halfRoad + 26);
    ctx.lineTo(centerX, height);
    ctx.stroke();

    // West lane divider
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(centerX - halfRoad - 26, centerY);
    ctx.stroke();

    // East lane divider
    ctx.beginPath();
    ctx.moveTo(centerX + halfRoad + 26, centerY);
    ctx.lineTo(width, centerY);
    ctx.stroke();

    ctx.setLineDash([]); // reset

    // Draw Traffic Light Post Assemblies
    const drawSignalHead = (x: number, y: number, color: SignalColor, label: string) => {
      // Housing box
      ctx.fillStyle = '#090d16';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x - 14, y - 36, 28, 72, 6);
      ctx.fill();
      ctx.stroke();

      // Red bulb
      ctx.beginPath();
      ctx.arc(x, y - 20, 8, 0, Math.PI * 2);
      ctx.fillStyle = color === 'RED' ? '#ef4444' : '#450a0a';
      if (color === 'RED') {
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 12;
      }
      ctx.fill();
      ctx.shadowBlur = 0;

      // Yellow bulb
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fillStyle = color === 'YELLOW' ? '#eab308' : '#422006';
      if (color === 'YELLOW') {
        ctx.shadowColor = '#eab308';
        ctx.shadowBlur = 12;
      }
      ctx.fill();
      ctx.shadowBlur = 0;

      // Green bulb
      ctx.beginPath();
      ctx.arc(x, y + 20, 8, 0, Math.PI * 2);
      ctx.fillStyle = color === 'GREEN' ? '#10b981' : '#022c22';
      if (color === 'GREEN') {
        ctx.shadowColor = '#10b981';
        ctx.shadowBlur = 12;
      }
      ctx.fill();
      ctx.shadowBlur = 0;

      // Label
      ctx.font = '10px monospace';
      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'center';
      ctx.fillText(label, x, y + 46);
    };

    // Position signals at corresponding approach stop lines
    drawSignalHead(centerX - halfRoad - 22, centerY - halfRoad - 40, signalStates.NORTH, 'N (Main)');
    drawSignalHead(centerX + halfRoad + 22, centerY + halfRoad + 40, signalStates.SOUTH, 'S (Main)');
    drawSignalHead(centerX + halfRoad + 40, centerY - halfRoad - 22, signalStates.EAST, 'E (Cross)');
    drawSignalHead(centerX - halfRoad - 40, centerY + halfRoad + 22, signalStates.WEST, 'W (Cross)');

    // Draw active Vehicles
    vehicles.forEach((veh) => {
      let carX = 0;
      let carY = 0;
      let carAngle = 0;

      const stopLineDist = veh.distanceFromStopLine;
      const laneOffset = 35; // center of the approach lane

      if (veh.direction === 'NORTH') {
        // Approaching from top (y = 0 towards centerY - halfRoad - 26)
        carX = centerX - laneOffset;
        carY = centerY - halfRoad - 26 - stopLineDist;
        carAngle = Math.PI / 2; // facing down
      } else if (veh.direction === 'SOUTH') {
        // Approaching from bottom towards centerY + halfRoad + 26
        carX = centerX + laneOffset;
        carY = centerY + halfRoad + 26 + stopLineDist;
        carAngle = -Math.PI / 2; // facing up
      } else if (veh.direction === 'WEST') {
        // Approaching from left towards centerX - halfRoad - 26
        carX = centerX - halfRoad - 26 - stopLineDist;
        carY = centerY + laneOffset;
        carAngle = 0; // facing right
      } else if (veh.direction === 'EAST') {
        // Approaching from right towards centerX + halfRoad + 26
        carX = centerX + halfRoad + 26 + stopLineDist;
        carY = centerY - laneOffset;
        carAngle = Math.PI; // facing left
      }

      ctx.save();
      ctx.translate(carX, carY);
      ctx.rotate(carAngle);

      // Car shadow
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(-veh.length / 2 + 2, -veh.width / 2 + 2, veh.length, veh.width);

      // Car body
      ctx.fillStyle = veh.color;
      ctx.beginPath();
      ctx.roundRect(-veh.length / 2, -veh.width / 2, veh.length, veh.width, 4);
      ctx.fill();

      // Windshield & roof
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-veh.length / 6, -veh.width / 2 + 3, veh.length / 3, veh.width - 6);

      // Headlights (front is +X in local rotated space)
      ctx.fillStyle = '#fef08a'; // bright yellow
      ctx.fillRect(veh.length / 2 - 2, -veh.width / 2 + 2, 3, 4);
      ctx.fillRect(veh.length / 2 - 2, veh.width / 2 - 6, 3, 4);

      // Brake lights (red when stopped at signal)
      if (veh.speed < 0.2) {
        ctx.fillStyle = '#ef4444';
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 6;
        ctx.fillRect(-veh.length / 2 - 1, -veh.width / 2 + 2, 2, 4);
        ctx.fillRect(-veh.length / 2 - 1, veh.width / 2 - 6, 2, 4);
        ctx.shadowBlur = 0;
      }

      // Emergency flasher if emergency
      if (veh.isEmergency) {
        ctx.fillStyle = Math.floor(Date.now() / 200) % 2 === 0 ? '#3b82f6' : '#ef4444';
        ctx.shadowColor = '#3b82f6';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      ctx.restore();
    });

    // Draw Live Intersection Center Status HUD
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(centerX - 55, centerY - 28, 110, 56, 8);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = 'bold 11px Inter, sans-serif';
    ctx.fillStyle =
      currentPhase === 'GREEN'
        ? '#34d399'
        : currentPhase === 'YELLOW'
        ? '#fbbf24'
        : '#f87171';
    ctx.fillText(`${activeRoad} PHASE`, centerX, centerY - 8);

    ctx.font = 'bold 18px monospace';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(`${Math.max(0, Math.ceil(phaseTimer))}s`, centerX, centerY + 14);

    ctx.font = '9px monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(currentPhase, centerX, centerY + 24);
  }, [vehicles, signalStates, activeRoad, currentPhase, phaseTimer, allocatedGreenDuration]);

  return (
    <div className="relative w-full flex flex-col items-center justify-center bg-slate-950 rounded-2xl border border-slate-800 p-3 shadow-2xl overflow-hidden">
      {/* Top Banner Status */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none z-10">
        <div className="flex items-center gap-2 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700/60 shadow">
          <span className="relative flex h-2.5 w-2.5">
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                currentPhase === 'GREEN'
                  ? 'bg-emerald-400'
                  : currentPhase === 'YELLOW'
                  ? 'bg-amber-400'
                  : 'bg-rose-400'
              }`}
            ></span>
            <span
              className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                currentPhase === 'GREEN'
                  ? 'bg-emerald-500'
                  : currentPhase === 'YELLOW'
                  ? 'bg-amber-500'
                  : 'bg-rose-500'
              }`}
            ></span>
          </span>
          <span className="text-xs font-semibold text-slate-200">
            {activeRoad} Signal: <span className="font-mono text-cyan-400">{currentPhase}</span>
          </span>
        </div>

        <div className="flex items-center gap-2 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700/60 shadow">
          <span className="text-xs text-slate-400">Green Pool:</span>
          <span className="text-xs font-mono font-bold text-emerald-400">
            {allocatedGreenDuration}s
          </span>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={680}
        height={540}
        className="w-full max-w-[680px] h-auto rounded-xl shadow-inner aspect-[680/540]"
      />

      {isPaused && (
        <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center rounded-2xl z-20">
          <div className="bg-slate-900 border border-slate-700 px-6 py-3 rounded-xl shadow-2xl text-center">
            <p className="text-sm font-semibold text-amber-400">Simulation Paused</p>
            <p className="text-xs text-slate-400 mt-0.5">Click Play below to resume live edge control</p>
          </div>
        </div>
      )}
    </div>
  );
};
