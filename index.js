var drumButtons = document.querySelectorAll(".drum");
var AudioContextClass = window.AudioContext || window.webkitAudioContext;
var audioContext;

var sounds = {
  q: { type: "melody", frequency: 261.63 },
  w: { type: "melody", frequency: 293.66 },
  e: { type: "melody", frequency: 329.63 },
  r: { type: "melody", frequency: 349.23 },
  t: { type: "melody", frequency: 392.0 },
  y: { type: "melody", frequency: 440.0 },
  u: { type: "melody", frequency: 493.88 },
  i: { type: "melody", frequency: 523.25 },
  o: { type: "melody", frequency: 587.33 },
  p: { type: "melody", frequency: 659.25 },
  a: { type: "sample", file: "./sounds/kick-bass.mp3", volume: 0.9 },
  s: { type: "sample", file: "./sounds/tom-4.mp3", volume: 0.85 },
  d: { type: "sample", file: "./sounds/tom-3.mp3", volume: 0.85 },
  f: { type: "sample", file: "./sounds/tom-2.mp3", volume: 0.85 },
  g: { type: "sample", file: "./sounds/tom-1.mp3", volume: 0.85 },
  h: { type: "sample", file: "./sounds/snare.mp3", volume: 0.8 },
  j: { type: "hiHat", duration: 0.06, volume: 0.18 },
  k: { type: "hiHat", duration: 0.32, volume: 0.13 },
  l: { type: "sample", file: "./sounds/crash.mp3", volume: 0.7 },
  z: { type: "bass", frequency: 65.41 },
  x: { type: "bass", frequency: 73.42 },
  c: { type: "bass", frequency: 82.41 },
  v: { type: "bass", frequency: 87.31 },
  b: { type: "bass", frequency: 98.0 },
  n: { type: "bass", frequency: 110.0 },
  m: { type: "bass", frequency: 123.47 }
};

for (var i = 0; i < drumButtons.length; i++) {
  drumButtons[i].addEventListener("click", function () {
    playKey(this.dataset.key);
  });
}

document.addEventListener("keydown", function (event) {
  if (event.ctrlKey || event.altKey || event.metaKey) {
    return;
  }

  playKey(event.key.toLowerCase());
});

function playKey(key) {
  var sound = sounds[key];

  if (!sound) {
    return;
  }

  if (sound.type === "sample") {
    playSample(sound);
  } else if (sound.type === "hiHat") {
    playHiHat(sound);
  } else {
    playTone(sound);
  }

  buttonAnimation(key);
}

function playSample(sound) {
  var sample = new Audio(sound.file);
  sample.volume = sound.volume;
  sample.play();
}

function getAudioContext() {
  if (!AudioContextClass) {
    return null;
  }

  if (!audioContext) {
    audioContext = new AudioContextClass();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume();
  }

  return audioContext;
}

function playTone(sound) {
  var context = getAudioContext();

  if (!context) {
    return;
  }

  var now = context.currentTime;
  var duration = sound.type === "bass" ? 0.65 : 0.45;
  var volume = sound.type === "bass" ? 0.28 : 0.22;
  var oscillator = context.createOscillator();
  var gain = context.createGain();

  oscillator.type = sound.type === "bass" ? "sawtooth" : "triangle";
  oscillator.frequency.setValueAtTime(sound.frequency, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  if (sound.type === "bass") {
    var filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(650, now);
    oscillator.connect(filter);
    filter.connect(gain);
  } else {
    oscillator.connect(gain);
  }

  gain.connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + duration);
}

function playHiHat(sound) {
  var context = getAudioContext();

  if (!context) {
    return;
  }

  var now = context.currentTime;
  var frameCount = Math.floor(context.sampleRate * sound.duration);
  var noiseBuffer = context.createBuffer(1, frameCount, context.sampleRate);
  var output = noiseBuffer.getChannelData(0);

  for (var i = 0; i < frameCount; i++) {
    output[i] = Math.random() * 2 - 1;
  }

  var noise = context.createBufferSource();
  var highpass = context.createBiquadFilter();
  var gain = context.createGain();

  noise.buffer = noiseBuffer;
  highpass.type = "highpass";
  highpass.frequency.setValueAtTime(7000, now);
  gain.gain.setValueAtTime(sound.volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + sound.duration);

  noise.connect(highpass);
  highpass.connect(gain);
  gain.connect(context.destination);
  noise.start(now);
  noise.stop(now + sound.duration);
}

function buttonAnimation(currentKey) {
  var activeButton = document.querySelector('[data-key="' + currentKey + '"]');

  if (!activeButton) {
    return;
  }

  clearTimeout(activeButton.animationTimer);
  activeButton.classList.add("pressed");
  activeButton.animationTimer = setTimeout(function () {
    activeButton.classList.remove("pressed");
  }, 100);
}
