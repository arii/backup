// Author: Ariel Anders
// Copyright (c) 2026 Ariel Anders
// SPDX-License-Identifier: MIT
//
// The demo's synthetic avatar: the markup, the asset and the precache agree.

import assert from "node:assert/strict";
import test from "node:test";

// The avatar markup/precache/pinning acceptance checks live in the browser
// suite (tests/e2e/live-site.mjs, "demo avatar: ...", #164); what remains here
// is the synthetic-pose math itself.

test("the demo pose keeps the avatar's proportions in every state", async () => {
  const { demoPose, practicePose } = await import("../../docs/app/demo-pose.js");
  for (const lm of [demoPose(1), demoPose(25), practicePose("shoulder_level", 1), practicePose("head_forward", 1)]) {
    const shW = Math.abs(lm[11].x - lm[12].x);
    const earW = Math.abs(lm[7].x - lm[8].x);
    assert.ok(Math.abs(earW / shW - 182 / 264) < 0.05, `ear/shoulder ${earW / shW}`);
  }
  const gap = (lm) => (lm[11].y + lm[12].y) / 2 - (lm[7].y + lm[8].y) / 2;
  assert.ok(gap(demoPose(1)) > 0.17 && gap(demoPose(1)) < 0.2, "upright gap matches the avatar neck");
  assert.ok(gap(demoPose(25)) < gap(demoPose(1)) - 0.08, "slouch drops the head clearly");
});

test("an uneven-shoulders pose reaches the engine and names the shoulder cue, with no elbow claim", async () => {
  const { practicePose } = await import("../../docs/app/demo-pose.js");
  const { CUE_SHORT, DEFAULTS, PostureEngine } = await import("../../docs/app/posture-core.js");
  const engine = new PostureEngine(DEFAULTS);
  engine.setDriftBaselineEnabled(false);
  let cue = null;
  for (let t = 0; t < 60; t += 1 / 15) {
    const out = engine.process(practicePose("shoulder_level", t % 20), t);
    if (out.cue) cue = out.cue;
  }
  assert.equal(cue?.metric, "shoulder_level");
  assert.equal(CUE_SHORT.shoulder_level, "Level your shoulders");
  assert.ok(!JSON.stringify(cue).toLowerCase().includes("elbow"));
});

test("the main demo loop includes an uneven-shoulders phase that fires only the shoulder cue", async () => {
  const { demoPose, DEMO_CYCLE_S } = await import("../../docs/app/demo-pose.js");
  const { scorePose, DEFAULTS } = await import("../../docs/app/posture-core.js");
  const cfg = DEFAULTS.scoring;
  const slouch = scorePose(demoPose(1 * DEMO_CYCLE_S + 2), cfg);
  const shoulders = scorePose(demoPose(3 * DEMO_CYCLE_S + 2), cfg);
  const good = scorePose(demoPose(2 * DEMO_CYCLE_S + 2), cfg);
  assert.ok(Math.abs(shoulders.shoulder_level_deg) > cfg.shoulder_level_deg, "uneven shoulders over threshold");
  assert.ok(Math.abs(slouch.shoulder_level_deg) < cfg.shoulder_level_deg, "head-forward phase keeps shoulders level");
  assert.ok(Math.abs(good.shoulder_level_deg) < cfg.shoulder_level_deg, "good phase is level");
  assert.ok(
    Math.abs(shoulders.head_forward_deg) < cfg.head_forward_deg - cfg.hysteresis_margin_deg,
    "shoulder phase is not a head-forward fault",
  );
  assert.ok(
    Math.abs(shoulders.head_tilt_deg) < cfg.head_tilt_deg - cfg.hysteresis_margin_deg,
    "shoulder phase is not a head-tilt fault",
  );
});
