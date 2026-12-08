/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { PYTHON_CODEBASE, PythonFileItem } from '../services/pythonCodebase';
import {
  Check,
  Code2,
  Copy,
  Download,
  FileCode,
  FolderGit2,
  Play,
  Terminal,
} from 'lucide-react';

export const PythonProjectHub: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<PythonFileItem>(PYTHON_CODEBASE[0]);
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(selectedFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSingle = () => {
    const blob = new Blob([selectedFile.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = selectedFile.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadAll = () => {
    // Downloads all files as individual scripts sequentially
    PYTHON_CODEBASE.forEach((file, index) => {
      setTimeout(() => {
        const blob = new Blob([file.code], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, index * 200);
    });
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <FolderGit2 className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base font-bold text-white">
              Python Edge Analytics Codebase Hub
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Complete, runnable Python source files organized for AI Edge Computing Course (23CIT73)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleDownloadAll}
            className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download All Scripts</span>
          </button>
        </div>
      </div>

      {/* Main IDE Container */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Left Sidebar: File List */}
        <div className="lg:col-span-1 space-y-1.5 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 py-1 block">
            Project Files ({PYTHON_CODEBASE.length})
          </span>

          {PYTHON_CODEBASE.map((file) => {
            const isSelected = selectedFile.filename === file.filename;
            return (
              <button
                key={file.filename}
                onClick={() => setSelectedFile(file)}
                className={`w-full text-left px-2.5 py-2 rounded-lg text-xs font-mono transition-all flex items-center justify-between ${
                  isSelected
                    ? 'bg-cyan-950/60 text-cyan-300 border border-cyan-500/40 shadow-sm'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <FileCode className={`w-3.5 h-3.5 ${isSelected ? 'text-cyan-400' : 'text-slate-500'}`} />
                  <span className="truncate">{file.filename}</span>
                </div>
                <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                  {file.category}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right Code Display */}
        <div className="lg:col-span-3 flex flex-col bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
          {/* File Tab Bar */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800">
            <div>
              <span className="text-xs font-mono font-bold text-cyan-300">{selectedFile.filename}</span>
              <p className="text-[11px] text-slate-400 mt-0.5">{selectedFile.description}</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyCode}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1 border border-slate-700 transition"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                onClick={handleDownloadSingle}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1 border border-slate-700 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save</span>
              </button>
            </div>
          </div>

          {/* Syntax Code Body */}
          <div className="p-4 overflow-x-auto max-h-[480px] font-mono text-xs text-slate-300 leading-relaxed bg-[#0b101b]">
            <pre className="whitespace-pre">{selectedFile.code}</pre>
          </div>
        </div>
      </div>

      {/* Terminal Execution Guide */}
      <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
          <Terminal className="w-4 h-4 text-emerald-400" />
          <span>Local Terminal Execution Guide (VS Code / Ubuntu / Raspberry Pi)</span>
        </div>
        <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 text-xs font-mono text-emerald-300 space-y-1.5 overflow-x-auto">
          <p className="text-slate-400"># 1. Create and activate virtual environment:</p>
          <p>python3 -m venv venv && source venv/bin/activate</p>
          <p className="text-slate-400"># 2. Install dependencies:</p>
          <p>pip install -r requirements.txt</p>
          <p className="text-slate-400"># 3. Generate synthetic data & run offline edge simulator:</p>
          <p>python3 data_generator.py && python3 edge_simulator.py</p>
          <p className="text-slate-400"># 4. Launch interactive Streamlit edge dashboard:</p>
          <p>streamlit run dashboard_streamlit.py</p>
        </div>
      </div>
    </div>
  );
};
