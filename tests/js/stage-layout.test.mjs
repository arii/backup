// Author: Ariel Anders
// Copyright (c) 2026 Ariel Anders
// SPDX-License-Identifier: MIT
//
// #146: /app/?demo at desktop width collapsed the camera stage to 2px. The
// start-overlay's display:none hid the onboarding card visually, but the
// .stage:has(#onboarding:not([hidden])) rules still matched, and at >=821px the
// stage has no min-height floor, so its auto height collapsed to the borders.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const app = new URL("../../docs/app/", import.meta.url);

test("the onboarding :has rules exist, and desktop width drops the stage's height floor", () => {
  // These are the two halves of the hazard; the guards below keep them apart.
  const html = readFileSync(new URL("index.html", app), "utf8");
  assert.match(html, /\.stage:has\(#onboarding:not\(\[hidden\]\)\) \{ height: auto; aspect-ratio: auto; \}/);
  const desktop = html.slice(html.indexOf("@media (min-width: 821px)"));
  assert.match(desktop, /\.stage \{ width: min\(100%, calc\(\(100vh - 120px\) \* 4 \/ 3\)\); min-height: 0; \}/);
});

test("begin() marks the onboarding card hidden, not just its display:none overlay", () => {
  const js = readFileSync(new URL("app.js", app), "utf8");
  const begin = js.slice(js.indexOf("function begin(source)"), js.indexOf("if (loopsStarted) return;"));
  assert.match(begin, /\$\("onboarding"\)\.hidden = true;/);
});

test("stopDemo() restores the start-screen controls begin() overrode", () => {
  const js = readFileSync(new URL("app.js", app), "utf8");
  const stop = js.slice(js.indexOf("function stopDemo()"), js.indexOf('$("stop-demo")'));
  assert.match(stop, /showStartControls\(\);/);
});
