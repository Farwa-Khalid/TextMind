import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftIcon, PaperAirplaneIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import api from '../services/api';

const ChatPage = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [conversationId, setConversationId] = useState(null);
  const [phase, setPhase] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isStarting, setIsStarting] = useState(true);
  const [error, setError] = useState('');
  const [exercises, setExercises] = useState([]);
  const [completedDimensions, setCompletedDimensions] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [summary, setSummary] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, exercises, phase]);

  useEffect(() => {
    const startChat = async () => {
      setIsStarting(true);
      setError('');
      try {
        const res = await api.post('/ml/chatbot/start', {});
        const { conversation_id, message, question, phase: p } = res.data;

        setConversationId(conversation_id);
        setPhase(p || 'initial_assessment');

        const initial = [];
        if (message) initial.push({ role: 'assistant', content: message });
        if (question) initial.push({ role: 'assistant', content: question });
        setMessages(initial);
      } catch (err) {
        setError(err.response?.data?.detail || 'Could not start chat. Please try again.');
      } finally {
        setIsStarting(false);
      }
    };
    startChat();
  }, []);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading || !conversationId) return;
    if (phase !== 'initial_assessment' && phase !== 'reassessment') return;

    const userMessage = { role: 'user', content: trimmed };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setError('');

    try {
      const res = await api.post('/ml/chatbot/message', {
        conversation_id: conversationId,
        message: trimmed,
      });

      const { message, question, phase: p, baseline_results, comparison: cmp, summary: sum } = res.data;

      const newMessages = [];
      if (message) newMessages.push({ role: 'assistant', content: message });
      if (question) newMessages.push({ role: 'assistant', content: question });

      if (baseline_results?.results) {
        const lines = Object.entries(baseline_results.results)
          .filter(([, v]) => v && v.score !== null)
          .map(([dim, v]) => {
            const label = dim.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
            return `• ${label}: ${Math.round(v.score * 100)}%`;
          });
        const body = lines.length > 0 ? lines.join('\n') : 'Not enough relevant responses to calculate scores.';
        newMessages.push({
          role: 'assistant',
          content: `📊 Baseline Results\n\n${body}`,
        });
      }

      setMessages((prev) => [...prev, ...newMessages]);
      if (p) setPhase(p);
      if (cmp) setComparison(cmp);
      if (sum) setSummary(sum);
    } catch (err) {
      setError(err.response?.data?.detail || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAction = async (action, dimension = null) => {
    if (!conversationId || isLoading) return;
    setIsLoading(true);
    setError('');

    try {
      const res = await api.post('/ml/chatbot/action', {
        conversation_id: conversationId,
        action,
        dimension,
      });

      const { message, question, phase: p, recommendations, completed_exercises, comparison: cmp, summary: sum } = res.data;

      if (recommendations) setExercises(recommendations);
      if (completed_exercises) setCompletedDimensions(completed_exercises);
      if (cmp) setComparison(cmp);
      if (sum) setSummary(sum);
      if (p) setPhase(p);

      if (message) {
        const newMessages = [{ role: 'assistant', content: message }];
        if (question) newMessages.push({ role: 'assistant', content: question });
        setMessages((prev) => [...prev, ...newMessages]);
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Action failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const isExerciseCompleted = (dimension) => completedDimensions.includes(dimension);
  const allExercisesDone = exercises.length > 0 && exercises.every((ex) => isExerciseCompleted(ex.dimension));
  const inputDisabled = isStarting || isLoading || !conversationId
    || (phase !== 'initial_assessment' && phase !== 'reassessment');

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 bg-gradient-to-br from-primary-50 via-white to-secondary-50/30">
      <div className="max-w-4xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col h-[750px]">

        {/* HEADER */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
            </Link>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">💬 Chat Session</h2>
              {phase && <p className="text-xs text-gray-400 capitalize">{phase.replace(/_/g, ' ')}</p>}
            </div>
          </div>
          <Link to="/dashboard" className="text-sm text-gray-400 hover:text-gray-600 transition-colors">
            ✕ Close
          </Link>
        </div>

        {/* MESSAGES + CARDS */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
          {isStarting && (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-gray-500 text-sm">Starting chat...</p>
            </div>
          )}

          {!isStarting && messages.length === 0 && !error && (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="text-6xl mb-4">💬</div>
              <p className="text-gray-500 text-sm">No messages yet</p>
            </div>
          )}

          {/* MESSAGE THREAD */}
          <div className="space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-primary-600 text-white rounded-br-sm'
                    : 'bg-white border border-gray-200 text-gray-800 rounded-bl-sm'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
          </div>

{/* TRANSITION BUTTON (phase === 'assessment_complete') */}
{phase === 'assessment_complete' && (
  <div className="mt-6 bg-white rounded-2xl border border-gray-200 p-6">
    <p className="text-sm text-gray-600 mb-4">
      Your initial assessment is complete. Based on your responses, we'll now
      show you some personalized exercises to help with the areas that need the most attention.
    </p>
    <button
      onClick={() => handleAction('start_exercises')}
      disabled={isLoading}
      className="w-full py-3 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-300 text-white font-medium rounded-lg transition-all"
    >
      {isLoading ? 'Loading exercises...' : 'Start Exercises →'}
    </button>
  </div>
)}


          {/* EXERCISE CARDS (phase === 'exercises') */}
          {phase === 'exercises' && exercises.length > 0 && (
            <div className="mt-6 space-y-4">
              <p className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
                Your Personalized Exercises
              </p>
              {exercises.map((ex) => {
                const done = isExerciseCompleted(ex.dimension);
                return (
                  <div
                    key={ex.dimension}
                    className={`rounded-2xl border p-5 bg-white transition-all ${
                      done ? 'border-green-200 bg-green-50/40' : 'border-gray-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className={`font-semibold ${done ? 'text-green-700' : 'text-gray-900'}`}>
                          {ex.title}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">{ex.description}</p>
                        <p className="text-sm text-primary-600 mt-2 italic">{ex.activity}</p>
                      </div>
                      {done ? (
                        <div className="flex items-center gap-1 text-green-600 text-sm font-medium flex-shrink-0">
                          <CheckCircleIcon className="w-5 h-5" />
                          Done
                        </div>
                      ) : (
                        <button
                          onClick={() => handleAction('complete_exercise', ex.dimension)}
                          disabled={isLoading}
                          className="px-4 py-2 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-300 text-white text-sm font-medium rounded-lg transition-all flex-shrink-0"
                        >
                          Mark as done
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {allExercisesDone && (
                <div className="pt-4 border-t border-gray-200">
                  <button
                    onClick={() => handleAction('start_reassessment')}
                    disabled={isLoading}
                    className="w-full py-3 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-300 text-white font-medium rounded-lg transition-all"
                  >
                    Continue to Reassessment →
                  </button>
                </div>
              )}
            </div>
          )}

          {/* COMPARISON CARD (phase === 'reassessment_complete') */}
          {phase === 'reassessment_complete' && comparison && comparison.length > 0 && (
            <div className="mt-6 bg-white rounded-2xl border border-gray-200 p-5">
              <p className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-4">
                Progress Comparison
              </p>
              <div className="space-y-2">
                {comparison.map((c) => {
                  const color =
                    c.interpretation === 'improved' ? 'text-green-600'
                    : c.interpretation === 'increased' ? 'text-red-600'
                    : 'text-gray-500';
                  return (
                    <div key={c.dimension} className="flex items-center justify-between text-sm py-1">
                      <span className="text-gray-700 capitalize">{c.dimension.replace(/_/g, ' ')}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-gray-400">
                          {Math.round((c.baseline_score ?? 0) * 100)}% → {Math.round((c.reassessment_score ?? 0) * 100)}%
                        </span>
                        <span className={`font-medium ${color}`}>{c.interpretation}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {isLoading && (
            <div className="flex justify-start mt-4">
              <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-sm px-4 py-3">
                <span className="inline-block w-4 h-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* ERROR */}
        {error && (
          <div className="px-6 py-2 bg-red-50 border-t border-red-100 text-red-700 text-xs">
            {error}
          </div>
        )}

        {/* INPUT */}
        <div className="bg-white border-t border-gray-200 px-6 py-4 flex items-center gap-3 flex-shrink-0">
          <input
            type="text"
            placeholder={
              isStarting
                ? 'Connecting...'
                : phase === 'exercises'
                  ? 'Mark exercises as done above, or use the button below'
                  : phase === 'assessment_complete'
                    ? 'Click "Start Exercises" above to continue'
                    : isLoading
                      ? 'Waiting for response...'
                      : 'Type your response...'
            }
            className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors outline-none disabled:bg-gray-50 disabled:cursor-not-allowed"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={inputDisabled}
          />
          <button
            onClick={handleSend}
            disabled={inputDisabled || !input.trim()}
            className="p-2.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            aria-label="Send"
          >
            <PaperAirplaneIcon className="w-5 h-5" />
          </button>
        </div>

      </div>
    </div>
  );
};

export default ChatPage;