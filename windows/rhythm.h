// Embedded in RoomBridge. Same motion code as the Electron renderer.
LR"rhythm(
'use strict';

// Consume RMS measurements at the capture rate. Paint the motion on a separate
// clock so that fast displays, frame skips and a stalled meter keep the same pace.
function createRhythm() {
  const clamp = x => Math.max(0, Math.min(1, x));
  const pulse = (phase, start, end) => phase <= start || phase >= end
    ? 0 : Math.sin(Math.PI * (phase - start) / (end - start));
  function ease(x) {
    const v = clamp(x);
    return v * v * (3 - 2 * v);
  }
  const previous = [0, 0, 0, 0];
  const average = [0, 0, 0, 0];
  const weights = [1.0, 0.58, 0.68, 0.88];
  // Alternate vertical accents and longer steps, even on a steady drum loop.
  const kickHeight = [10.5, 7.2, 9.2, 6.2];
  const kickTravel = [2.4, 4, 3.1, 2.7];
  let lastSample = -Infinity, lastSound = -Infinity, lastBeat = -Infinity;
  let period = 500, strength = 0, step = -1;
  let target = 0, peakAt = 0;
  let amplitude = 0, peak = 0.03, noise = 0;
  let bassBeat = false, trebleBeat = false, carry = null;
  let lastWink = -Infinity, lastChat = -Infinity;

  function strengthAt(ms) {
    return strength + (target - strength) * ease((ms - peakAt) / 35);
  }

  function sample(levels, ms) {
    if (!levels || !Number.isFinite(ms) || ms < lastSample) return false;
    const { bass, mid, high, level } = levels;
    const bands = [bass, mid, high, level];
    if (!bands.every(x => Number.isFinite(x) && x >= 0 && x <= 1)) return false;
    const dt = ms - lastSample;
    lastSample = ms;
    if (dt > 250) {
      // Silence is coalesced by the main process. Do not treat the first
      // transient afterwards as a long sample of the ambient level.
      previous.fill(0);
      average.fill(0);
      noise = 0;
    }
    const learnMs = Math.min(45, dt);
    peak = Math.max(0.012, level, peak * Math.exp(-dt / 2200));
    const volume = Math.sqrt(level / peak) * clamp((level - 0.001) / 0.006);

    // Listen for rises, not just loudness. A constant loud tone must not
    // restart the hop on every packet, or a quiet passage keep it bouncing.
    let rise = 0, midRise = 0, highRise = 0;
    const blend = 1 - Math.exp(-learnMs / 320);
    for (let i = 0; i < bands.length; i++) {
      const v = bands[i];
      const delta = Math.max(0, v - previous[i]);
      const contrast = delta / (0.001 + average[i] + peak * 0.05);
      rise = Math.max(rise, weights[i] * contrast);
      if (i === 1) midRise = contrast;
      if (i === 2) highRise = contrast;
      average[i] += (v - average[i]) * blend;
      previous[i] = v;
    }
    const since = ms - lastBeat;
    const threshold = 0.39 + noise * 1.5;
    noise += (Math.min(1.4, rise) - noise) * (1 - Math.exp(-learnMs / 650));
    if (volume <= 0.22) return false;
    const onset = since > Math.max(185, Math.min(250, period * 0.43)) && rise > threshold;
    const low = bass > Math.max(0.36 * level, mid * 0.75);
    const bright = high > Math.max(0.27 * level, mid * 0.62);
    // Keep absolute dynamics as well as local contrast. A soft first note
    // after silence should not launch the same jump as a full kick.
    const drive = volume * (0.38 + 0.62 * Math.sqrt(clamp(level / 0.16)));
    if (onset) {
      // If a faster beat catches the pet in flight, start where it actually is.
      carry = pose(ms);
      if (since >= 245 && since <= 1000) period += (since - period) * 0.46;
      else if (since > 1500) period = 500;
      step = since > 1500 ? 0 : (step + 1) % 4;
      lastBeat = ms;
      strength = target = drive * (0.50 + 0.5 * clamp(rise / 1.8));
      bassBeat = low;
      trebleBeat = bright && !low;
    } else if (since <= 65 && drive > target && rise > threshold &&
               low === bassBeat && (bright && !low) === trebleBeat) {
      // A hit can straddle meter packets. Ease into its peak without a
      // second launch or a discontinuous change of height during takeoff.
      strength = strengthAt(ms);
      target = drive;
      peakAt = ms;
    }
    // Short syllables and bright offbeats can move the face without
    // interrupting the body's longer jump or changing its tempo.
    if (bright && (onset || highRise > threshold && ms - lastWink > 155)) lastWink = ms;
    if (!low && !bright && mid > level * 0.48 &&
        (onset || midRise > threshold && ms - lastChat > 125)) lastChat = ms;
    const tau = drive > amplitude ? 42 : 145;
    amplitude += (drive - amplitude) * (1 - Math.exp(-(ms - lastSound) / tau));
    lastSound = ms;
    return onset;
  }

  function pose(ms) {
    if (!Number.isFinite(ms) || step < 0) return null;
    // A stalled stream and explicit silence settle on the same clock.
    const fade = 1 - ease((ms - lastSound - 165) / 375);
    if (!fade) return null;
    const age = Math.max(0, ms - lastBeat);
    const p = clamp(age / Math.min(545, period * 0.94));
    const direction = step % 2 ? 1 : -1;
    const accent = strengthAt(ms) * fade;
    const strong = step === 0 || step === 2;
    const height = bassBeat ? kickHeight[step] : trebleBeat ? (strong ? 3.4 : 1.6) : (strong ? 4.6 : 3);

    // Compress, take off, land with a smaller bounce. Stretch leads the apex
    // and the ears settle after the body, so the silhouette keeps changing.
    const prep = pulse(p, 0, 0.13);
    const flight = clamp((p - 0.13) / 0.52);
    const arc = 4 * flight * (1 - flight);
    const land = pulse(p, 0.65, 0.82);
    const rebound = pulse(p, 0.82, 1);
    const sweep = pulse(p, 0.05, 0.72) - 0.28 * pulse(p, 0.72, 1) - 0.22 * prep;
    const sway = Math.sin(age * Math.PI / period) * amplitude * fade;
    const ear = direction * (pulse(p, 0.12, 0.49) - pulse(p, 0.54, 0.85)) * accent;
    const wink = ms - lastWink;
    const newPose = carry ? ease(age / (22 + carry.jump * 6)) : 1;
    const blend = (value, key) => newPose === 1 ? value : carry[key] * (1 - newPose) + value * newPose;

    return {
      jump: blend((arc + 0.17 * rebound) * height * accent, 'jump'),
      x: blend(direction * (sweep * accent * (bassBeat ? kickTravel[step] : 4) + sway), 'x'),
      squash: blend((0.94 * prep + 0.65 * land) * accent + 0.12 * sway, 'squash'),
      stretch: blend((pulse(p, 0.13, 0.55) + 0.22 * rebound) * accent * (bassBeat ? 0.93 : 0.52), 'stretch'),
      look: Math.round(direction * (2 * pulse(p, 0, 0.58) * accent + sway * 0.75)),
      ear: ear > 0.18 || wink >= 0 && wink < 85 && direction > 0 ? 1 : 0,
      leftEar: ear < -0.18 || wink >= 0 && wink < 85 && direction < 0 ? 1 : 0,
      smile: accent > 0.22 && p > 0.12 && p < 0.68 && (bassBeat || step === 3),
      wink: wink >= 40 && wink < 210 ? direction : 0,
      chat: ms - lastChat >= 20 && ms - lastChat < 202,
      blink: wink > 220 && accent > 0.22 && strong && p > 0.65 && p < 0.79
    };
  }

  return { sample, pose };
}

if (typeof module !== 'undefined') module.exports = { createRhythm };
)rhythm"
