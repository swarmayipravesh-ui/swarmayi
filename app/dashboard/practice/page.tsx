'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  saveRiyaazSession,
  getTodayTotalMinutes,
  getStudentTarget,
  getWeekRiyaaz,
  getTodayRiyaaz,
  type RiyaazSession,
} from '@/lib/store';
import { getCurrentUser } from '@/lib/auth';
import styles from './page.module.css';

// ─── Tanpura Synthesizer ───────────────────────────────────────────────────────
const PITCH_FREQS: Record<string, number> = {
  'C': 261.63, 'C#': 277.18, 'D': 293.66, 'D#': 311.13,
  'E': 329.63, 'F': 349.23, 'F#': 369.99, 'G': 392.00,
};

let audioCtx: AudioContext | null = null;
let tanpuraInterval: any = null;

function pluckString(ctx: AudioContext, freq: number, detune: number, vol: number) {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(vol * 0.28, ctx.currentTime + 0.06);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 3.2);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(900, ctx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 2.2);

  const o1 = ctx.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = freq; o1.detune.value = detune;
  const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = freq; o2.detune.value = detune + 4;
  const o3 = ctx.createOscillator(); o3.type = 'triangle'; o3.frequency.value = freq * 2; o3.detune.value = detune - 2;

  const g1 = ctx.createGain(); g1.gain.value = 0.07;
  const g2 = ctx.createGain(); g2.gain.value = 0.22;
  const g3 = ctx.createGain(); g3.gain.value = 0.05;

  o1.connect(g1).connect(filter);
  o2.connect(g2).connect(filter);
  o3.connect(g3).connect(filter);
  filter.connect(gain).connect(ctx.destination);

  [o1, o2, o3].forEach(o => { o.start(ctx.currentTime); o.stop(ctx.currentTime + 3.5); });
}

function startTanpura(pitch: string, vol: number) {
  stopTanpura();
  const AC = window.AudioContext || (window as any).webkitAudioContext;
  audioCtx = new AC();
  const base = PITCH_FREQS[pitch] || 277.18;
  let idx = 0;
  const freqs = [base * 0.75, base, base, base * 0.5];
  const detunes = [0, -2, 3, 0];
  const play = () => {
    if (!audioCtx) return;
    pluckString(audioCtx, freqs[idx], detunes[idx], vol);
    idx = (idx + 1) % 4;
  };
  play();
  tanpuraInterval = setInterval(play, 1000);
}

function stopTanpura() {
  if (tanpuraInterval) { clearInterval(tanpuraInterval); tanpuraInterval = null; }
  if (audioCtx) { audioCtx.close().catch(() => {}); audioCtx = null; }
}

// ─── Component ────────────────────────────────────────────────────────────────
const SWARS = ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni'];

export default function PracticeRoom() {
  // ── Riyaaz Timer State ──
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0); // seconds
  const [sessionStart, setSessionStart] = useState<string | null>(null);
  const [todayMins, setTodayMins] = useState(0);
  const [dailyTarget, setDailyTarget] = useState(60);
  const [weekData, setWeekData] = useState<{ day: string; minutes: number }[]>([]);
  const [sessions, setSessions] = useState<RiyaazSession[]>([]);
  const timerRef = useRef<any>(null);

  // ── Tanpura State ──
  const [tanpuraOn, setTanpuraOn] = useState(false);
  const [pitch, setPitch] = useState('C#');
  const [tanpuraVol, setTanpuraVol] = useState(65);

  // ── Rhythm State ──
  const [taal, setTaal] = useState('Teental (16 Beats)');
  const [tempo, setTempo] = useState(120);

  // ── Pitch Detector State ──
  const [activeSwar, setActiveSwar] = useState('—');
  const [centsOff, setCentsOff] = useState(0);

  // Canvas ref
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [studentId, setStudentId] = useState(1);
  const [studentName, setStudentName] = useState('');

  // Load data on mount
  const refreshData = useCallback((sId: number) => {
    setTodayMins(getTodayTotalMinutes(sId));
    setDailyTarget(getStudentTarget(sId));
    setWeekData(getWeekRiyaaz(sId));
    setSessions(getTodayRiyaaz(sId).reverse());
  }, []);

  useEffect(() => {
    const user = getCurrentUser();
    let sId = 1;
    if (user) {
      const parsed = parseInt(user.id);
      sId = isNaN(parsed) ? 1 : parsed;
      setStudentId(sId);
      setStudentName(user.name);
    }
    refreshData(sId);
  }, [refreshData]);

  // Timer tick
  useEffect(() => {
    if (running) {
      timerRef.current = setInterval(() => setElapsed(p => p + 1), 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [running]);

  // Pitch detector simulation (only when running)
  useEffect(() => {
    if (!running) { setActiveSwar('—'); return; }
    const iv = setInterval(() => {
      setActiveSwar(SWARS[Math.floor(Math.random() * SWARS.length)]);
      setCentsOff(Math.floor(Math.random() * 21) - 10);
    }, 2400);
    return () => clearInterval(iv);
  }, [running]);

  // Canvas waveform
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let animId: number;
    let phase = 0;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = running ? '#e4891e' : '#b09070';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let x = 0; x < canvas.width; x++) {
        const amp = running ? 22 : 3;
        const y = canvas.height / 2
          + Math.sin(x * 0.022 + phase) * amp
          + Math.sin(x * 0.05 + phase * 2) * (amp * 0.3);
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
      phase += running ? 0.09 : 0.015;
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(animId);
  }, [running]);

  // Tanpura audio control
  useEffect(() => {
    if (tanpuraOn) startTanpura(pitch, tanpuraVol / 100);
    else stopTanpura();
    return () => stopTanpura();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tanpuraOn, pitch]);

  // Handlers
  const handleToggle = () => {
    if (!running && !sessionStart) setSessionStart(new Date().toISOString());
    setRunning(r => !r);
  };

  const handleSave = () => {
    if (elapsed < 5) { alert('Riyaaz must be at least 5 seconds to save.'); return; }
    saveRiyaazSession({
      date: new Date().toISOString().split('T')[0],
      startTime: sessionStart || new Date().toISOString(),
      duration: elapsed,
      studentId: studentId,
      studentName: studentName,
    });
    setRunning(false);
    setElapsed(0);
    setSessionStart(null);
    refreshData(studentId);
  };

  const handleReset = () => {
    setRunning(false);
    setElapsed(0);
    setSessionStart(null);
  };

  // Helpers
  const fmt = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return [h > 0 ? String(h).padStart(2, '0') : null, String(m).padStart(2, '0'), String(sec).padStart(2, '0')].filter(Boolean).join(':');
  };

  const pct = Math.min(Math.round((todayMins / Math.max(dailyTarget, 1)) * 100), 100);
  const R = 50, SW = 8;
  const circ = 2 * Math.PI * R;
  const offset = circ - (pct / 100) * circ;
  const maxBar = Math.max(...weekData.map(w => w.minutes), dailyTarget, 1);

  return (
    <div className={styles.practiceRoom}>
      {/* Header */}
      <div className={styles.header}>
        <h1 className={styles.title}>Practice Room (Riyaz) 🎵</h1>
        <div className={styles.statusBadge}>
          <span className={`${styles.statusDot} ${running ? styles.statusDotActive : ''}`} />
          {running ? 'Riyaz Session Active' : 'Standby'}
        </div>
      </div>

      {/* Main Grid */}
      <div className={styles.layoutGrid}>
        {/* Left – Timer + Waveform */}
        <div className={styles.visualizerCard}>
          <div className={styles.visualizerHeader}>
            <span className={styles.panelLabel}>AI Riyaz Coach — Live Session</span>
            <span className={styles.coachStatus}>Realtime Analysis</span>
          </div>

          {/* Timer */}
          <div className={styles.timerBlock}>
            <div className={styles.timerDigits}>{fmt(elapsed)}</div>
            <div className={styles.timerLabel}>Current Session Duration</div>
            <div className={styles.timerBtns}>
              <button
                onClick={handleToggle}
                className={`${styles.timerBtn} ${running ? styles.pauseBtn : styles.startBtn}`}
              >
                {running ? '⏸ Pause' : elapsed > 0 ? '▶ Resume' : '▶ Start Riyaz'}
              </button>
              {elapsed > 0 && (
                <>
                  <button onClick={handleSave} className={styles.saveBtn}>⏹ Save Session</button>
                  <button onClick={handleReset} className={styles.resetBtn}>✕ Discard</button>
                </>
              )}
            </div>
          </div>

          {/* Pitch Detector */}
          <div className={styles.pitchDisplay}>
            <div className={styles.swarBox}>
              <span className={styles.swarValue}>{activeSwar}</span>
              <span className={styles.swarLabel}>Detected Swar</span>
            </div>
            <div className={styles.tunerMeter}>
              <span className={styles.tunerValue}>
                {running ? (centsOff === 0 ? '✓ Perfect Tune' : `${centsOff > 0 ? '+' : ''}${centsOff} cents`) : 'Sing or play to detect pitch'}
              </span>
              <div className={styles.meterTrack}>
                <div className={styles.meterPointer} style={{ left: running ? `calc(50% + ${centsOff * 4}%)` : '50%' }} />
              </div>
              <div className={styles.meterLabels}><span>♭ Flat</span><span>In Tune</span><span>Sharp ♯</span></div>
            </div>
          </div>

          {/* Waveform */}
          <canvas ref={canvasRef} width={600} height={80} className={styles.canvas} />
        </div>

        {/* Right – Controls */}
        <div className={styles.controlsPanel}>
          {/* Virtual Tanpura */}
          <div className={styles.controlSection}>
            <div className={styles.sectionHeaderFlex}>
              <h2 className={styles.sectionTitle}>🎵 Virtual Tanpura</h2>
              <button
                className={`${styles.tanpuraBtn} ${tanpuraOn ? styles.tanpuraBtnOn : ''}`}
                onClick={() => setTanpuraOn(v => !v)}
              >
                {tanpuraOn ? '🔊 On' : '🔈 Off'}
              </button>
            </div>
            <div className={styles.pitchSelector}>
              {Object.keys(PITCH_FREQS).map(p => (
                <button
                  key={p}
                  className={`${styles.pitchBtn} ${pitch === p ? styles.pitchBtnActive : ''}`}
                  onClick={() => setPitch(p)}
                >
                  {p}
                </button>
              ))}
            </div>
            <div className={styles.settingRow}>
              <span>Volume</span>
              <span className={styles.bpmVal}>{tanpuraVol}%</span>
            </div>
            <input
              type="range" min={0} max={100} value={tanpuraVol}
              onChange={e => { const v = Number(e.target.value); setTanpuraVol(v); if (tanpuraOn) { stopTanpura(); startTanpura(pitch, v / 100); } }}
              className={styles.slider}
            />
          </div>

          {/* Tabla / Rhythm */}
          <div className={styles.controlSection}>
            <h2 className={styles.sectionTitle}>🥁 Tabla & Rhythm</h2>
            <div className={styles.selectGroup}>
              <label className={styles.selectLabel}>Select Taal</label>
              <select className={styles.select} value={taal} onChange={e => setTaal(e.target.value)}>
                <option>Teental (16 Beats)</option>
                <option>Keherwa (8 Beats)</option>
                <option>Dadra (6 Beats)</option>
                <option>Rupak (7 Beats)</option>
                <option>Jhaptaal (10 Beats)</option>
              </select>
            </div>
            <div className={styles.settingRow}>
              <span>Tempo (BPM)</span>
              <span className={styles.bpmVal}>{tempo} BPM</span>
            </div>
            <input type="range" min={40} max={240} value={tempo} onChange={e => setTempo(Number(e.target.value))} className={styles.slider} />
          </div>
        </div>
      </div>

      {/* Progress Section */}
      <div className={styles.progressSection}>
        {/* Circular Progress Ring */}
        <div className={styles.ringCard}>
          <div className={styles.ringTitle}>Daily Goal Progress</div>
          <div className={styles.ringWrap}>
            <svg viewBox="0 0 120 120" className={styles.svgRing}>
              <circle cx={60} cy={60} r={R} strokeWidth={SW} className={styles.ringTrack} />
              <circle
                cx={60} cy={60} r={R} strokeWidth={SW}
                strokeDasharray={circ} strokeDashoffset={offset}
                className={styles.ringFill}
                transform="rotate(-90 60 60)"
              />
            </svg>
            <div className={styles.ringCenter}>
              <div className={styles.ringPct}>{pct}%</div>
              <div className={styles.ringDetail}>{todayMins}m / {dailyTarget}m</div>
            </div>
          </div>
          <p className={styles.ringNote}>
            {pct >= 100
              ? '🌟 Target achieved! Excellent practice!'
              : `${Math.max(dailyTarget - todayMins, 0)} more minutes to reach today's goal`}
          </p>
        </div>

        {/* Weekly Bar Chart */}
        <div className={styles.chartCard}>
          <div className={styles.ringTitle}>Weekly Riyaz (last 7 days)</div>
          <div className={styles.weekBars}>
            {weekData.map((d, i) => (
              <div key={i} className={styles.barCol}>
                <span className={styles.barVal}>{d.minutes > 0 ? `${d.minutes}m` : '—'}</span>
                <div className={styles.barTrack}>
                  <div
                    className={`${styles.barFill} ${d.minutes >= dailyTarget ? styles.barFillDone : ''}`}
                    style={{ height: `${Math.min((d.minutes / maxBar) * 100, 100)}%` }}
                  />
                </div>
                <span className={styles.barLabel}>{d.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Today's Sessions Log */}
        <div className={styles.sessionsCard}>
          <div className={styles.ringTitle}>Today's Sessions</div>
          {sessions.length === 0
            ? <p className={styles.emptyText}>No sessions recorded yet. Start your Riyaz above! 🎵</p>
            : sessions.map((s, i) => (
              <div key={s.id} className={styles.sessionRow}>
                <span className={styles.sessionNum}>Session #{i + 1}</span>
                <span className={styles.sessionTime}>
                  {new Date(s.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                <span className={styles.sessionDur}>
                  {Math.floor(s.duration / 60)}m {s.duration % 60}s
                </span>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  );
}
