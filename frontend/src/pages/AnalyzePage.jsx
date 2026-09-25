import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeftIcon,
  ChatBubbleLeftRightIcon,
} from '@heroicons/react/24/outline';
import api from '../services/api';

const AnalyzePage = () => {
  const { module } = useParams();
  const [textInput, setTextInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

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

  const config = moduleConfig[module] || moduleConfig.neuroticism;
  const isNeuroticism = module === 'neuroticism' || !module;

  const handleAnalyze = async () => {
    if (!textInput.trim()) return;
    setIsAnalyzing(true);
    setError('');
    setResult(null);

    try {
      if (isNeuroticism) {
        const res = await api.post('/ml/analyze', { text: textInput });
        setResult(res.data.neuroticism);
      } else {
        setError(`${config.title} is coming soon. Try Neuroticism for now.`);
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          'Analysis failed. Please try again.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleChatbotClick = () => {
    window.location.href = '/chat?module=neuroticism';
  };

  const getResultColor = () => {
    if (!result) return '';
    return result.prediction === 'Neurotic'
      ? 'bg-red-50 border-red-200 text-red-700'
      : 'bg-green-50 border-green-200 text-green-700';
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 bg-gradient-to-br from-primary-50 via-white to-secondary-50/30">
      <div className="max-w-4xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">

        {/* HEADER */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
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

          {/* TEXT INPUT */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Enter Text for Analysis
            </label>
            <textarea
              rows={5}
              placeholder="Paste your text here for analysis..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
            />
            <p className="text-xs text-gray-400 mt-1">
              {textInput.length} characters
            </p>
          </div>

          {/* ALTERNATIVE INPUT: CHATBOT (Neuroticism only) */}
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

          {/* RESULT */}
          {result && (
            <div className={`mt-6 p-5 rounded-2xl border ${getResultColor()}`}>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl">
                  {result.prediction === 'Neurotic' ? '🧠' : '😌'}
                </span>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider opacity-70">
                    Prediction
                  </p>
                  <p className="text-xl font-bold">{result.prediction}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 mt-4 text-sm">
                <div className="bg-white/60 rounded-lg p-3 text-center">
                  <p className="text-xs text-gray-500 mb-1">Confidence</p>
                  <p className="font-bold text-lg">{result.confidence}%</p>
                </div>
                <div className="bg-white/60 rounded-lg p-3 text-center">
                  <p className="text-xs text-gray-500 mb-1">Neurotic</p>
                  <p className="font-bold text-lg">{result.neurotic_probability}%</p>
                </div>
                <div className="bg-white/60 rounded-lg p-3 text-center">
                  <p className="text-xs text-gray-500 mb-1">Non-Neurotic</p>
                  <p className="font-bold text-lg">{result.non_neurotic_probability}%</p>
                </div>
              </div>

              <p className="text-xs mt-4 opacity-70">
                This is an AI prediction, not a clinical diagnosis.
              </p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default AnalyzePage;