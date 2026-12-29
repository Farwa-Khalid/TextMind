import { useState, useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeftIcon,
  ChatBubbleLeftRightIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';
import api from '../services/api';
import ExplainableText from '../components/ExplainableText';
import { motion, AnimatePresence } from 'framer-motion';
import EmojiPicker from '../components/EmojiPicker';

const AnalyzePage = () => {
  const { module } = useParams();
  const [textInput, setTextInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  
  // SHAP states
  const [explanation, setExplanation] = useState(null);
  const [isExplaining, setIsExplaining] = useState(false);
  const [explainError, setExplainError] = useState('');
   
  // EMOJI PICKER STATES
  const textareaRef = useRef(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const [liveScore, setLiveScore] = useState(0.5); 
  const [liveLabel, setLiveLabel] = useState('Neutral');

  const moduleConfig = {
    emotion: {
      title: 'Emotion Analysis',
      icon: '😊',
      color: 'red',
      description: 'Analyze emotional patterns in your text',
      inputMethods: ['text'],
    },
    sentiment: {
      title: 'Sentiment Analysis',
      icon: '👍',
      color: 'blue',
      description: 'Measure the positive or negative tone',
      inputMethods: ['text'],
    },
    toxicity: {
      title: 'Toxicity Analysis',
      icon: '⚠️',
      color: 'purple',
      description: 'Detect harmful or offensive language',
      inputMethods: ['text'],
    },
    neuroticism: {
      title: 'Neuroticism Analysis',
      icon: '🧠',
      color: 'primary',
      description: 'Analyze personality traits from text',
      inputMethods: ['text', 'chatbot'],
    },
  };

  const moduleBg = {
    emotion: new URL('../assets/emotions.jpg', import.meta.url).href,
    sentiment: new URL('../assets/sentiment.jpg', import.meta.url).href,
    toxicity: new URL('../assets/toxicity.jpg', import.meta.url).href,
    neuroticism: new URL('../assets/neuroticism.jpg', import.meta.url).href,
  };

  const config = moduleConfig[module] || moduleConfig.neuroticism;

  useEffect(() => {
    if (module !== 'sentiment' || !textInput.trim()) {
      setLiveScore(0.5); 
      setLiveLabel('Neutral');
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await api.post('/ml/analyze/sentiment/live', { text: textInput });
        
        const isPositive = res.data?.label === 'POSITIVE' || res.data?.label === 'Positive';
        const scoreValue = res.data?.score || 0; 
        const scorePercent = scoreValue / 100; 
        
        const gaugePercent = isPositive ? scorePercent : (1 - scorePercent);
        
        setLiveScore(isNaN(gaugePercent) ? 0.5 : gaugePercent); 
        setLiveLabel(res.data?.label || 'Neutral');
      } catch (err) {
        console.log("Live API failed");
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [textInput, module]);

  const handleAnalyze = async () => {
    if (!textInput.trim()) return;
    setIsAnalyzing(true);
    setError('');
    setResult(null);
    setExplanation(null);

    try {
      let endpoint = '/ml/analyze';
      if (module === 'emotion') endpoint = '/ml/analyze/emotion';
      else if (module === 'sentiment') endpoint = '/ml/analyze/sentiment';
      else if (module === 'toxicity') endpoint = '/ml/analyze/toxicity';

      const res = await api.post(endpoint, { text: textInput });
      
      if (module === 'neuroticism' || !module) {
        setResult(res.data?.neuroticism);
      } else if (module === 'emotion') {
        setResult(res.data?.emotion);
      } else if (module === 'sentiment') {
        setResult(res.data?.sentiment);
      } else if (module === 'toxicity') {
        setResult(res.data?.toxicity);
      }

    } catch (err) {
      setError(err.response?.data?.detail || 'Analysis failed. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleExplain = async () => {
    if (!textInput.trim() || module === 'neuroticism' || !module) return;
    setIsExplaining(true);
    setExplainError('');
    try {
      const res = await api.post(`/ml/explain/${module}`, { text: textInput });
      setExplanation(res.data);
    } catch (err) {
      setExplainError(err.response?.data?.detail || 'Could not generate explanation');
    } finally {
      setIsExplaining(false);
    }
  };

  const handleChatbotClick = () => {
    window.location.href = '/chat?module=neuroticism';
  };

  const insertEmoji = (emoji) => {
    const textarea = textareaRef.current;
    if (!textarea) {
      setTextInput((prev) => prev + emoji);
      setShowEmojiPicker(false);
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const newText = textInput.slice(0, start) + emoji + textInput.slice(end);
    setTextInput(newText);
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + emoji.length, start + emoji.length);
    }, 0);
    setShowEmojiPicker(false);
  };

  const getResultColor = () => {
    if (!result) return '';
    return result.prediction === 'Neurotic'
      ? 'bg-red-50 border-red-200 text-red-700'
      : 'bg-green-50 border-green-200 text-green-700';
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center py-12 px-4 bg-gradient-to-br from-primary-50 via-white to-secondary-50/30">

      {/* ===== MODULE-SPECIFIC BACKGROUND IMAGE ===== */}
      <div
        className="absolute inset-0 opacity-[0.25] bg-cover bg-center bg-no-repeat pointer-events-none"
        style={{ backgroundImage: `url(${moduleBg[module] || moduleBg.neuroticism})` }}
      />

      {/* ===== MAIN CARD ===== */}
      <div className="relative z-10 max-w-4xl w-full bg-white rounded-3xl shadow-2xl overflow-visible border border-gray-100">

        {/* HEADER */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-3xl">
          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">{config.icon}</span>
                <h2 className="text-xl font-semibold text-gray-900">{config.title}</h2>
              </div>
              <p className="text-sm text-gray-500">{config.description}</p>
            </div>
          </div>
        </div>

        {/* CONTENT */}
        <div className="p-6">

          {/* TEXT INPUT - WITH EMOJI PICKER */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Enter Text for Analysis
            </label>
            <div className="relative">
              <textarea
                ref={textareaRef}
                rows={5}
                placeholder="Paste your text here for analysis..."
                className="w-full px-4 py-3 pr-24 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
              />
              
              {module === 'emotion' && (
                <button
                  type="button"
                  onClick={() => setShowEmojiPicker((prev) => !prev)}
                  onMouseDown={(e) => e.stopPropagation()}
                  className="absolute top-2 right-2 flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-primary-50 hover:border-primary-400 transition-all z-10 group"
                  title="Insert emoji"
                >
                  <span className="text-lg leading-none">😊</span>
                  <span className="text-xs font-medium text-gray-600 group-hover:text-primary-600">
                    Emoji
                  </span>
                </button>
              )}
              
              {module === 'emotion' && showEmojiPicker && (
                <EmojiPicker
                  onSelect={insertEmoji}
                  onClose={() => setShowEmojiPicker(false)}
                />
              )}
            </div>
            <p className="text-xs text-gray-400 mt-1">
              {textInput.length} characters
            </p>
          </div>

          {/* LIVE SENTIMENT GAUGE */}
          {module === 'sentiment' && (
            <div className="mt-4 mb-6 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center">
              <h3 className="text-sm font-semibold text-gray-600 mb-2">Live Tone Meter</h3>
              
              <div className="relative w-64 h-32 flex justify-center overflow-hidden">
                <svg viewBox="0 0 100 50" className="w-full h-full">
                  <path
                    d="M 10 45 A 35 35 0 0 1 90 45"
                    fill="none"
                    stroke="#F3F4F6"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 10 45 A 35 35 0 0 1 90 45"
                    fill="none"
                    stroke={liveScore < 0.4 ? '#EF4444' : liveScore > 0.6 ? '#10B981' : '#F59E0B'}
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray="125.6"
                    strokeDashoffset={125.6 - (liveScore * 125.6)}
                    className="transition-all duration-700 ease-out"
                  />
                </svg>
                
                <div className="absolute bottom-0 flex flex-col items-center">
                  <span className={`text-2xl font-extrabold ${
                    liveScore < 0.4 ? 'text-red-500' : liveScore > 0.6 ? 'text-green-500' : 'text-yellow-500'
                  } transition-colors duration-500`}>
                    {Math.round(liveScore * 100)}%
                  </span>
                  <span className="text-xs font-bold text-gray-400 tracking-wider uppercase mt-1">
                    {liveLabel}
                  </span>
                </div>
              </div>
              
              <p className="text-xs text-gray-400 text-center mt-4">
                This meter updates as you type. Click 'Analyze' to save the final result.
              </p>
            </div>
          )}

          {/* ALTERNATIVE INPUT: CHATBOT */}
          {config.inputMethods.includes('chatbot') && (
            <div
              onClick={handleChatbotClick}
              className="border-2 border-gray-300 rounded-xl p-6 text-center hover:border-primary-400 hover:bg-primary-50 transition-all cursor-pointer mb-4"
            >
              <ChatBubbleLeftRightIcon className="w-10 h-10 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600">Chat with AI</p>
              <p className="text-xs text-gray-400">
                Answer questions conversationally instead of typing one block of text
              </p>
              <span className="inline-block mt-2 px-4 py-1.5 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700 transition-all">
                Start Chat →
              </span>
            </div>
          )}

          {/* ANALYZE BUTTON */}
          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing || !textInput.trim()}
            className="w-full py-3 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-300 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
          >
            {isAnalyzing ? (
              <span className="flex items-center justify-center gap-2">
                <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Analyzing...
              </span>
            ) : (
              `Analyze ${config.title}`
            )}
          </button>

          {/* ERROR */}
          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
              {error}
            </div>
          )}

          {/* ================= RESULTS FOR ALL MODULES ================= */}
          
          {/* Neuroticism Result */}
          {(module === 'neuroticism' || !module) && result && (
            <motion.div 
              initial={{ opacity: 0, y: 30 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ duration: 0.5, type: "spring" }}
              className={`mt-6 p-5 rounded-2xl border ${getResultColor()}`}
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl">
                  {result.prediction === 'Neurotic' ? '🧠' : '😌'}
                </span>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider opacity-70">Prediction</p>
                  <p className="text-xl font-bold">{result.prediction}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 mt-4 text-sm">
                <div className="bg-white/60 rounded-lg p-3 text-center">
                  <p className="text-xs text-gray-500 mb-1">Confidence</p>
                  <p className="font-bold text-lg">{result.confidence || 0}%</p>
                </div>
                <div className="bg-white/60 rounded-lg p-3 text-center">
                  <p className="text-xs text-gray-500 mb-1">Neurotic</p>
                  <p className="font-bold text-lg">{result.neurotic_probability || 0}%</p>
                </div>
                <div className="bg-white/60 rounded-lg p-3 text-center">
                  <p className="text-xs text-gray-500 mb-1">Non-Neurotic</p>
                  <p className="font-bold text-lg">{result.non_neurotic_probability || 0}%</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Emotion Result */}
          {module === 'emotion' && result && (
            <motion.div 
              initial={{ opacity: 0, y: 30 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ duration: 0.5, type: "spring" }}
              className="mt-6 p-5 rounded-2xl border bg-blue-50 border-blue-200 text-blue-800"
            >
              {(() => {
                let predictions = [];
                if (Array.isArray(result)) {
                  predictions = result;
                } else if (result.predictions && Array.isArray(result.predictions)) {
                  predictions = result.predictions;
                } else if (result.label) {
                  predictions = [result];
                }

                if (predictions.length === 0) {
                  return <p className="text-sm">No emotions detected. Check console for data.</p>;
                }

                return (
                  <>
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-3xl">😊</span>
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider opacity-70">Top Emotion</p>
                        <p className="text-xl font-bold capitalize">{predictions[0]?.label}</p>
                      </div>
                    </div>
                    <div className="bg-white/60 rounded-lg p-3 text-center inline-block mt-2">
                      <p className="text-xs text-gray-500 mb-1">Confidence</p>
                      <p className="font-bold text-lg">{Math.round((predictions[0]?.score || 0) * 100)}%</p>
                    </div>
                    {predictions.length > 1 && (
                      <div className="mt-4">
                        <p className="text-sm font-medium mb-2">Other detected emotions:</p>
                        <div className="flex flex-wrap gap-2">
                          {predictions.slice(1, 4).map((emo, idx) => (
                            <span key={idx} className="bg-white/50 px-3 py-1 rounded-full text-sm capitalize">
                              {emo.label} ({Math.round((emo.score || 0) * 100)}%)
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}
            </motion.div>
          )}

          {/* Sentiment Result */}
          {module === 'sentiment' && result && (
            <motion.div 
              initial={{ opacity: 0, y: 30 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ duration: 0.5, type: "spring" }}
              className={`mt-6 p-5 rounded-2xl border ${
                result.is_mixed ? 'bg-amber-50 border-amber-200 text-amber-800' :
                (result.predictions?.[0]?.label || result.label) === 'POSITIVE' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {(() => {
                let topLabel = result.predictions?.[0]?.label || result.label || 'UNKNOWN';
                let topScore = result.predictions?.[0]?.score || result.score || 0;
                const isMixed = result.is_mixed === true;

                return (
                  <>
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-3xl">{isMixed ? '⚖️' : topLabel === 'POSITIVE' ? '👍' : '👎'}</span>
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider opacity-70">Sentiment</p>
                        <p className="text-xl font-bold capitalize">{isMixed ? 'MIXED' : topLabel}</p>
                        {isMixed && (
                          <p className="text-xs opacity-80">Overall leans {topLabel}</p>
                        )}
                      </div>
                    </div>
                    {isMixed && (
                      <div className="flex flex-wrap gap-2 mb-2 text-sm">
                        {(result.positive || []).map((w, i) => (
                          <span key={`p${i}`} className="px-2 py-0.5 rounded-full bg-green-100 text-green-800 border border-green-200">+ {w}</span>
                        ))}
                        {(result.negative || []).map((w, i) => (
                          <span key={`n${i}`} className="px-2 py-0.5 rounded-full bg-red-100 text-red-800 border border-red-200">− {w}</span>
                        ))}
                      </div>
                    )}
                    <div className="bg-white/60 rounded-lg p-3 text-center inline-block mt-2">
                      <p className="text-xs text-gray-500 mb-1">{isMixed ? `Model confidence (${topLabel})` : 'Confidence'}</p>
                      <p className="font-bold text-lg">{Math.round(topScore * 100)}%</p>
                    </div>
                  </>
                );
              })()}
            </motion.div>
          )}

          {/* Toxicity Result */}
          {module === 'toxicity' && result && (
            <motion.div 
              initial={{ opacity: 0, y: 30 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ duration: 0.5, type: "spring" }}
              className={`mt-6 p-5 rounded-2xl border ${
                (result.predictions?.[0]?.score || result.score || 0) > 0.5 ? 'bg-red-50 border-red-200 text-red-800' : 'bg-green-50 border-green-200 text-green-800'
              }`}
            >
              {(() => {
                let topScore = result.predictions?.[0]?.score || result.score || 0;
                let isToxic = topScore > 0.5;

                return (
                  <>
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-3xl">{isToxic ? '⚠️' : '✅'}</span>
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider opacity-70">Toxicity Prediction</p>
                        <p className="text-xl font-bold">{isToxic ? 'Toxic' : 'Not Toxic'}</p>
                      </div>
                    </div>
                    <div className="bg-white/60 rounded-lg p-3 text-center inline-block mt-2">
                      <p className="text-xs text-gray-500 mb-1">Overall Score</p>
                      <p className="font-bold text-lg">{Math.round(topScore * 100)}%</p>
                    </div>
                    
                    {result.is_sarcastic && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="mt-4 p-4 bg-yellow-50 border border-yellow-300 text-yellow-800 rounded-xl flex items-start gap-3 shadow-sm"
                      >
                        <span className="text-3xl">🎭</span>
                        <div>
                          <p className="font-bold text-sm">Sarcasm / Irony Detected!</p>
                          <p className="text-xs mt-1">
                            Our model detected hidden sarcasm in this text (Confidence: {Math.round((result.sarcasm_score || 0) * 100)}%). This is often flagged as passive-aggressive behavior.
                          </p>
                        </div>
                      </motion.div>
                    )}

                    {result.predictions && result.predictions.length > 1 && (
                      <div className="mt-4">
                        <p className="text-sm font-medium mb-2">Other detected categories:</p>
                        <div className="flex flex-wrap gap-2">
                          {result.predictions.slice(1, 4).map((tox, idx) => (
                            <span key={idx} className="bg-white/50 px-3 py-1 rounded-full text-sm capitalize">
                              {tox.label.replace('_', ' ')} ({Math.round((tox.score || 0) * 100)}%)
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}
            </motion.div>
          )}

          {/* ================= EXPLAINABILITY SECTION (SHAP) ================= */}
          {result && module !== 'neuroticism' && (
            <div className="mt-8 border-t border-gray-100 pt-6">
              {!explanation && (
                <button
                  onClick={handleExplain}
                  disabled={isExplaining}
                  className="w-full flex items-center justify-center gap-2 bg-primary-600 text-white font-medium py-3 px-6 rounded-xl shadow-md hover:bg-primary-700 transition-colors duration-200 disabled:bg-primary-400 disabled:cursor-not-allowed"
                >
                  {isExplaining ? (
                    <>
                      <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Analyzing Neural Network...</span>
                    </>
                  ) : (
                    <>
                      <SparklesIcon className="w-5 h-5 text-yellow-300" />
                      <span>Why did the model predict this?</span>
                    </>
                  )}
                </button>
              )}

              {explainError && (
                <div className="mt-3 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
                  {explainError}
                </div>
              )}

              <AnimatePresence>
                {explanation && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0, y: -20 }}
                    animate={{ opacity: 1, height: "auto", y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -20 }}
                    transition={{ duration: 0.4 }}
                    className="mt-4 bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 rounded-2xl p-6 shadow-sm overflow-hidden"
                  >
                    <div className="flex justify-between items-center mb-5 pb-4 border-b border-gray-200">
                      <div className="flex items-center gap-2">
                        <SparklesIcon className="w-5 h-5 text-primary-600" />
                        <p className="text-sm font-bold text-gray-800 uppercase tracking-wider">
                          Aspect-Based Reasoning (SHAP)
                        </p>
                      </div>
                      <button 
                        onClick={() => setExplanation(null)} 
                        className="text-xs font-semibold text-gray-500 hover:text-gray-800 bg-white px-3 py-1.5 rounded-lg shadow-sm border border-gray-200 transition-colors"
                      >
                        Hide
                      </button>
                    </div>
                    
                    {explanation.sentence_label && (
                      <div className="mb-4">
                        <span className={`inline-block px-3 py-1 rounded-full text-sm font-bold border ${
                          explanation.is_mixed ? 'bg-amber-50 border-amber-300 text-amber-800' :
                          explanation.sentence_label === 'POSITIVE' ? 'bg-green-50 border-green-200 text-green-700' :
                          'bg-red-50 border-red-200 text-red-700'
                        }`}>
                          {explanation.is_mixed
                            ? `MIXED · leans ${explanation.overall_label} (${Math.round((explanation.confidence || 0) * 100)}%)`
                            : explanation.sentence_label}
                        </span>
                      </div>
                    )}

                    {explanation.is_mixed && explanation.contrast?.clauses && (
                      <div className="mb-4">
                        <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider font-semibold">
                          Clauses split at "{explanation.contrast.word}"
                        </p>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {explanation.contrast.clauses.map((c, idx) => (
                            <div key={idx} className={`p-3 rounded-lg border text-sm ${
                              c.polarity === 'positive' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'
                            }`}>
                              <p className="font-medium">"{c.text}"</p>
                              <p className="text-xs mt-1 capitalize">{c.polarity} · {Math.round(c.confidence * 100)}%</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {explanation.summary && (
                      <div className="mb-4 p-3 bg-white rounded-lg border border-gray-100 text-sm text-gray-700">
                        <span className="font-semibold text-gray-900">AI Summary: </span> 
                        {explanation.summary}
                      </div>
                    )}

                    {explanation.aspects && explanation.aspects.length > 0 && (
                      <div>
                        <p className="text-xs text-gray-500 mb-3 uppercase tracking-wider font-semibold">Detected Aspects</p>
                        <div className="flex flex-wrap gap-2">
                          {explanation.aspects.map((aspect, idx) => (
                            <motion.span 
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: idx * 0.1 }}
                              key={idx} 
                              className={`px-3 py-1 rounded-full text-sm font-medium border ${
                                aspect.polarity === 'positive' ? 'bg-green-50 border-green-200 text-green-700' : 
                                aspect.polarity === 'negative' ? 'bg-red-50 border-red-200 text-red-700' : 
                                aspect.polarity === 'mixed' ? 'bg-amber-50 border-amber-300 text-amber-800' :
                                'bg-gray-100 border-gray-300 text-gray-700'
                              }`}
                            >
                              {aspect.aspect} ({aspect.polarity})
                              {aspect.opinions?.length > 0 && (
                                <span className="ml-1 font-normal">
                                  {': '}
                                  {aspect.opinions.map((o, i) => (
                                    <span key={i} className={o.polarity === 'positive' ? 'text-green-700' : o.polarity === 'negative' ? 'text-red-700' : 'text-gray-600'}>
                                      {i > 0 ? ', ' : ''}{o.word} {o.polarity === 'positive' ? '+' : o.polarity === 'negative' ? '−' : ''}
                                    </span>
                                  ))}
                                </span>
                              )}
                            </motion.span>
                          ))}
                        </div>
                      </div>
                    )}

                    {explanation.attributions && (
                      <div className="mt-4">
                        <p className="text-xs text-gray-500 mb-2">Word-level contributions:</p>
                        <ExplainableText
                          text={textInput}
                          attributions={explanation.attributions}
                        />
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default AnalyzePage;
