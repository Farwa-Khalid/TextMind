import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftIcon, PaperAirplaneIcon } from '@heroicons/react/24/outline';
import api from '../services/api';

const ChatPage = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [conversationId, setConversationId] = useState(null);
  const [phase, setPhase] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isStarting, setIsStarting] = useState(true);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);
  const [finalResult, setFinalResult] = useState(null); 
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, phase, finalResult]);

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
    if (phase !== 'initial_assessment') return;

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

      // YAHAN RESULT EXTRACT KIYA HAI
      const { message, question, phase: p, result } = res.data;

      const newMessages = [];
      if (message) newMessages.push({ role: 'assistant', content: message });
      if (question) newMessages.push({ role: 'assistant', content: question });

      setMessages((prev) => [...prev, ...newMessages]);
      if (p) setPhase(p);
      if (result) setFinalResult(result); // YAHAN RESULT SAVE KIYA HAI
    } catch (err) {
      setError(err.response?.data?.detail || 'Something went wrong. Please try again.');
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

  const inputDisabled = isStarting || isLoading || !conversationId || phase === 'assessment_complete';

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

        {/* MESSAGES */}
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
            {messages.map((msg, i) => {
              return (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-primary-600 text-white rounded-br-sm'
                      : 'bg-white border border-gray-200 text-gray-800 rounded-bl-sm'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              );
            })}
          </div>

          {/* ASSESSMENT COMPLETE STATE WITH RESULT */}
          {phase === 'assessment_complete' && (
            <div className="mt-6 flex flex-col items-center justify-center space-y-4">
              <div className="bg-green-50 rounded-2xl border border-green-200 p-6 text-center w-full max-w-md">
                <h3 className="text-green-800 font-bold text-lg mb-2">Assessment Complete</h3>
                <p className="text-green-700 text-sm">
                  Thank you for participating. We have gathered enough information for this session.
                </p>
              </div>

              {/* FINAL RESULT CARD */}
                           {/* FINAL RESULT CARD */}
              {finalResult && (
                <div className="w-full max-w-md rounded-2xl p-6 text-center shadow-lg text-white"
                  style={{
                    backgroundImage: finalResult.neurotic_score > 66 
                      ? 'linear-gradient(to bottom right, #dc2626, #e11d48)' // Red
                      : finalResult.neurotic_score > 40 
                      ? 'linear-gradient(to bottom right, #f59e0b, #f97316)' // Yellow
                      : 'linear-gradient(to bottom right, #16a34a, #059669)' // Green
                  }}
                >
                  <p className="text-xs font-medium uppercase tracking-wider text-white/80 mb-2">
                    Neuroticism Probability
                  </p>
                  <p className="text-5xl font-extrabold mb-2">{finalResult.neurotic_score}%</p>
                  
                  <p className="text-sm font-bold bg-white/20 inline-block px-4 py-1.5 rounded-full mb-3">
                    {finalResult.prediction}
                  </p>

                  <p className="text-xs text-white/90 font-medium bg-black/10 p-2 rounded-lg leading-relaxed">
                    {finalResult.prediction === 'Non-Neurotic' 
                      ? "Your probability score is below the 50% threshold. This indicates emotionally stable and low neurotic traits." 
                      : "Your probability score is above the 50% threshold. This indicates higher levels of emotional sensitivity."}
                  </p>

                  <p className="text-xs text-white/70 font-medium mt-3">
                    Model Confidence: {finalResult.confidence}%
                  </p>
                </div>
              )}
            </div>
          )}

          {isLoading && (
            <div className="flex justify-start mt-4">
              <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-sm px-4 py-3">
                <span className="inline-block w-4 h-4 border-2 border-primary-600 border-t-transparent rounded-full animate-spin" />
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
                : phase === 'assessment_complete'
                  ? 'Assessment complete. '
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