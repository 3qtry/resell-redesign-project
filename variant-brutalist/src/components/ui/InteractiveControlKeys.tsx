import React, { useEffect, useState } from 'react';

interface InteractiveControlKeysProps {
  externalPressedKey?: 'ctrl' | 'cmd' | null;
}

export const InteractiveControlKeys: React.FC<InteractiveControlKeysProps> = ({
  externalPressedKey = null,
}) => {
  const [manualKey, setManualKey] = useState<'ctrl' | 'cmd' | null>(null);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key === 'Control') {
        setManualKey('ctrl');
      } else if (e.key === 'Meta' || e.key === 'Alt') {
        setManualKey('cmd');
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Control' || e.key === 'Meta' || e.key === 'Alt') {
        setManualKey(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const activeKey = manualKey ?? externalPressedKey;
  const isCtrlDown = activeKey === 'ctrl';
  const isCmdDown = activeKey === 'cmd';

  return (
    <div
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        setTilt({ rx: -ny * 8, ry: nx * 8 });
      }}
      onMouseLeave={() => {
        setTilt({ rx: 0, ry: 0 });
        setManualKey(null);
      }}
      style={{ contain: 'layout paint', isolation: 'isolate' }}
      className="relative w-64 sm:w-72 aspect-square mx-auto select-none"
    >
      <div
        className="relative h-full w-full transition-transform duration-200 ease-out"
        style={{
          willChange: 'transform',
          transform: `perspective(700px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        <img
          src={`${import.meta.env.BASE_URL}assets/3d/command-keycap-sq.png`}
          alt="3D Command Keycap"
          draggable={false}
          className="pointer-events-none absolute inset-0 z-10 h-full w-full object-contain transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] drop-shadow-[0_20px_28px_rgba(0,0,0,0.88)]"
          style={{
            willChange: 'transform',
            transform: isCmdDown ? 'translate3d(2px, 10px, 0)' : 'translate3d(0, -2px, 0)',
          }}
        />
        <img
          src={`${import.meta.env.BASE_URL}assets/3d/control-keycap-l.png`}
          alt="3D Control Keycap"
          draggable={false}
          className="pointer-events-none absolute inset-0 z-20 h-full w-full object-contain transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] drop-shadow-[0_24px_32px_rgba(0,0,0,0.92)]"
          style={{
            willChange: 'transform',
            filter: 'var(--accent-keycap-filter, none)',
            transform: isCtrlDown ? 'translate3d(2px, 10px, 0)' : 'translate3d(0, 0, 0)',
          }}
        />

        <button
          type="button"
          aria-label="Нажать клавишу Command"
          onClick={() => {
            setManualKey('cmd');
            window.setTimeout(() => setManualKey(null), 220);
          }}
          className="absolute right-[18%] top-[8%] z-30 h-[36%] w-[38%] cursor-pointer focus:outline-none"
        />
        <button
          type="button"
          aria-label="Нажать клавишу Control"
          onClick={() => {
            setManualKey('ctrl');
            window.setTimeout(() => setManualKey(null), 220);
          }}
          className="absolute left-[10%] bottom-[10%] z-30 h-[62%] w-[76%] cursor-pointer focus:outline-none"
          style={{ clipPath: 'polygon(0% 0%, 52% 0%, 52% 45%, 100% 45%, 100% 100%, 0% 100%)' }}
        />
      </div>

      <div className="mt-1 flex items-center justify-between border border-line bg-surface-void px-3 py-1 font-tech-mono text-[10px] text-gray-400">
        <span>ACTUATOR :: {activeKey ? activeKey.toUpperCase() : 'READY'}</span>
        <span className="text-accent-text">[CLICK / CTRL]</span>
      </div>
    </div>
  );
};
