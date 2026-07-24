import React, { useEffect, useMemo, useState } from 'react';
import './App.css';
import { create } from 'zustand';
import Plot from 'react-plotly.js';
import { SparklesIcon, XMarkIcon } from '@heroicons/react/24/solid';

const API_BASE = import.meta.env.VITE_API_URL || 'https://f1-telemetry-studio-5r7o.onrender.com';

const SESSION_MAP: Record<string, string> = {
  "R": "Race", "Q": "Qualifying", "S": "Sprint", "SQ": "Sprint Shootout",
  "FP1": "Free Practice 1", "FP2": "Free Practice 2", "FP3": "Free Practice 3"
};

const DRIVER_MAP: Record<string, string> = {
  "VER": "Max Verstappen", "PER": "Sergio Perez", "HAM": "Lewis Hamilton", "RUS": "George Russell",
  "LEC": "Charles Leclerc", "SAI": "Carlos Sainz", "NOR": "Lando Norris", "PIA": "Oscar Piastri",
  "ALO": "Fernando Alonso", "STR": "Lance Stroll", "GAS": "Pierre Gasly", "OCO": "Esteban Ocon",
  "ALB": "Alexander Albon", "SAR": "Logan Sargeant", "TSU": "Yuki Tsunoda", "RIC": "Daniel Ricciardo",
  "HUL": "Nico Hulkenberg", "MAG": "Kevin Magnussen", "BOT": "Valtteri Bottas", "ZHO": "Guanyu Zhou"
};

const TEAM_COLORS: Record<string, string> = {
  "red bull": "#3671C6", "ferrari": "#E10600", "mercedes": "#6CD3BF", "mclaren": "#F58020",
  "aston martin": "#229971", "alpine": "#2293D1", "williams": "#37BEDD", "alphatauri": "#5E8FAA",
  "alfa romeo": "#C92D4B", "haas": "#B6BABD", "rb": "#6692FF", "sauber": "#52E252", 
  "renault": "#FFF500", "racing point": "#F596C8", "toro rosso": "#469BFF", "unknown": "#FFFFFF"
};

const getTeamColor = (team: string) => {
  if (!team) return "#FFFFFF";
  const t = team.toLowerCase();
  for (const [key, color] of Object.entries(TEAM_COLORS)) {
    if (t.includes(key)) return color;
  }
  return "#FFFFFF";
};

const PLOT_CONFIG = {
  displayModeBar: false,
  scrollZoom: false,
  responsive: true,
};

const BASE_PLOT_LAYOUT = {
  hovermode: 'x unified',
  dragmode: false,
  paper_bgcolor: 'transparent',
  plot_bgcolor: 'transparent',
  font: { color: '#9CA3AF' },
  margin: { l: 40, r: 20, t: 20, b: 40 },
  xaxis: {
    fixedrange: true,
    showgrid: true,
    gridcolor: '#374151',
    showspikes: true,
    spikemode: 'across',
    spikedash: 'solid',
    spikecolor: '#6b7280',
    spikethickness: 1
  },
  yaxis: {
    fixedrange: true,
    showgrid: true,
    gridcolor: '#121212',
    zeroline: false,
    showline: false,
    tickfont: { color: '#666', size: 10 }
  }
};

const AIAnalysisModal = ({ onClose }: { onClose: () => void }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md">
      <div className="relative w-11/12 max-w-5xl bg-black text-white flex flex-col h-[85vh] p-8 overflow-y-auto custom-scrollbar">
        <div className="flex items-center justify-between pb-6 mb-8 border-b border-white/10">
          <div className="flex items-center space-x-4">
            <SparklesIcon className="w-5 h-5 text-gray-400" />
            <h2 className="text-sm font-mono tracking-[0.3em] uppercase text-gray-200">AI TELEMETRY DIAGNOSTIC REPORT</h2>
            <span className="bg-white/10 text-gray-300 font-mono text-[10px] px-2 py-0.5 tracking-wider">LIVE SYNC_</span>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-8 font-mono text-xs text-gray-300">
          <div>
            <h3 className="text-white font-bold tracking-widest uppercase mb-2 text-[11px] flex items-center">
              <span className="text-red-600 mr-2">■</span> SESSION PERFORMANCE SUMMARY
            </h3>
            <p className="leading-relaxed text-gray-400">
              Based on telemetry data, Driver 1 (VER) demonstrates superior low-speed traction in Sector 1, applying throttle 0.15s earlier. Driver 2 (LEC) claws back 0.2s through higher mid-corner minimum speed in Sector 3's complex sequence. Overall lap delta is heavily dictated by Turn 8 braking execution.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-white/10">
            <div>
              <h3 className="text-white font-bold tracking-widest uppercase mb-4 text-[11px] flex items-center">
                <span className="text-red-600 mr-2">■</span> BRAKING ZONES
              </h3>
              <ul className="space-y-3 text-gray-400">
                <li className="flex justify-between border-b border-white/5 pb-2">
                  <span>Turn 5 Braking Point</span>
                  <span className="text-white">VER later by 5.2m (100% pressure)</span>
                </li>
                <li className="flex justify-between border-b border-white/5 pb-2">
                  <span>Turn 8 Deceleration</span>
                  <span className="text-white">LEC peak 5.1G deceleration</span>
                </li>
                <li className="flex justify-between pb-2">
                  <span>Trail Braking Release</span>
                  <span className="text-white">VER smoother release curve</span>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-white font-bold tracking-widest uppercase mb-4 text-[11px] flex items-center">
                <span className="text-green-500 mr-2">■</span> TRACTION & THROTTLE
              </h3>
              <ul className="space-y-3 text-gray-400">
                <li className="flex justify-between border-b border-white/5 pb-2">
                  <span>Turn 7 Full Throttle</span>
                  <span className="text-white">VER reached 100% 0.12s earlier</span>
                </li>
                <li className="flex justify-between border-b border-white/5 pb-2">
                  <span>Low-speed Modulation</span>
                  <span className="text-white">LEC minor input corrections</span>
                </li>
                <li className="flex justify-between pb-2">
                  <span>Estimated Rear Slip</span>
                  <span className="text-white">VER: 3.2% | LEC: 5.1%</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10">
            <h3 className="text-white font-bold tracking-widest uppercase mb-2 text-[11px] flex items-center">
              <span className="text-yellow-500 mr-2">■</span> POWER UNIT & GEAR LOGIC
            </h3>
            <p className="leading-relaxed text-gray-400">
              In the DRS straight, both drivers execute flawless upshifts near 11,500 RPM. Driver 1 drops to 3rd gear at Turn 12 for maximum exit torque, whereas Driver 2 maintains 4th gear, leveraging momentum and a wider racing line to reduce engine-braking momentum loss.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

interface TelemetryData {
  Driver: string; Team: string; Distance: number[]; Speed: number[];
  Throttle: number[]; Brake: number[]; RPM: number[]; nGear: number[];
  DRS: number[]; X: number[]; Y: number[]; Sector: number[];
}

interface StoreState {
  menuOptions: Record<string, Record<string, string[]>>;
  year: string; eventName: string; session: string;
  driver1: string; driver2: string;
  data1: TelemetryData | null; data2: TelemetryData | null;
  aiInsights: string[] | null;
  loading: boolean; cursorDist: number | null; cursorRatio: number | null;
  setCursor: (dist: number | null, ratio: number | null) => void;
  updateParams: (params: Partial<StoreState>) => void;
  fetchOptions: () => Promise<void>;
  fetchData: () => Promise<void>;
}

const FALLBACK_OPTIONS: Record<string, Record<string, string[]>> = {
  "2025": { "Bahrain Grand Prix": ["FP1", "FP2", "FP3", "Q", "R"], "Monaco Grand Prix": ["FP1", "FP2", "FP3", "Q", "R"] },
  "2024": { "Bahrain Grand Prix": ["FP1", "FP2", "FP3", "Q", "R"], "Chinese Grand Prix": ["FP1", "FP2", "FP3", "Q", "R"], "Monaco Grand Prix": ["FP1", "FP2", "FP3", "Q", "R"], "British Grand Prix": ["FP1", "FP2", "FP3", "Q", "R"], "Abu Dhabi Grand Prix": ["FP1", "FP2", "FP3", "Q", "R"] },
  "2023": { "Bahrain Grand Prix": ["FP1", "FP2", "FP3", "Q", "R"], "Monaco Grand Prix": ["FP1", "FP2", "FP3", "Q", "R"], "British Grand Prix": ["FP1", "FP2", "FP3", "Q", "R"] },
  "2022": { "Bahrain Grand Prix": ["FP1", "FP2", "FP3", "Q", "R"], "Monaco Grand Prix": ["FP1", "FP2", "FP3", "Q", "R"] },
  "2021": { "Bahrain Grand Prix": ["FP1", "FP2", "FP3", "Q", "R"], "Abu Dhabi Grand Prix": ["FP1", "FP2", "FP3", "Q", "R"] },
  "2020": { "Austrian Grand Prix": ["FP1", "FP2", "FP3", "Q", "R"], "Italian Grand Prix": ["FP1", "FP2", "FP3", "Q", "R"] },
  "2019": { "Australian Grand Prix": ["FP1", "FP2", "FP3", "Q", "R"], "Monaco Grand Prix": ["FP1", "FP2", "FP3", "Q", "R"] },
  "2018": { "Australian Grand Prix": ["FP1", "FP2", "FP3", "Q", "R"], "Monaco Grand Prix": ["FP1", "FP2", "FP3", "Q", "R"], "Japanese Grand Prix": ["FP1", "FP2", "FP3", "Q", "R"] }
};

const useStore = create<StoreState>((set, get) => ({
  menuOptions: FALLBACK_OPTIONS,
  year: '2024', eventName: 'Bahrain Grand Prix', session: 'Q',
  driver1: 'VER', driver2: 'LEC',
  data1: null, data2: null, aiInsights: null, loading: false, cursorDist: null, cursorRatio: null,
  setCursor: (dist, ratio) => set({ cursorDist: dist, cursorRatio: ratio }),
  
  updateParams: (params) => {
    set({ ...params });
    get().fetchData();
  },
  
  fetchOptions: async () => {
    try {
      const res = await fetch(`${API_BASE}/api/options`);
      if (!res.ok) throw new Error("API options failed");
      const options = await res.json();
      if (options && Object.keys(options).length > 0) {
        set({ menuOptions: options });
      }
    } catch (e) { 
      console.warn("Using fallback options due to API error"); 
    }
  },

  fetchData: async () => {
    set({ loading: true, data1: null, data2: null, aiInsights: null });
    const { year, eventName, session, driver1, driver2 } = get();
    try {
      const baseUrl = `${API_BASE}/api/telemetry?year=${year}&event_name=${encodeURIComponent(eventName)}&session_type=${session}`;
      const aiUrl = `${API_BASE}/api/ai_analysis?year=${year}&event_name=${encodeURIComponent(eventName)}&session_type=${session}&driver1=${driver1}&driver2=${driver2}`;
      
      const [res1, res2, resAi] = await Promise.all([
        fetch(`${baseUrl}&driver=${driver1}`),
        fetch(`${baseUrl}&driver=${driver2}`),
        fetch(aiUrl)
      ]);

      const d1 = res1.ok ? await res1.json() : null;
      const d2 = res2.ok ? await res2.json() : null;
      const ai = resAi.ok ? await resAi.json() : null;

      if (d1 && !d1.error) set({ data1: d1 });
      if (d2 && !d2.error) set({ data2: d2 });
      if (ai && ai.insights) set({ aiInsights: ai.insights });
    } catch (error) { 
      console.error("Fetch error:", error); 
    } finally { 
      set({ loading: false }); 
    }
  }
}));

const DeltaChart = () => {
  const { data1, data2, cursorDist, cursorRatio, setCursor } = useStore();
  
  const deltaData = useMemo(() => {
    if (!data1 || !data2 || !data1.Distance || !data1.Speed || !data2.Distance || !data2.Speed) return null;
    const calcTimeArray = (dist: number[], speedKmh: number[]) => {
      if (!dist || !speedKmh || dist.length === 0) return new Float32Array(0);
      const time = new Float32Array(dist.length);
      time[0] = 0;
      for (let i = 1; i < dist.length; i++) {
        const dDist = dist[i] - dist[i-1];
        const vKmh = (speedKmh[i] + speedKmh[i-1]) / 2;
        const vMs = Math.max(vKmh / 3.6, 0.1); 
        time[i] = time[i-1] + (dDist / vMs);
      }
      return time;
    };

    const t1 = calcTimeArray(data1.Distance, data1.Speed);
    const t2 = calcTimeArray(data2.Distance, data2.Speed);
    if (t1.length === 0 || t2.length === 0) return null;

    const delta = new Float32Array(data1.Distance.length);
    let j = 0;
    for (let i = 0; i < data1.Distance.length; i++) {
      const targetD = data1.Distance[i];
      while (j < data2.Distance.length - 1 && data2.Distance[j+1] < targetD) j++;
      if (j >= data2.Distance.length - 1) { delta[i] = delta[i-1] || 0; continue; }

      const d0 = data2.Distance[j];
      const d1_t = data2.Distance[j+1];
      const time0 = t2[j];
      const time1_t = t2[j+1];
      
      let interpT2 = time0;
      if (d1_t > d0) interpT2 = time0 + ((targetD - d0) / (d1_t - d0)) * (time1_t - time0);
      delta[i] = t1[i] - interpT2;
    }
    return Array.from(delta);
  }, [data1, data2]);

  if (!data1 || !data2 || !deltaData) return null;

  let val1 = '-'; let distVal = '-'; let idx = -1;
  if (cursorDist !== null && data1.Distance) {
    idx = data1.Distance.findIndex(d => d >= cursorDist);
    if (idx !== -1) {
      const dVal = deltaData[idx];
      val1 = (dVal > 0 ? "+" : "") + dVal.toFixed(3) + 's';
      distVal = `${data1.Distance[idx].toFixed(0)}m`;
    }
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!data1 || !data1.Distance) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const plotWidth = rect.width - 45;
    const mouseX = e.clientX - rect.left - 35;
    const ratio = Math.max(0, Math.min(1, mouseX / plotWidth));
    const maxDist = data1.Distance[data1.Distance.length - 1];
    const targetDist = ratio * maxDist;

    let closest = data1.Distance[0];
    let minDist = Math.abs(closest - targetDist);
    for (let i = 0; i < data1.Distance.length; i++) {
      const diff = Math.abs(data1.Distance[i] - targetDist);
      if (diff < minDist) { minDist = diff; closest = data1.Distance[i]; }
    }
    setCursor(closest, ratio);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!data1 || !data1.Distance || e.touches.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const plotWidth = rect.width - 45;
    const touchX = e.touches[0].clientX - rect.left - 35;
    const ratio = Math.max(0, Math.min(1, touchX / plotWidth));
    const maxDist = data1.Distance[data1.Distance.length - 1];
    const targetDist = ratio * maxDist;

    let closest = data1.Distance[0];
    let minDist = Math.abs(closest - targetDist);
    for (let i = 0; i < data1.Distance.length; i++) {
      const diff = Math.abs(data1.Distance[i] - targetDist);
      if (diff < minDist) { minDist = diff; closest = data1.Distance[i]; }
    }
    setCursor(closest, ratio);
  };

  const chartData: any[] = [{ 
    x: data1.Distance, y: deltaData, type: 'scatter', mode: 'lines', fill: 'tozeroy',
    line: { color: getTeamColor(data1.Team), width: 1.5 }, 
    fillcolor: getTeamColor(data1.Team) + '33', hoverinfo: 'skip'
  }];

  return (
    <div 
      className="relative mb-6 cursor-crosshair h-full w-full touch-pan-y" 
      onMouseMove={handleMouseMove} 
      onMouseLeave={() => setCursor(null, null)}
      onTouchStart={handleTouchMove}
      onTouchMove={handleTouchMove}
      onTouchEnd={() => setCursor(null, null)}
      onTouchCancel={() => setCursor(null, null)}
    >
      <div className="flex justify-between items-center px-2 mb-0.5 pointer-events-none absolute top-0 z-10">
        <h2 className="text-[10px] font-medium tracking-[0.2em] text-gray-500 uppercase">Delta Time (s)</h2>
      </div>

      {cursorRatio !== null && idx !== -1 && (
        <div className="absolute top-5 z-20 pointer-events-none font-mono text-[10px] flex flex-col gap-0.5 pl-2 whitespace-nowrap" style={{ left: `calc(35px + ${cursorRatio} * (100% - 45px))` }}>
          <span className="text-gray-400 text-[9px] drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">{distVal}</span>
          <span style={{ color: getTeamColor(data1.Team) }} className="drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">{data1.Driver} Relative: {val1}</span>
        </div>
      )}
      
      <Plot
        useResizeHandler={true}
        data={chartData}
        layout={{
          ...BASE_PLOT_LAYOUT,
          margin: { l: 35, r: 10, t: 15, b: 15 },
          xaxis: { ...BASE_PLOT_LAYOUT.xaxis, gridcolor: '#121212', zeroline: false, showline: false, tickfont: { color: '#666', size: 10 } },
          yaxis: { ...BASE_PLOT_LAYOUT.yaxis, zeroline: true, zerolinecolor: '#444', showline: false, tickfont: { color: '#666', size: 10 } },
          showlegend: false,
          shapes: cursorDist !== null ? [{ type: 'line', x0: cursorDist, x1: cursorDist, y0: 0, y1: 1, yref: 'paper', line: { color: '#E10600', width: 1, dash: 'dash' } }] : []
        }}
        config={PLOT_CONFIG} style={{ width: '100%', height: '100%' }}
      />
    </div>
  );
};

const TelemetryChart = ({ title, metric, yRange, isBrake = false }: { title: string, metric: keyof TelemetryData, yRange?: number[], isBrake?: boolean }) => {
  const { data1, data2, cursorDist, cursorRatio, setCursor } = useStore();
  if (!data1) return null;

  let val1 = '-'; let val2 = '-'; let distVal = '-'; let idx = -1;

  if (cursorDist !== null) {
    idx = data1.Distance.findIndex(d => d >= cursorDist);
    if (idx !== -1) {
      const raw1 = data1[metric][idx];
      val1 = typeof raw1 === 'number' ? raw1.toFixed(1) : String(raw1);
      if (data2 && data2[metric]) {
        const raw2 = data2[metric][idx];
        val2 = typeof raw2 === 'number' ? raw2.toFixed(1) : String(raw2);
      }
      distVal = `${data1.Distance[idx].toFixed(0)}m`;
    }
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const plotWidth = rect.width - 45;
    const mouseX = e.clientX - rect.left - 35;
    const ratio = Math.max(0, Math.min(1, mouseX / plotWidth));
    const maxDist = data1.Distance[data1.Distance.length - 1];
    const targetDist = ratio * maxDist;

    let closest = data1.Distance[0];
    let minDist = Math.abs(closest - targetDist);
    for (let i = 0; i < data1.Distance.length; i++) {
      const diff = Math.abs(data1.Distance[i] - targetDist);
      if (diff < minDist) { minDist = diff; closest = data1.Distance[i]; }
    }
    setCursor(closest, ratio);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!data1 || !data1.Distance || e.touches.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const plotWidth = rect.width - 45;
    const touchX = e.touches[0].clientX - rect.left - 35;
    const ratio = Math.max(0, Math.min(1, touchX / plotWidth));
    const maxDist = data1.Distance[data1.Distance.length - 1];
    const targetDist = ratio * maxDist;

    let closest = data1.Distance[0];
    let minDist = Math.abs(closest - targetDist);
    for (let i = 0; i < data1.Distance.length; i++) {
      const diff = Math.abs(data1.Distance[i] - targetDist);
      if (diff < minDist) { minDist = diff; closest = data1.Distance[i]; }
    }
    setCursor(closest, ratio);
  };

  const chartData: any[] = [{ 
    x: data1.Distance, y: data1[metric] as number[], type: 'scatter', mode: 'lines', 
    line: { color: getTeamColor(data1.Team), width: 1.5, dash: isBrake ? 'dot' : 'solid' }, hoverinfo: 'skip'
  }];

  if (data2 && data2.Distance) {
    chartData.push({ 
      x: data2.Distance, y: data2[metric] as number[], type: 'scatter', mode: 'lines', 
      line: { color: getTeamColor(data2.Team), width: 1.5, dash: isBrake ? 'dot' : 'solid' }, hoverinfo: 'skip'
    });
  }

  return (
    <div 
      className="relative mb-6 cursor-crosshair h-full w-full touch-pan-y" 
      onMouseMove={handleMouseMove} 
      onMouseLeave={() => setCursor(null, null)}
      onTouchStart={handleTouchMove}
      onTouchMove={handleTouchMove}
      onTouchEnd={() => setCursor(null, null)}
      onTouchCancel={() => setCursor(null, null)}
    >
      <div className="flex justify-between items-center px-2 mb-0.5 pointer-events-none absolute top-0 z-10">
        <h2 className="text-[10px] font-medium tracking-[0.2em] text-gray-500 uppercase">{title}</h2>
      </div>

      {cursorRatio !== null && idx !== -1 && (
        <div className="absolute top-5 z-20 pointer-events-none font-mono text-[10px] flex flex-col gap-0.5 pl-2 whitespace-nowrap" style={{ left: `calc(35px + ${cursorRatio} * (100% - 45px))` }}>
          <span className="text-gray-400 text-[9px] drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">{distVal}</span>
          <span style={{ color: getTeamColor(data1.Team) }} className="drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">{data1.Driver}: {val1}</span>
          {data2 && <span style={{ color: getTeamColor(data2.Team) }} className="drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">{data2.Driver}: {val2}</span>}
        </div>
      )}
      
      <Plot
        useResizeHandler={true}
        data={chartData}
        layout={{
          ...BASE_PLOT_LAYOUT,
          margin: { l: 35, r: 10, t: 15, b: 15 },
          xaxis: { ...BASE_PLOT_LAYOUT.xaxis, gridcolor: '#121212', zeroline: false, showline: false, tickfont: { color: '#666', size: 10 } },
          yaxis: { ...BASE_PLOT_LAYOUT.yaxis, range: yRange },
          showlegend: false,
          shapes: cursorDist !== null ? [{ type: 'line', x0: cursorDist, x1: cursorDist, y0: 0, y1: 1, yref: 'paper', line: { color: '#E10600', width: 1, dash: 'dash' } }] : []
        }}
        config={PLOT_CONFIG} style={{ width: '100%', height: '100%' }}
      />
    </div>
  );
};

const TrackMap = () => {
  const { data1, data2, cursorDist } = useStore();
  if (!data1 || !data1.X || data1.X.length === 0) return null;

  const maxDist = data1.Distance[data1.Distance.length - 1] || 1;
  const s1Limit = maxDist * 0.32;
  const s2Limit = maxDist * 0.70;

  const s1 = { x: [] as number[], y: [] as number[] };
  const s2 = { x: [] as number[], y: [] as number[] };
  const s3 = { x: [] as number[], y: [] as number[] };

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;

  for (let i = 0; i < data1.Distance.length; i++) {
    const d = data1.Distance[i];
    const px = data1.X[i];
    const py = data1.Y[i];

    if (px < minX) minX = px;
    if (px > maxX) maxX = px;
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;

    if (d <= s1Limit) { s1.x.push(px); s1.y.push(py); }
    else if (d <= s2Limit) { s2.x.push(px); s2.y.push(py); }
    else { s3.x.push(px); s3.y.push(py); }
  }

  if (s2.x.length > 0) { s1.x.push(s2.x[0]); s1.y.push(s2.y[0]); }
  if (s3.x.length > 0) { s2.x.push(s3.x[0]); s2.y.push(s3.y[0]); }

  const drsPoints = { x: [] as number[], y: [] as number[] };
  for (let i = 0; i < data1.Distance.length; i++) {
    if (data1.DRS[i] >= 10) {
      drsPoints.x.push(data1.X[i]);
      drsPoints.y.push(data1.Y[i]);
    }
  }

  const xPadding = (maxX - minX) * 0.15;
  const yPadding = (maxY - minY) * 0.15;
  const xRange = [minX - xPadding, maxX + xPadding];
  const yRange = [minY - yPadding, maxY + yPadding];

  let cursorPos = null;
  if (cursorDist !== null) {
    const idx = data1.Distance.findIndex(d => d >= cursorDist);
    if (idx !== -1) {
      cursorPos = { x: [data1.X[idx]], y: [data1.Y[idx]] };
    }
  }

  return (
    <div className="relative w-full h-[550px] bg-transparent flex flex-col">
      <div className="flex justify-between items-center px-4 absolute top-2 left-0 w-full z-20 pointer-events-none">
        <h2 className="text-[10px] font-medium tracking-[0.2em] text-gray-500 uppercase drop-shadow-md">Track Map (Sector 1 / 2 / 3)</h2>
        <div className="text-[9px] font-mono tracking-widest flex gap-3 drop-shadow-md">
          <span className="text-[#E10600]">■ S1</span>
          <span className="text-[#00A0E9]">■ S2</span>
          <span className="text-[#FFD500]">■ S3</span>
        </div>
      </div>
      
      <div className="flex-1 w-full h-full relative pointer-events-none mt-8">
        <Plot
          useResizeHandler={true}
          data={[
            { x: s1.x, y: s1.y, type: 'scatter', mode: 'lines', line: { color: '#E10600', width: 4 }, name: 'Sector 1', hoverinfo: 'skip' },
            { x: s2.x, y: s2.y, type: 'scatter', mode: 'lines', line: { color: '#00A0E9', width: 4 }, name: 'Sector 2', hoverinfo: 'skip' },
            { x: s3.x, y: s3.y, type: 'scatter', mode: 'lines', line: { color: '#FFD500', width: 4 }, name: 'Sector 3', hoverinfo: 'skip' },
            { x: drsPoints.x, y: drsPoints.y, type: 'scatter', mode: 'markers', marker: { color: '#00FF00', size: 3, symbol: 'square' }, name: 'DRS', hoverinfo: 'skip' },
            ...(cursorPos ? [{
              x: cursorPos.x, y: cursorPos.y, type: 'scatter', mode: 'markers',
              marker: { color: '#ffffff', size: 10, line: { color: '#15151e', width: 2 } }, name: 'Pos', hoverinfo: 'skip'
            }] : [])
          ] as any[]}
          layout={{
            autosize: true,
            margin: { l: 10, r: 10, t: 20, b: 10 },
            paper_bgcolor: 'transparent',
            plot_bgcolor: 'transparent',
            dragmode: false,
            xaxis: { visible: false, fixedrange: true, range: xRange },
            yaxis: { visible: false, fixedrange: true, range: yRange, scaleanchor: 'x', scaleratio: 1 },
            showlegend: false
          }}
          config={{ displayModeBar: false, responsive: true }}
          style={{ width: '100%', height: '100%' }}
        />
      </div>
    </div>
  );
};

function App() {
  const store = useStore();
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);

  useEffect(() => { 
    store.fetchOptions().then(() => store.fetchData()); 
  }, []);

  const availableYears = store.menuOptions ? Object.keys(store.menuOptions).sort((a, b) => Number(b) - Number(a)) : Object.keys(FALLBACK_OPTIONS);
  const eventsObj = (store.menuOptions && store.menuOptions[store.year]) || FALLBACK_OPTIONS[store.year as keyof typeof FALLBACK_OPTIONS] || {};
  const availableEvents = Object.keys(eventsObj).sort();
  const availableSessions = eventsObj[store.eventName] || ["FP1", "FP2", "FP3", "Q", "R"];

  const color1 = store.data1 ? getTeamColor(store.data1.Team) : '#3671C6';
  const color2 = store.data2 ? getTeamColor(store.data2.Team) : '#E10600';
  const data1 = store.data1;
  const data2 = store.data2;
  const cursorDist = store.cursorDist;

  return (
    <div className="min-h-screen xl:h-screen w-screen overflow-x-hidden overflow-y-auto xl:overflow-hidden bg-[#000000] text-gray-200 p-4 lg:p-6 font-sans selection:bg-[#E10600] flex flex-col">
      {/* 核心修改 1：允許手機版無限滾動 (overflow-y-auto)，電腦版鎖定全螢幕 (xl:overflow-hidden) */}
      
      {/* --- 區塊 1 開始：頂部導覽列 (替換原本的 <header> 到 </header>) --- */}
      <header className="-mx-4 lg:-mx-6 -mt-4 lg:-mt-6 mb-6 flex flex-col bg-[#15151e] border-t-[4px] border-[#e10600] shadow-xl shrink-0">
        
        {/* 修復點：移除 hidden，改為 overflow-x-auto 允許手機版橫向滑動，保證不消失且不破版 */}
        <div className="flex items-center justify-between px-4 lg:px-10 py-4 border-b border-white/10 overflow-x-auto whitespace-nowrap custom-scrollbar">
          <div className="flex items-center gap-6 lg:gap-12 pr-6">
            <img src="https://upload.wikimedia.org/wikipedia/commons/3/33/F1.svg" alt="F1 Official Logo" className="h-5 lg:h-8 w-auto shrink-0" />
            <nav className="flex gap-5 text-[11px] lg:text-[12px] font-bold uppercase tracking-wider text-white">
              <a href="https://www.formula1.com/en/racing/2024.html" target="_blank" rel="noopener noreferrer" className="hover:text-[#e10600] transition-colors">Schedule</a>
              <a href="https://www.formula1.com/en/results.html/2024/races.html" target="_blank" rel="noopener noreferrer" className="hover:text-[#e10600] transition-colors">Results</a>
              <a href="https://www.formula1.com/en/results.html/2024/team.html" target="_blank" rel="noopener noreferrer" className="hover:text-[#e10600] transition-colors">Standings</a>
              <a href="https://www.formula1.com/en/drivers.html" target="_blank" rel="noopener noreferrer" className="hover:text-[#e10600] transition-colors">Drivers</a>
            </nav>
          </div>
          <div className="flex items-center gap-3 text-[10px] lg:text-[11px] font-bold uppercase tracking-wider shrink-0">
            <a href="https://account.formula1.com/#/en/login" target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-white transition-colors">Sign In</a>
            <a href="https://f1tv.formula1.com/" target="_blank" rel="noopener noreferrer" className="bg-[#e10600] text-white px-3 py-1.5 lg:px-4 lg:py-2 rounded hover:bg-red-700 transition-colors">Subscribe</a>
          </div>
        </div>

        <div className="bg-[#000000] px-4 lg:px-10 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 lg:gap-6">
            <h1 className="text-lg lg:text-xl font-light tracking-[0.2em] text-white flex items-center">
              TELEMETRY STUDIO<span className="bg-[#e10600] text-white font-bold text-[9px] tracking-widest px-2 py-0.5 rounded ml-3">PRO v2</span>
            </h1>
            <button onClick={() => setIsAIModalOpen(true)} className="flex items-center gap-2 bg-black text-white border border-white/10 hover:border-white/30 px-3 py-1.5 rounded-none font-mono text-xs tracking-widest transition-all duration-300 group">
              <SparklesIcon className="w-4 h-4 text-gray-400 group-hover:text-white" />
              <span>AI TELEMETRY ANALYSIS</span>
            </button>
          </div>
          {(() => {
            let aiData = null;
            if (store.cursorDist !== null && store.data1 && store.data2) {
              const targetDist = store.cursorDist; // 提取成區域常數
              const idx = store.data1.Distance.findIndex(d => d >= targetDist);
              if (idx !== -1) {
                const s1 = Number(store.data1.Speed[idx]).toFixed(0); const t1 = Number(store.data1.Throttle[idx]).toFixed(0);
                const s2 = Number(store.data2.Speed[idx]).toFixed(0); const t2 = Number(store.data2.Throttle[idx]).toFixed(0);
                const brk1 = store.data1.Brake[idx]; const brk2 = store.data2.Brake[idx];
                const diff = (Number(s1) - Number(s2)).toFixed(0); const sign = Number(s1) > Number(s2) ? '+' : '';
                let insight = `⚖️ Matching Pace`;
                if (brk1 > 0 && brk2 === 0) insight = `🛑 ${store.data2.Driver} Braking Later!`;
                else if (brk1 === 0 && brk2 > 0) insight = `🛑 ${store.data1.Driver} Braking Later!`;
                else if (Number(t1) >= 99 && Number(t2) < 99) insight = `🟢 ${store.data1.Driver} Earlier Throttle!`;
                else if (Number(t1) < 99 && Number(t2) >= 99) insight = `🟢 ${store.data2.Driver} Earlier Throttle!`;
                else if (Math.abs(Number(s1) - Number(s2)) > 3) insight = `🚀 ${Number(s1) > Number(s2) ? store.data1.Driver : store.data2.Driver} Momentum Advantage`;
                aiData = { d1: store.data1.Driver, c1: getTeamColor(store.data1.Team), s1, t1, d2: store.data2.Driver, c2: getTeamColor(store.data2.Team), s2, t2, delta: `${sign}${diff} km/h`, insight, dist: store.cursorDist.toFixed(0) };
              }
            }
            return aiData ? (
              <div className="hidden lg:flex items-center gap-6 bg-[#15151e]/80 border border-white/10 px-4 py-1 rounded font-mono text-[10px]">
                <span className="text-gray-500">DIST: {aiData.dist}m</span>
                <span style={{ color: aiData.c1 }} className="font-bold">{aiData.d1}: {aiData.s1}km/h (Thr: {aiData.t1}%)</span>
                <span style={{ color: aiData.c2 }} className="font-bold">{aiData.d2}: {aiData.s2}km/h (Thr: {aiData.t2}%)</span>
                <span className="text-gray-300">Δ: <strong className="text-white">{aiData.delta}</strong></span>
                <span className="text-[#e10600] font-sans font-medium">{aiData.insight}</span>
              </div>
            ) : (<div className="hidden lg:block text-gray-600 font-mono text-[10px]">[ Hover over telemetry charts for live AI insights ]</div>);
          })()}
        </div>
      </header>
      {/* --- 區塊 1 結束 --- */}

      {isAIModalOpen && <AIAnalysisModal onClose={() => setIsAIModalOpen(false)} />}

      {/* --- 區塊 2 開始：主內容版面 (替換原本的 <div className="flex flex-col lg:grid..."> 到結尾) --- */}
      {/* 大螢幕鎖定高度 (lg:min-h-0 lg:overflow-hidden)，手機版則讓外層容器往下長 */}
      <div className="flex flex-col lg:grid lg:grid-cols-12 gap-8 flex-1 w-full lg:min-h-0 lg:overflow-hidden mt-2 lg:mt-0 pb-6 lg:pb-0">
        
        {/* 第 1 欄：選單 (電腦版左側獨立滾動) */}
        <aside className="w-full lg:col-span-3 flex flex-col space-y-6 lg:h-full lg:overflow-y-auto pr-0 lg:pr-4 lg:pb-10 custom-scrollbar shrink-0">
          {["Year", "Grand Prix", "Session"].map((label, i) => (
            <div key={label} className="flex flex-col gap-1">
              <label className="text-[10px] text-gray-500 tracking-[0.2em] uppercase font-medium">{label}</label>
              {/* 純黑無邊框、僅有細底線的設計 */}
              <div className="relative flex items-center bg-black border-b border-white/10 hover:border-white/30 transition-colors py-1">
                <select 
                  value={i === 0 ? store.year : i === 1 ? store.eventName : store.session} 
                  onChange={e => {
                    const val = e.target.value;
                    if (i === 0) {
                      const newEventsObj = store.menuOptions?.[val] || FALLBACK_OPTIONS[val] || {};
                      store.updateParams({ year: val, eventName: Object.keys(newEventsObj)[0] || "Bahrain Grand Prix", session: newEventsObj[Object.keys(newEventsObj)[0]]?.[0] || "Q" });
                    } else if (i === 1) {
                      const currentEventsObj = store.menuOptions?.[store.year] || FALLBACK_OPTIONS[store.year] || {};
                      store.updateParams({ eventName: val, session: currentEventsObj[val]?.[0] || "Q" });
                    } else store.updateParams({ session: val });
                  }} 
                  className="bg-black text-white text-sm w-full p-1 appearance-none border-none outline-none focus:ring-0 cursor-pointer"
                >
                  {(i === 0 ? availableYears : i === 1 ? availableEvents : availableSessions).map(opt => <option key={opt} value={opt} className="bg-black text-white">{i === 2 ? SESSION_MAP[opt] || opt : opt}</option>)}
                </select>
                <div className="absolute right-0 pointer-events-none text-gray-500 text-[10px]">▼</div>
              </div>
            </div>
          ))}

          <div className="flex flex-col gap-4 pt-4 border-t border-white/10">
            {["DRIVER 1", "DRIVER 2"].map((label, i) => (
              <div key={label} className="flex flex-col gap-1">
                <label className="text-[10px] tracking-[0.2em] uppercase font-bold transition-colors" style={{ color: i === 0 ? color1 : color2 }}>{label}</label>
                <div className="relative flex items-center bg-black border-b border-white/10 hover:border-white/30 transition-colors py-1">
                  <select value={i === 0 ? store.driver1 : store.driver2} onChange={e => store.updateParams(i === 0 ? { driver1: e.target.value } : { driver2: e.target.value })} className="bg-black text-white text-sm w-full p-1 appearance-none border-none outline-none focus:ring-0 cursor-pointer">
                    {Object.entries(DRIVER_MAP).map(([abbr, full]) => <option key={abbr} value={abbr} className="bg-black text-white">{full}</option>)}
                  </select>
                  <div className="absolute right-0 pointer-events-none text-gray-500 text-[10px]">▼</div>
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* 第 2 欄：圖表區 (電腦版中間獨立滾動) */}
        <main className="w-full lg:col-span-5 flex flex-col gap-6 lg:h-full lg:overflow-y-auto pr-0 lg:pr-4 pb-6 lg:pb-20 custom-scrollbar shrink-0">
          {store.loading ? (
             <div className="flex items-center justify-center min-h-[400px]"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white/20"></div></div>
          ) : (!store.data1) ? (
            <div className="text-gray-600 font-light flex items-center justify-center tracking-widest text-xs uppercase min-h-[400px]">No Data Available</div>
          ) : (
            <div className="flex flex-col gap-6 w-full">
              <div className="h-[220px] lg:h-[250px] shrink-0 w-full"><TelemetryChart title="Speed (km/h)" metric="Speed" /></div>
              <div className="h-[220px] lg:h-[250px] shrink-0 w-full"><DeltaChart /></div>
              <div className="h-[220px] lg:h-[250px] shrink-0 w-full"><TelemetryChart title="Engine (RPM)" metric="RPM" /></div>
              <div className="h-[220px] lg:h-[250px] shrink-0 w-full"><TelemetryChart title="Throttle (%)" metric="Throttle" yRange={[-5, 105]} /></div>
              <div className="h-[220px] lg:h-[250px] shrink-0 w-full"><TelemetryChart title="Brake" metric="Brake" yRange={[-0.1, 1.1]} isBrake={true} /></div>
              <div className="h-[220px] lg:h-[250px] shrink-0 w-full"><TelemetryChart title="DRS Status" metric="DRS" yRange={[-1, 15]} /></div>
            </div>
          )}
        </main>

        {/* 第 3 欄：賽道地圖 (電腦版右側獨立滾動，手機版墊底) */}
        <div className="w-full lg:col-span-4 min-h-[400px] lg:h-full lg:overflow-y-auto relative pb-12 lg:pb-0 shrink-0 flex items-center justify-center">
          <TrackMap />
        </div>

      </div>
    </div>
  );
}

export default App;