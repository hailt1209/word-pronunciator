import React, { useState, useEffect, useRef } from 'react';
import { Volume2, Shuffle, RotateCcw, Plus } from 'lucide-react';

export default function WordPronunciator() {
  const [inputText, setInputText] = useState('');
  const [words, setWords] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isStarted, setIsStarted] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [isWordVisible, setIsWordVisible] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Ensure voices are loaded
  useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.addEventListener('voiceschanged', () => {
        window.speechSynthesis.getVoices();
      });
    }
  }, []);

  const shuffleArray = (array: string[]) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const speakWord = (word: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.rate = 0.85;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
      utterance.lang = 'en-US';

      // Try to use a higher quality voice if available
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(voice =>
        voice.lang.startsWith('en-') &&
        (voice.name.includes('Premium') ||
         voice.name.includes('Enhanced') ||
         voice.name.includes('Natural') ||
         voice.localService === false)
      ) || voices.find(voice => voice.lang.startsWith('en-'));

      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      window.speechSynthesis.speak(utterance);
    }
  };

  const handleStart = () => {
    const wordList = inputText
        .split('\n')
        .map(w => w.trim())
        .filter(w => w.length > 0);

    if (wordList.length === 0) {
      alert('Please enter some words first!');
      return;
    }

    const shuffled = shuffleArray(wordList);
    setWords(shuffled);
    setCurrentIndex(0);
    setIsStarted(true);
    setIsComplete(false);

    setTimeout(() => speakWord(shuffled[0]), 100);
  };

  const handleNext = () => {
    if (currentIndex < words.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      setIsWordVisible(false);
      speakWord(words[nextIndex]);
    } else {
      setIsComplete(true);
    }
  };

  const handleReset = () => {
    setIsStarted(false);
    setIsComplete(false);
    setCurrentIndex(0);
    setWords([]);
    window.speechSynthesis.cancel();
  };

  const handleRepeat = () => {
    if (words.length > 0 && currentIndex < words.length) {
      speakWord(words[currentIndex]);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && isStarted && !isComplete) {
        e.preventDefault();
        handleNext();
      } else if (e.key === ' ' && isStarted && !isComplete) {
        e.preventDefault();
        handleRepeat();
      } else if ((e.key === 's' || e.key === 'S') && isStarted && !isComplete) {
        e.preventDefault();
        setIsWordVisible(true);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if ((e.key === 's' || e.key === 'S') && isStarted && !isComplete) {
        e.preventDefault();
        setIsWordVisible(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isStarted, isComplete, currentIndex, words]);

  if (!isStarted) {
    return (
        <div className="min-h-screen bg-gradient-to-br from-violet-500 via-purple-500 to-indigo-600 p-4 sm:p-8 flex items-center justify-center">
          <div className="w-full max-w-2xl">
            <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-10 backdrop-blur-lg">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-gradient-to-br from-violet-500 to-indigo-600 p-3 rounded-2xl">
                  <Volume2 className="w-7 h-7 text-white" />
                </div>
                <h1 className="text-2xl sm:text-4xl font-bold bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                  Word Pronunciation
                </h1>
              </div>

              <p className="text-gray-600 mb-6 text-base sm:text-lg leading-relaxed">
                Enter your words (one per line), and I'll shuffle them randomly and pronounce each one. Press Space to repeat or Enter for the next word.
              </p>

              <textarea
                  ref={inputRef}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Enter words here, one per line:&#10;&#10;apple&#10;banana&#10;cherry&#10;dragon&#10;elephant"
                  className="w-full h-64 p-5 border-2 border-gray-200 rounded-2xl focus:border-violet-500 focus:ring-4 focus:ring-violet-100 focus:outline-none text-lg resize-none transition-all font-mono"
                  style={{ fontFamily: 'ui-monospace, monospace' }}
              />

              <button
                  onClick={handleStart}
                  className="w-full mt-6 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-bold py-5 px-6 rounded-2xl transition-all transform hover:scale-105 hover:shadow-xl flex items-center justify-center gap-3 text-lg"
              >
                <Shuffle className="w-6 h-6" />
                Shuffle & Start Speaking
              </button>
            </div>
          </div>
        </div>
    );
  }

  return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            {!isComplete ? (
                <>
                  <div className="text-center mb-8">
                    <div className="text-gray-500 text-sm mb-2">
                      Word {currentIndex + 1} of {words.length}
                    </div>
                    <div className="text-6xl font-bold text-indigo-600 mb-6 py-8 min-h-[120px] flex items-center justify-center">
                      {isWordVisible ? words[currentIndex] : '***'}
                    </div>
                    <div className="text-gray-600 mb-4">
                      Press <kbd className="px-3 py-1 bg-gray-100 border border-gray-300 rounded text-sm font-mono">Space</kbd> to repeat or <kbd className="px-3 py-1 bg-gray-100 border border-gray-300 rounded text-sm font-mono">Enter</kbd> for next word
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button
                        onClick={handleRepeat}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                      <Volume2 className="w-5 h-5" />
                      Repeat
                    </button>
                    <button
                        onClick={handleNext}
                        className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors"
                    >
                      Next Word →
                    </button>
                  </div>

                  <button
                      onClick={handleReset}
                      className="w-full mt-4 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Start Over
                  </button>
                </>
            ) : (
                <div className="text-center">
                  <div className="text-6xl mb-6">🎉</div>
                  <h2 className="text-3xl font-bold text-gray-800 mb-4">
                    All Done!
                  </h2>
                  <p className="text-gray-600 mb-8">
                    You've completed all {words.length} words.
                  </p>
                  <button
                      onClick={handleReset}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-4 px-8 rounded-lg transition-colors flex items-center justify-center gap-2 mx-auto"
                  >
                    <Plus className="w-5 h-5" />
                    Add New Words
                  </button>
                </div>
            )}
          </div>
        </div>
      </div>
  );
}
