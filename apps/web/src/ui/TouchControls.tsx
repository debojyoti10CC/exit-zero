import { useRef, useState } from "react";
import { touch } from "../game/touch";
import { hud } from "../game/hudStore";
import { sfx } from "../game/audio";

const STICK_R = 56;

/** Floating analog stick: appears where the left thumb lands. */
function Stick() {
  const [base, setBase] = useState<{ x: number; y: number } | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const id = useRef<number | null>(null);
  const origin = useRef({ x: 0, y: 0 });

  const move = (e: React.PointerEvent) => {
    if (e.pointerId !== id.current) return;
    let dx = e.clientX - origin.current.x;
    let dy = e.clientY - origin.current.y;
    const d = Math.hypot(dx, dy);
    if (d > STICK_R) {
      dx = (dx / d) * STICK_R;
      dy = (dy / d) * STICK_R;
    }
    setKnob({ x: dx, y: dy });
    const m = Math.min(1, d / STICK_R);
    // Small dead zone so a resting thumb doesn't drift.
    if (m < 0.18) touch.mx = touch.my = 0;
    else {
      touch.mx = (dx / STICK_R) * (m >= 0.6 ? 1 / m : 1);
      touch.my = (dy / STICK_R) * (m >= 0.6 ? 1 / m : 1);
    }
  };
  const end = (e: React.PointerEvent) => {
    if (e.pointerId !== id.current) return;
    id.current = null;
    touch.mx = touch.my = 0;
    setBase(null);
    setKnob({ x: 0, y: 0 });
  };

  return (
    <div
      className="tc-stick-zone"
      onPointerDown={(e) => {
        if (id.current !== null) return;
        sfx.ensure();
        id.current = e.pointerId;
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
        origin.current = { x: e.clientX, y: e.clientY };
        setBase({ x: e.clientX, y: e.clientY });
      }}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
    >
      {base ? (
        <div className="tc-stick" style={{ left: base.x, top: base.y }}>
          <div className="tc-knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
        </div>
      ) : (
        <div className="tc-stick idle">
          <div className="tc-knob" />
        </div>
      )}
    </div>
  );
}

function Btn({ cls, glyph, label, cd = 0, count, dim, onPress, onRelease }: {
  cls: string; glyph: string; label: string; cd?: number; count?: number; dim?: boolean; onPress: () => void; onRelease?: () => void;
}) {
  const [down, setDown] = useState(false);
  const up = () => {
    setDown(false);
    onRelease?.();
  };
  return (
    <button
      className={`tc-btn ${cls} ${down ? "down" : ""} ${dim ? "dim" : ""}`}
      onPointerDown={(e) => {
        e.preventDefault();
        sfx.ensure();
        (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
        setDown(true);
        navigator.vibrate?.(8);
        onPress();
      }}
      onPointerUp={up}
      onPointerCancel={up}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span className="g">{glyph}</span>
      <span className="l">{label}</span>
      {count !== undefined && <span className="c">{count}</span>}
      {cd > 0 && <span className="cd" style={{ height: `${Math.min(1, cd) * 100}%` }} />}
    </button>
  );
}

export function TouchControls({ cls, special, spec, dodge, potion, potions, onMap }: {
  cls: number; special: string; spec: number; dodge: number; potion: number; potions: number; onMap: () => void;
}) {
  const atk = cls === 1 ? "✦" : cls === 2 ? "🗡" : "⚔";
  const spc = cls === 0 ? "🛡" : cls === 1 ? "🔥" : "👁";
  return (
    <div className="tc pe">
      <Stick />
      <div className="tc-top">
        <Btn cls="sm" glyph="🎒" label="Pack" onPress={() => hud.set({ inventoryOpen: !hud.get().inventoryOpen })} />
        <Btn cls="sm" glyph="🗺" label="Map" onPress={onMap} />
        <Btn cls="sm" glyph="☰" label="Menu" onPress={() => touch.actions?.menu()} />
      </div>
      <div className="tc-pad">
        <Btn cls="atk" glyph={atk} label="Attack" onPress={() => (touch.attack = true)} onRelease={() => (touch.attack = false)} />
        <Btn cls="spc" glyph={spc} label={special} cd={spec} onPress={() => touch.actions?.special()} />
        <Btn cls="dge" glyph="💨" label="Dodge" cd={dodge} onPress={() => touch.actions?.dodge()} />
        <Btn cls="use" glyph="✋" label="Use" onPress={() => touch.actions?.interact()} />
        <Btn cls="pot" glyph="🧪" label="Potion" cd={potion} count={potions} dim={potions === 0} onPress={() => touch.actions?.potion()} />
      </div>
    </div>
  );
}
