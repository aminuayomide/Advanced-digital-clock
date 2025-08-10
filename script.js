document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Element Selection ---
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');
  const ampmEl = document.getElementById('ampm-display');
  const dateEl = document.getElementById('date-display');
  const clockContainer = document.querySelector('.clock-container'); // matches HTML

  // Theme switcher element (Font Awesome icon)
  const themeToggle = document.getElementById('theme-toggle');

  // Alarm button (link to alarm page)
  const openAlarmBtn = document.getElementById('alarm-button');

  // Alarm status element — MAKE SURE THIS EXISTS IN HTML or remove this line
  const alarmStatus = document.getElementById('alarm-status');

  // --- State Variables ---
  let selectedTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone; // Detect user's timezone

  // --- Functions ---

  function updateDigit(el, newValue) {
      if (el && el.textContent !== newValue) {
          el.textContent = newValue;
          el.classList.add('digit-animate');
          setTimeout(() => el.classList.remove('digit-animate'), 300);
      }
  }

  function updateClock() {
      const now = new Date();

      const timeFormatter = new Intl.DateTimeFormat('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
          timeZone: selectedTimeZone
      });

      const dateFormatter = new Intl.DateTimeFormat('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          timeZone: selectedTimeZone
      });

      const parts = timeFormatter.formatToParts(now);
      let hours, minutes, seconds, ampm;
      parts.forEach(part => {
          switch (part.type) {
              case 'hour': hours = part.value; break;
              case 'minute': minutes = part.value; break;
              case 'second': seconds = part.value; break;
              case 'dayPeriod': ampm = part.value.toUpperCase(); break;
          }
      });

      updateDigit(hoursEl, hours);
      updateDigit(minutesEl, minutes);
      updateDigit(secondsEl, seconds);
      updateDigit(ampmEl, ampm);

      if (dateEl) dateEl.textContent = dateFormatter.format(now);
  }

  // Theme toggle click handler
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isLightMode = document.body.classList.toggle('light-mode');

      if (isLightMode) {
          themeToggle.classList.replace('fa-moon', 'fa-sun');
          themeToggle.setAttribute('aria-pressed', 'true');
      } else {
          themeToggle.classList.replace('fa-sun', 'fa-moon');
          themeToggle.setAttribute('aria-pressed', 'false');
      }
    });
  }

  // Alarm button click handler (if exists)
  if (openAlarmBtn) {
    openAlarmBtn.addEventListener('click', (e) => {
        alert('Navigate to Alarm Settings page (implement as needed)');
        // window.location.href = 'alarm.html'; // Uncomment to redirect
    });
  }

  // Initial update and interval
  updateClock();
  setInterval(updateClock, 1000);

  // Alarm-related elements
  const alarmTimeInput = document.getElementById('alarm-time');
  const setAlarmBtn = document.getElementById('set-alarm');
  const clearAlarmBtn = document.getElementById('clear-alarm');

  const soundOptions = document.querySelectorAll('.sound-option');
  const customSoundInput = document.getElementById('custom-sound');

  // State variables for alarm and preview
  let alarmTimeout = null;
  let alarmSoundSrc = null;

  let currentAudio = null;      // For hover preview
  let selectedSound = null;     // Selected preset sound element
  let customAudioURL = null;    // URL of uploaded sound
  let alarmAudio = null;        // For playing alarm sound (looped)

  // Play audio from src, stopping previous preview if any
  async function playSound(src) {
    try {
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      }
      currentAudio = new Audio(src);
      await currentAudio.play();
    } catch (err) {
      console.warn('Audio playback failed:', err);
    }
  }

  // Stop current preview sound
  function stopSound() {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio = null;
    }
  }

  // Hover preview on default sounds
  soundOptions.forEach(option => {
    option.addEventListener('mouseenter', () => {
      const audioSrc = option.getAttribute('data-audio');
      if (audioSrc) {
        playSound(audioSrc);
      }
    });
    option.addEventListener('mouseleave', () => {
      stopSound();
    });
    option.addEventListener('click', () => {
      // Remove previous selection highlight
      if (selectedSound) {
        selectedSound.classList.remove('selected');
      }
      // Clear custom uploaded sound selection
      if (customAudioURL) {
        URL.revokeObjectURL(customAudioURL);
        customAudioURL = null;
        if (customSoundInput) customSoundInput.value = '';
      }

      option.classList.add('selected');
      selectedSound = option;

      stopSound();
    });
  });

  // Preview uploaded custom sound when selected
  if (customSoundInput) {
    customSoundInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      // Clear selected preset sound highlight
      if (selectedSound) {
        selectedSound.classList.remove('selected');
        selectedSound = null;
      }

      stopSound();

      if (customAudioURL) {
        URL.revokeObjectURL(customAudioURL);
      }

      customAudioURL = URL.createObjectURL(file);
      playSound(customAudioURL);
    });
  }

  // Set Alarm button logic
  if (setAlarmBtn) {
    setAlarmBtn.addEventListener('click', () => {
      const alarmTimeVal = alarmTimeInput.value;
      if (!alarmTimeVal) {
        alert('Please set the alarm time.');
        return;
      }

      // Calculate how many milliseconds from now to alarm time
      const now = new Date();
      const [hour, minute] = alarmTimeVal.split(':').map(Number);
      let alarmDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, minute, 0);

      if (alarmDate <= now) {
        // If time already passed today, set for tomorrow
        alarmDate.setDate(alarmDate.getDate() + 1);
      }

      const timeToAlarm = alarmDate - now;

      // Clear existing alarm if any
      if (alarmTimeout) {
        clearTimeout(alarmTimeout);
      }

      // Stop any current alarm sound playing
      if (alarmAudio) {
        alarmAudio.pause();
        alarmAudio = null;
      }

      // Determine which sound to play at alarm
      if (customAudioURL) {
        alarmSoundSrc = customAudioURL;
      } else if (selectedSound) {
        alarmSoundSrc = selectedSound.getAttribute('data-audio');
      } else {
        alert('Please select or upload an alarm sound.');
        return;
      }

      if (alarmStatus) alarmStatus.textContent = `Alarm set for ${alarmTimeVal}.`;

      alert(`Alarm set for ${alarmTimeVal}.`);

      alarmTimeout = setTimeout(async () => {
        alarmAudio = new Audio(alarmSoundSrc);
        alarmAudio.loop = true;
        try {
          await alarmAudio.play();
        } catch (err) {
          alert('Audio playback blocked by browser. Please interact with the page first.');
          console.warn(err);
        }

        alert('Alarm ringing! Click OK to stop.');
        if (alarmAudio) {
          alarmAudio.pause();
          alarmAudio = null;
        }

        if (alarmStatus) alarmStatus.textContent = 'Alarm stopped.';
      }, timeToAlarm);
    });
  }

  // Clear Alarm button logic
  if (clearAlarmBtn) {
    clearAlarmBtn.addEventListener('click', () => {
      if (alarmTimeout) {
        clearTimeout(alarmTimeout);
        alarmTimeout = null;
        if (alarmStatus) alarmStatus.textContent = 'Alarm cleared.';
        alert('Alarm cleared.');
      }
      // Stop any alarm sound playing
      if (alarmAudio) {
        alarmAudio.pause();
        alarmAudio = null;
      }
    });
  }
});


