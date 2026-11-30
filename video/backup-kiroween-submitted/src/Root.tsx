import React from "react";
import {
  Composition,
  Sequence,
  Audio,
  OffthreadVideo,
  Img,
  staticFile,
  useCurrentFrame,
  AbsoluteFill,
  interpolate,
  Easing,
} from "remotion";
import words from "./words.json";
const FPS = 25,
  GAP = 0.25;
const W: any = words;
const SCRIPT: Record<string, string> = {
  b1: "BackUp: Posture to Die For. A browser wellness coach for posture, breathing, and eye breaks. It runs locally: your camera video is processed in your browser, never uploaded. Built for the Kiroween hackathon's Frankenstein track.",
  b2: "Slouch, and the gauge moves from upright to drifting, and a cue tells you what to fix.",
  b3: "Keep slouching, and it goes red.",
  b4: "Sit back up, and it returns to looking good.",
  b7: "The Frankenstein stitching. MediaPipe Pose finds your landmarks in the browser. A JavaScript state machine tracks posture changes, filters brief slouches, and controls when to chime, speak, or reward a recovery. Recorded voice lines tell you what to fix.",
  b5: "Eye breaks arrive on their own after 20 minutes at the screen. You can also start one yourself from Take a break. Look 20 feet away for 20 seconds.",
  b6: "Another feature: guided breathing exercises. Tap Breathe with me for a one-minute guide. Now, how it's built.",
  b8: "Kiro helped structure the build, from eight specs to the reminder logic that pauses during breaks. Steering rules guide the architecture. Shared thresholds and camera frames that stay in your browser. A save hook is set up to run the tests.",
  b9: "Try it today, straight in your browser, free. What's spookier than back pain?",
};
const DUR: Record<string, number> = {
  b1: W.b1.dur,
  b2: W.b2.dur,
  b3: W.b3.dur,
  b4: W.b4.dur,
  b5: W.b5.dur,
  b6: W.b6.dur,
  b7: W.b7.dur,
  b8: W.b8.dur,
  b9: W.b9.dur,
};
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
function align(k: string) {
  const sw = SCRIPT[k].split(/\s+/);
  const aw = W[k].words as { w: string; s: number }[];
  const out: { w: string; s: number }[] = new Array(sw.length).fill(null);
  let j = 0;
  sw.forEach((w, i) => {
    const n = norm(w);
    for (let q = j; q < Math.min(aw.length, j + 4); q++) {
      if (norm(aw[q].w) === n) {
        out[i] = { w, s: aw[q].s };
        j = q + 1;
        return;
      }
    }
  });
  for (let i = 0; i < sw.length; i++) {
    if (!out[i]) {
      let a = i - 1;
      while (a >= 0 && !out[a]) a--;
      let b = i + 1;
      while (b < sw.length && !out[b]) b++;
      const ta = a >= 0 ? out[a].s : 0,
        tb = b < sw.length ? out[b].s : DUR[k];
      out[i] = { w: sw[i], s: ta + ((tb - ta) * (i - a)) / (b - a) };
    }
  }
  return out;
}
const Caption: React.FC<{ k: string }> = ({ k }) => {
  const f = useCurrentFrame() / FPS;
  const al = align(k);
  const ph: number[][] = [];
  let cur: number[] = [];
  al.forEach((x, i) => {
    cur.push(i);
    if (/[.,:;!?]$/.test(x.w) || cur.length >= 8) {
      ph.push(cur);
      cur = [];
    }
  });
  if (cur.length) ph.push(cur);
  let ci = -1;
  al.forEach((x, i) => {
    if (f >= x.s) ci = i;
  });
  const p = ph.find((g) => g.includes(Math.max(ci, 0))) || ph[0];
  return (
    <Bar fs={44}>
      {p.map((i) => (
        <span key={i} style={{ color: i === ci ? "#B0DDFF" : "#ffffff" }}>
          {al[i].w}{" "}
        </span>
      ))}
    </Bar>
  );
};
const Bar: React.FC<{ children?: React.ReactNode; foot?: string; fs?: number }> = ({ children, foot, fs }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      height: 142,
      background: "#070b14",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "0 80px",
    }}
  >
    <div
      style={{
        fontFamily: "Inter, Helvetica, Arial, sans-serif",
        fontSize: fs ?? 40,
        lineHeight: 1.3,
        color: "#ffffff",
        textAlign: "center",
        maxWidth: 1120,
      }}
    >
      {children}
    </div>
    {foot ? (
      <div
        style={{
          position: "absolute",
          bottom: 8,
          right: 16,
          fontSize: 15,
          color: "#6b7c96",
          fontFamily: "Inter, Arial, sans-serif",
        }}
      >
        {foot}
      </div>
    ) : null}
  </div>
);
const Foot: React.FC<{ src: string; from?: number; zoom?: React.ReactNode }> = ({ src, from = 0, zoom }) => (
  <div style={{ position: "absolute", left: 126, top: 0, width: 1028, height: 578, overflow: "hidden" }}>
    <div style={{ width: 1028, height: 578, transformOrigin: "88% 40%", transform: `scale(${zoom ?? 1})` }}>
      <OffthreadVideo
        src={staticFile(src)}
        startFrom={Math.round(from * FPS)}
        style={{ width: 1028, height: 578 }}
        muted
      />
    </div>
  </div>
);
const ease = Easing.bezier(0.4, 0, 0.2, 1);
const Opening: React.FC = () => {
  const f = useCurrentFrame() / FPS;
  const o = interpolate(f, [0.2, 0.7, 2.4, 3.0], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <Foot src="v/oall.mp4" />
      <div
        style={{
          position: "absolute",
          left: 126,
          top: 330,
          width: 1028,
          height: 248,
          background: "linear-gradient(0deg,rgba(7,11,20,0.92),rgba(7,11,20,0))",
          opacity: o,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 166,
          top: 440,
          opacity: o,
          fontFamily: "Inter, Arial, sans-serif",
          color: "#fff",
        }}
      >
        <div style={{ fontSize: 58, fontWeight: 800, letterSpacing: -1 }}>BackUp: Posture to Die For</div>
        <div style={{ fontSize: 28, color: "#cbd5e1", marginTop: 6 }}>
          A browser wellness coach &middot; By Ariel Anders
        </div>
      </div>
    </>
  );
};
const CUE_D = 15.6;
const Cue: React.FC = () => {
  const f = useCurrentFrame() / FPS;
  const z = interpolate(f, [3.6, 4.8, 14.7, 15.5], [1, 1.4, 1.4, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
  const skip = f >= 8.8 && f < 10.3;
  return (
    <>
      <Foot src="v/gC.mp4" zoom={z} />
      {skip ? (
        <div
          style={{
            position: "absolute",
            left: 146,
            top: 24,
            background: "rgba(7,11,20,0.82)",
            color: "#e8edf5",
            border: "2px solid #60a5fa",
            borderRadius: 10,
            padding: "6px 14px",
            fontFamily: "Inter, Arial, sans-serif",
            fontSize: 26,
            fontWeight: 700,
          }}
        >
          &#9193; 4x, skipping ahead 6 s
        </div>
      ) : null}
    </>
  );
};
const CueCaption: React.FC = () => {
  const f = useCurrentFrame() / FPS;
  return f < 6.0 ? (
    <Caption k="b2" />
  ) : f < 8.6 ? (
    <Sequence from={Math.round(6.0 * FPS)}>
      <Caption k="b3" />
    </Sequence>
  ) : f < 10.9 ? (
    <Bar />
  ) : (
    <Bar>
      <i style={{ color: "#bcd0ee" }}>Head forward. Tuck your chin and bring your ears back over your shoulders.</i>
    </Bar>
  );
};
const AppCap: React.FC<{ text: string }> = ({ text }) => (
  <Bar fs={40}>
    <span style={{ color: "#9fb3cf", fontSize: 26, fontWeight: 700, letterSpacing: 1 }}>APP VOICE &nbsp;</span>
    <i style={{ color: "#bcd0ee" }}>&ldquo;{text}&rdquo;</i>
  </Bar>
);
const EyeCap: React.FC = () => {
  const f = useCurrentFrame() / FPS;
  return f < 6.3 ? (
    <Caption k="b5" />
  ) : f < 6.9 ? (
    <Bar />
  ) : f < 9.9 ? (
    <AppCap text="Look at something 20 feet away for 20 seconds." />
  ) : f >= 14.9 && f < 16.6 ? (
    <AppCap text="Nice. Your eyes had a rest." />
  ) : (
    <Bar />
  );
};
const EyeChip: React.FC = () => {
  const f = useCurrentFrame() / FPS;
  return f >= 9.9 && f < 13.9 ? (
    <div
      style={{
        position: "absolute",
        left: 146,
        top: 24,
        background: "rgba(7,11,20,0.82)",
        color: "#e8edf5",
        border: "2px solid #60a5fa",
        borderRadius: 10,
        padding: "6px 14px",
        fontFamily: "Inter, Arial, sans-serif",
        fontSize: 26,
        fontWeight: 700,
      }}
    >
      &#9193; 4x, skipping ahead 16 s of the 20 s look-away
    </div>
  ) : null;
};
const Recover: React.FC = () => {
  const f = useCurrentFrame() / FPS;
  return (
    <div style={{ opacity: interpolate(f, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }) }}>
      <Foot src="v/gR.mp4" />
    </div>
  );
};
const Card: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      width: 1280,
      height: 578,
      background: "linear-gradient(135deg,#0b1220,#13203a)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      color: "#fff",
      fontFamily: "Inter, Arial, sans-serif",
    }}
  >
    {children}
  </div>
);
const fade = (t: number, at: number) =>
  interpolate(t, [at, at + 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const Tile: React.FC<{ t: number; at: number; label: string; children: React.ReactNode }> = ({
  t,
  at,
  label,
  children,
}) => (
  <div
    style={{
      opacity: fade(t, at),
      width: 340,
      height: 300,
      borderRadius: 18,
      border: "2px solid #60a5fa",
      background: "rgba(96,165,250,0.10)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 26,
      transform: `translateY(${(1 - fade(t, at)) * 14}px)`,
    }}
  >
    <div style={{ height: 130, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>
    <div style={{ fontSize: 26, color: "#dbe6f7", textAlign: "center", padding: "0 14px", lineHeight: 1.25 }}>
      {label}
    </div>
  </div>
);
const Stitch: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <Card>
      <div style={{ fontSize: 44, fontWeight: 800, marginBottom: 30, color: "#93c5fd", opacity: fade(t, 0.3) }}>
        A Frankenstein build
      </div>
      <div style={{ display: "flex", gap: 30, alignItems: "center" }}>
        <Tile t={t} at={2.1} label="finds your landmarks in the browser">
          <div style={{ background: "#fff", borderRadius: 12, padding: "14px 16px" }}>
            <Img src={staticFile("img/mediapipe.png")} style={{ width: 270, display: "block" }} />
          </div>
        </Tile>
        <span style={{ fontSize: 44, opacity: fade(t, 5.32) }}>&rarr;</span>
        <Tile t={t} at={5.62} label="state machine: tracks posture, times every reminder">
          <div
            style={{
              width: 120,
              height: 120,
              background: "#f7df1e",
              color: "#000",
              fontWeight: 800,
              fontSize: 60,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "flex-end",
              padding: 8,
              boxSizing: "border-box",
            }}
          >
            JS
          </div>
        </Tile>
        <span style={{ fontSize: 44, opacity: fade(t, 14.4) }}>&rarr;</span>
        <Tile t={t} at={14.7} label="recorded voice lines say the fix">
          <svg width="130" height="110" viewBox="0 0 130 110">
            <path d="M10 40h24l32-26v82L34 70H10z" fill="#93c5fd" />
            <path
              d="M80 36q18 19 0 38M94 24q30 31 0 62"
              stroke="#93c5fd"
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
            />
          </svg>
        </Tile>
      </div>
    </Card>
  );
};
const Kiro: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const row = (l: string, s2: string, at: number) => (
    <div
      style={{
        opacity: fade(t, at),
        display: "flex",
        gap: 24,
        alignItems: "baseline",
        fontSize: 34,
        margin: "10px 0",
        width: 1100,
      }}
    >
      <code style={{ color: "#93c5fd", width: 330, flexShrink: 0 }}>{l}</code>
      <span style={{ color: "#e2e8f0" }}>{s2}</span>
    </div>
  );
  return (
    <Card>
      <div style={{ fontSize: 56, fontWeight: 800, marginBottom: 18, opacity: fade(t, 0.3) }}>Built with Kiro</div>
      {row("8 specs", "one is activity states: when reminders pause during breaks", 2.0)}
      {row("Steering rules", "guide the architecture", 6.2)}
      {row("", "shared thresholds, camera frames stay in your browser", 8.6)}
      {row("Save hook", "set up to run the tests (configured, not a run record)", 12.1)}
    </Card>
  );
};
const ClipV: React.FC<{ src: string }> = ({ src }) => <Foot src={src} />;
const Close: React.FC = () => {
  const f = useCurrentFrame() / FPS;
  const o = fade(f, 0.2);
  return (
    <>
      <Foot src="v/b1.mp4" from={9} />
      <div
        style={{
          position: "absolute",
          left: 126,
          top: 380,
          width: 1028,
          height: 198,
          background: "linear-gradient(0deg,rgba(7,11,20,0.95),rgba(7,11,20,0.0))",
          opacity: o,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 126,
          width: 1028,
          top: 455,
          textAlign: "center",
          opacity: o,
          fontFamily: "Inter, Arial, sans-serif",
          color: "#fff",
        }}
      >
        <div style={{ fontSize: 40, fontWeight: 800 }}>Try BackUp free in your browser</div>
        <div style={{ fontSize: 48, fontWeight: 700, color: "#93c5fd", marginTop: 6 }}>arii.github.io/backup/app</div>
      </div>
    </>
  );
};
const CloseCap: React.FC = () => (
  <>
    <Caption k="b9" />
    <div
      style={{
        position: "absolute",
        bottom: 8,
        right: 16,
        fontSize: 15,
        color: "#6b7c96",
        fontFamily: "Inter, Arial, sans-serif",
      }}
    >
      Wellness tool, not medical advice.
    </div>
  </>
);
// schedule
const T1 = 15.24 + GAP,
  T2 = T1 + CUE_D,
  T5 = T2 + 4.4,
  T6 = T5 + 16.9 + GAP,
  T3 = T6 + 8.4 + GAP,
  T8 = T3 + W.b7.dur + 0.4,
  T4 = T8 + W.b8.dur + 0.5,
  END = T4 + W.b9.dur + 1.2;
const S = (from: number, dur: number, children: React.ReactNode) => (
  <Sequence from={Math.round(from * FPS)} durationInFrames={Math.round(dur * FPS)}>
    {children}
  </Sequence>
);
const Main: React.FC = () => (
  <AbsoluteFill style={{ background: "#070b14" }}>
    {S(
      0,
      15.24 + GAP,
      <>
        <Opening />
        <Caption k="b1" />
        <Audio src={staticFile("a/b1.wav")} />
      </>,
    )}
    {S(
      T1,
      CUE_D,
      <>
        <Cue />
        <CueCaption />
        <Audio src={staticFile("a/b2.wav")} />
        <Sequence from={Math.round(6.0 * FPS)}>
          <Audio src={staticFile("a/b3.wav")} />
        </Sequence>
        <Audio src={staticFile("a/cueblock.wav")} />
      </>,
    )}
    {S(
      T2,
      4.4,
      <>
        <Recover />
        <Caption k="b4" />
        <Audio src={staticFile("a/b4.wav")} />
        <Audio src={staticFile("a/recblock.wav")} />
      </>,
    )}
    {S(
      T5,
      16.9 + GAP,
      <>
        <ClipV src="v/gE.mp4" />
        <EyeChip />
        <EyeCap />
        <Audio src={staticFile("a/b5t.wav")} />
        <Audio src={staticFile("a/b5app.wav")} />
      </>,
    )}
    {S(
      T6,
      8.4 + GAP,
      <>
        <ClipV src="v/gB.mp4" />
        <Caption k="b6" />
        <Audio src={staticFile("a/b6n.wav")} />
      </>,
    )}
    {S(
      T3,
      W.b7.dur + 0.3,
      <>
        <Stitch />
        <Caption k="b7" />
        <Audio src={staticFile("a/b7n.wav")} />
      </>,
    )}
    {S(
      T8,
      W.b8.dur + 0.5,
      <>
        <Kiro />
        <Caption k="b8" />
        <Audio src={staticFile("a/b8n.wav")} />
      </>,
    )}
    {S(
      T4,
      W.b9.dur + 1.2,
      <>
        <Close />
        <CloseCap />
        <Audio src={staticFile("a/b9m.wav")} />
      </>,
    )}
  </AbsoluteFill>
);
export const RootS: React.FC = () => (
  <Composition
    id="Sample"
    component={Main}
    durationInFrames={Math.ceil(END * FPS)}
    fps={FPS}
    width={1280}
    height={720}
  />
);
