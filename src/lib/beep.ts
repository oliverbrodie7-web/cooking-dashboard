let context: AudioContext | undefined;

/** iPads only allow sound that starts from a tap, so call this from a click. */
export function unlockSound() {
  try {
    context ??= new AudioContext();
    void context.resume().catch(() => undefined);
    // Playing one silent moment inside the tap is what lets later sounds through.
    const silence = context.createBufferSource();
    silence.buffer = context.createBuffer(1, 1, 22050);
    silence.connect(context.destination);
    silence.start();
  } catch {
    // No sound on this device. The timer bar still says when to check the food.
  }
}

/** Three short, gentle beeps. Silent if no tap has unlocked the sound yet. */
export function playBeeps() {
  const audio = context;
  if (!audio) return;
  const asked = Date.now();
  audio
    .resume()
    .then(() => {
      // If the iPad held the sound back, do not play it long after the moment has passed.
      if (Date.now() - asked > 5000) return;
      [0, 0.6, 1.2].forEach((delay) => {
        const start = audio.currentTime + delay;
        const tone = audio.createOscillator();
        const volume = audio.createGain();
        tone.frequency.value = 660;
        volume.gain.setValueAtTime(0, start);
        volume.gain.linearRampToValueAtTime(0.25, start + 0.04);
        volume.gain.linearRampToValueAtTime(0, start + 0.35);
        tone.connect(volume).connect(audio.destination);
        tone.start(start);
        tone.stop(start + 0.4);
      });
    })
    .catch(() => undefined);
}
