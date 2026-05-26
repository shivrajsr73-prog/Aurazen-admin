import { motion } from 'framer-motion';
import { AlertTriangle, ArrowLeft, Home, RadioTower, ScanLine } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const particlePositions = [
  ['8%', '18%', '0s'],
  ['15%', '72%', '1.4s'],
  ['26%', '35%', '2.8s'],
  ['39%', '82%', '0.7s'],
  ['54%', '16%', '3.2s'],
  ['68%', '64%', '1.9s'],
  ['76%', '28%', '4.1s'],
  ['88%', '78%', '2.3s'],
  ['92%', '42%', '0.4s'],
  ['47%', '48%', '3.8s'],
  ['31%', '12%', '2.1s'],
  ['63%', '88%', '1.1s'],
];

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <main className="relative min-h-screen overflow-hidden bg-dark-950 text-white">
      <div className="cyber-grid" aria-hidden="true" />
      <div className="cyber-scan" aria-hidden="true" />
      <div className="cyber-orbit cyber-orbit-left" aria-hidden="true" />
      <div className="cyber-orbit cyber-orbit-right" aria-hidden="true" />

      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        {particlePositions.map(([left, top, delay], index) => (
          <span
            key={index}
            className="cyber-particle"
            style={{ left, top, animationDelay: delay }}
          />
        ))}
      </div>

      <section className="relative z-10 flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
          className="relative w-full max-w-5xl"
        >
          <div className="absolute -left-2 top-10 hidden h-28 w-28 border-l border-t border-brand-cyan/40 lg:block" />
          <div className="absolute -right-2 bottom-10 hidden h-28 w-28 border-b border-r border-brand-purple/40 lg:block" />

          <div className="relative overflow-hidden rounded-[1.75rem] border border-brand-cyan/20 bg-dark-800/80 px-5 py-8 text-center shadow-[0_0_70px_rgba(var(--accent-cyan-rgb),0.1)] backdrop-blur-2xl sm:px-10 sm:py-12 md:px-14">
            <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
            <div className="absolute inset-x-10 bottom-0 h-px bg-gradient-to-r from-transparent via-brand-purple/80 to-transparent" />

            <div className="mb-7 flex flex-wrap items-center justify-center gap-3 text-[10px] font-black uppercase tracking-[0.28em] text-brand-cyan">
              <span className="flex items-center gap-2 rounded-full border border-brand-cyan/20 bg-brand-cyan/10 px-4 py-2 shadow-[0_0_24px_rgba(var(--accent-cyan-rgb),0.1)]">
                <RadioTower size={14} />
                AURAX ADMIN
              </span>
              <span className="flex items-center gap-2 rounded-full border border-brand-purple/20 bg-brand-purple/10 px-4 py-2 text-brand-purple/80">
                <ScanLine size={14} />
                Module Trace Failed
              </span>
            </div>

            <div className="grid gap-8 lg:grid-cols-[1fr_auto_1fr] lg:items-center">
              <div className="hidden text-left lg:block">
                <div className="hud-panel">
                  <p className="hud-label">Route Scanner</p>
                  <div className="mt-5 space-y-3">
                    <span className="hud-line w-10/12" />
                    <span className="hud-line w-7/12" />
                    <span className="hud-line w-9/12" />
                  </div>
                  <div className="mt-7 flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.25em] text-brand-purple">
                    <AlertTriangle size={16} />
                    Broken Link
                  </div>
                </div>
              </div>

              <div className="mx-auto max-w-2xl">
                <div className="relative inline-block">
                  <h1 className="glitch-title text-8xl font-black leading-none text-brand-cyan sm:text-9xl md:text-[10rem]" data-text="404">
                    404
                  </h1>
                  <div className="absolute -bottom-3 left-1/2 h-1 w-4/5 -translate-x-1/2 rounded-full bg-brand-cyan/80 blur-md" />
                </div>

                <div className="mt-10 space-y-4">
                  <div className="mx-auto flex w-fit items-center gap-3 rounded-xl border border-brand-purple/20 bg-brand-purple/10 px-4 py-2 text-brand-purple shadow-[0_0_22px_rgba(var(--accent-purple-rgb),0.08)]">
                    <AlertTriangle size={18} />
                    <span className="text-[10px] font-black uppercase tracking-[0.22em]">
                      Error Signal 404
                    </span>
                  </div>
                  <h2 className="text-xl font-black uppercase tracking-[0.2em] text-white sm:text-2xl">
                    SORRY WORKER, THIS PAGE WAS NOT FOUND.
                  </h2>
                  <p className="mx-auto max-w-xl text-sm font-medium leading-7 text-gray-500 sm:text-base">
                    The system could not locate the requested module. Return to the control center and continue your mission.
                  </p>
                </div>

                <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="cyber-button cyber-button-ghost"
                  >
                    <ArrowLeft size={18} />
                    <span>Go Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/')}
                    className="cyber-button cyber-button-primary"
                  >
                    <Home size={18} />
                    <span>Dashboard Home</span>
                  </button>
                </div>
              </div>

              <div className="hidden text-left lg:block">
                <div className="hud-panel">
                  <p className="hud-label">System Status</p>
                  <div className="mt-5 grid grid-cols-3 gap-2">
                    <span className="h-12 border border-brand-cyan/20 bg-brand-cyan/10" />
                    <span className="h-12 border border-brand-cyan/20 bg-brand-cyan/5" />
                    <span className="h-12 border border-brand-purple/20 bg-brand-purple/10" />
                  </div>
                  <div className="mt-7 h-2 overflow-hidden rounded-full bg-dark-700">
                    <span className="block h-full w-2/3 rounded-full bg-gradient-to-r from-brand-cyan via-brand-cyan/80 to-brand-purple shadow-[0_0_18px_rgba(var(--accent-cyan-rgb),0.4)]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>
    </main>
  );
};

export default NotFound;
