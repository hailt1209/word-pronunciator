import React, { useState, useEffect, useRef } from 'react';
import { Volume2, Shuffle, RotateCcw, Plus } from 'lucide-react';
import OpenAI from 'openai';

interface SentenceData {
  text: string;
  source: 'dictionary' | 'openai' | 'template';
}

export default function WordPronunciator() {
  const [inputText, setInputText] = useState('');
  const [words, setWords] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isStarted, setIsStarted] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [isWordVisible, setIsWordVisible] = useState(false);
  const [generatedSentences, setGeneratedSentences] = useState<SentenceData[]>([]);
  const [isSentenceVisible, setIsSentenceVisible] = useState(false);
  const [isPreparingWords, setIsPreparingWords] = useState(false);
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

  const handleStart = async () => {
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
    setIsPreparingWords(true);

    // Generate sentences for all words
    const sentences: SentenceData[] = [];

    // Step 1: Try dictionary API for each word (fast, parallel)
    const dictionaryPromises = shuffled.map(word => fetchDictionaryExample(word));
    const dictionaryResults = await Promise.all(dictionaryPromises);

    // Collect words that need OpenAI generation
    const wordsNeedingAI: string[] = [];
    const aiIndices: number[] = [];

    for (let i = 0; i < shuffled.length; i++) {
      if (dictionaryResults[i]) {
        sentences[i] = {
          text: dictionaryResults[i]!,
          source: 'dictionary'
        };
      } else {
        wordsNeedingAI.push(shuffled[i]);
        aiIndices.push(i);
      }
    }

    // Step 2: Generate remaining sentences with OpenAI in one batch
    if (wordsNeedingAI.length > 0) {
      const openAISentences = await generateBatchWithOpenAI(wordsNeedingAI);

      // Fill in OpenAI results
      for (let i = 0; i < aiIndices.length; i++) {
        const index = aiIndices[i];
        if (openAISentences[i]) {
          sentences[index] = {
            text: openAISentences[i],
            source: 'openai'
          };
        } else {
          // Fallback to template
          sentences[index] = {
            text: generateBetterSentence(shuffled[index]),
            source: 'template'
          };
        }
      }
    }

    // Step 3: Fill any remaining gaps with templates
    for (let i = 0; i < shuffled.length; i++) {
      if (!sentences[i]) {
        sentences[i] = {
          text: generateBetterSentence(shuffled[i]),
          source: 'template'
        };
      }
    }

    setGeneratedSentences(sentences);
    setIsPreparingWords(false);

    setTimeout(() => speakWord(shuffled[0]), 100);
  };

  const handleNext = () => {
    if (currentIndex < words.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      setIsWordVisible(false);
      setIsSentenceVisible(false);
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
    setGeneratedSentences([]);
    setIsSentenceVisible(false);
    window.speechSynthesis.cancel();
  };

  const handleRepeat = () => {
    if (words.length > 0 && currentIndex < words.length) {
      speakWord(words[currentIndex]);
    }
  };

  const speakSentence = (sentence: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(sentence);
      utterance.rate = 0.85;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
      utterance.lang = 'en-US';

      // Use the same voice selection as speakWord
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

  const generateBatchWithOpenAI = async (words: string[]): Promise<string[]> => {
    const apiKey = process.env.REACT_APP_OPENAI_API_KEY;

    if (!apiKey || words.length === 0) {
      return [];
    }

    try {
      const openai = new OpenAI({
        apiKey: apiKey,
        dangerouslyAllowBrowser: true // Note: In production, use a backend proxy
      });

      // Create numbered list of words
      const wordsList = words.map((word, index) => `${index + 1}. ${word}`).join('\n');

      const completion = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are a helpful assistant that creates natural, contextually accurate example sentences. For each word provided, create ONE complete, grammatically correct sentence with proper structure (subject, verb, object, etc.). The sentence must demonstrate the word's proper usage and meaning through context. Each sentence should be clear, natural, and show how the word is actually used in real English. Return the sentences in the same numbered format, with just the sentence (no extra text or explanations)."
          },
          {
            role: "user",
            content: `Create a complete, grammatically correct example sentence for each of these words. Each sentence must have proper structure with a subject, verb, and complete thought:\n\n${wordsList}\n\nReturn your response as a numbered list matching the input format, with only the example sentence for each.`
          }
        ],
        temperature: 0.7,
        max_tokens: 150 * words.length // Allocate tokens based on number of words
      });

      const response = completion.choices[0]?.message?.content?.trim();
      if (!response) return [];

      // Parse the numbered response back into an array
      const lines = response.split('\n').filter(line => line.trim());
      const sentences: string[] = [];

      for (const line of lines) {
        // Remove number prefix like "1. " or "1) "
        const match = line.match(/^\d+[\.\)]\s*(.+)$/);
        if (match && match[1]) {
          sentences.push(match[1].trim());
        }
      }

      return sentences;
    } catch (error) {
      console.error('OpenAI API error:', error);
      return [];
    }
  };

  const fetchDictionaryExample = async (word: string): Promise<string | null> => {
    try {
      const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);

      if (response.ok) {
        const data = await response.json();
        // Look for an example sentence in the definitions
        for (const entry of data) {
          for (const meaning of entry.meanings || []) {
            for (const definition of meaning.definitions || []) {
              if (definition.example) {
                return definition.example;
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Dictionary API error:', error);
    }
    return null;
  };

  const handleSpeakSentence = () => {
    if (words.length === 0 || currentIndex >= words.length) return;
    if (currentIndex >= generatedSentences.length) return;

    const sentenceData = generatedSentences[currentIndex];
    setIsSentenceVisible(false);
    speakSentence(sentenceData.text);
  };

  const generateBetterSentence = (word: string): string => {
    // Complete sentence templates with proper structure (subject + verb + object/complement)
    const templates = [
      `The ${word} was carefully examined by the research team.`,
      `She decided to ${word} after considering all the options.`,
      `The children were amazed when they saw the ${word} for the first time.`,
      `Everyone in the room noticed the ${word} immediately.`,
      `He wanted to ${word} before the deadline arrived.`,
      `The situation became more ${word} as time passed.`,
      `They tried to ${word} despite facing many challenges.`,
      `The ${word} made a significant difference in the final outcome.`,
      `We were surprised by how ${word} the results turned out.`,
      `The professor explained that ${word} was important for understanding the concept.`,
      `Nobody expected the ${word} to happen so quickly.`,
      `It was necessary to ${word} under those specific circumstances.`,
      `The ${word} caught everyone's attention during the presentation.`,
      `She found the ${word} rather interesting after all.`,
      `They agreed to ${word} without any hesitation.`,
      `The team worked hard to ${word} throughout the entire project.`,
      `Many people believe that ${word} is essential for success.`,
      `The doctor recommended that we ${word} regularly.`,
    ];
    return templates[Math.floor(Math.random() * templates.length)];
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
      } else if ((e.key === 'g' || e.key === 'G') && isStarted && !isComplete) {
        e.preventDefault();
        handleSpeakSentence();
      } else if ((e.key === 'h' || e.key === 'H') && isStarted && !isComplete && generatedSentences[currentIndex]) {
        e.preventDefault();
        setIsSentenceVisible(true);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if ((e.key === 's' || e.key === 'S') && isStarted && !isComplete) {
        e.preventDefault();
        setIsWordVisible(false);
      } else if ((e.key === 'h' || e.key === 'H') && isStarted && !isComplete) {
        e.preventDefault();
        setIsSentenceVisible(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isStarted, isComplete, currentIndex, words, generatedSentences]);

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
                  disabled={isPreparingWords}
                  className="w-full mt-6 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-5 px-6 rounded-2xl transition-all transform hover:scale-105 hover:shadow-xl flex items-center justify-center gap-3 text-lg disabled:cursor-not-allowed disabled:transform-none"
              >
                <Shuffle className="w-6 h-6" />
                {isPreparingWords ? 'Preparing...' : 'Shuffle & Start Speaking'}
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
                      Press <kbd className="px-3 py-1 bg-gray-100 border border-gray-300 rounded text-sm font-mono">G</kbd> for sentence, <kbd className="px-3 py-1 bg-gray-100 border border-gray-300 rounded text-sm font-mono">Space</kbd> to repeat, or <kbd className="px-3 py-1 bg-gray-100 border border-gray-300 rounded text-sm font-mono">Enter</kbd> for next
                    </div>

                    {generatedSentences[currentIndex] && isSentenceVisible && (
                      <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-sm text-gray-600 font-semibold">Example sentence:</p>
                          <span className={`text-xs px-2 py-1 rounded ${
                            generatedSentences[currentIndex].source === 'dictionary'
                              ? 'bg-green-100 text-green-700'
                              : generatedSentences[currentIndex].source === 'openai'
                              ? 'bg-purple-100 text-purple-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}>
                            {generatedSentences[currentIndex].source === 'dictionary'
                              ? '📖 Dictionary'
                              : generatedSentences[currentIndex].source === 'openai'
                              ? '🤖 AI Generated'
                              : '📝 Template'}
                          </span>
                        </div>
                        <p className="text-gray-800 italic">"{generatedSentences[currentIndex].text}"</p>
                      </div>
                    )}

                    {isPreparingWords && (
                      <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <p className="text-sm text-yellow-800 text-center">Generating example sentences...</p>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-4 mb-4">
                    <button
                        onClick={handleRepeat}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                      <Volume2 className="w-5 h-5" />
                      Repeat
                    </button>
                    <button
                        onClick={handleSpeakSentence}
                        disabled={isPreparingWords || !generatedSentences[currentIndex]}
                        className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-300 text-white font-semibold py-4 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                      Sentence (G)
                    </button>
                    <button
                        onClick={handleNext}
                        className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors"
                    >
                      Next →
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
