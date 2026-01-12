
import { useStore } from '../store';

export const speak = (text: string, enabled: boolean) => {
  if (!enabled || !window.speechSynthesis) return;

  // Save to store for "repeat" command
  // We use getState() to access the store outside of a React component
  useStore.getState().setLastSpokenPhrase(text);

  // Cancel current speech to avoid queue buildup
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.9; // Slightly slower for better comprehension
  utterance.pitch = 1;

  // Try to select a natural voice if available
  const voices = window.speechSynthesis.getVoices();
  const preferredVoice = voices.find(v => v.lang.includes('en') && v.name.includes('Google')) || voices[0];
  if (preferredVoice) {
    utterance.voice = preferredVoice;
  }

  window.speechSynthesis.speak(utterance);
};

export const stopSpeech = () => {
  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
};
