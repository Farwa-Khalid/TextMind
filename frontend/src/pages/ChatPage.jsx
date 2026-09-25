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

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Start conversation on mount
  useEffect(() => {
    const startChat = async () => {
      setIsStarting(true);
      setError('');
      try {
        const res = await api.post('/ml/chatbot/start', {});
        const { conversation_id, message, question, phase: p } = res.data;

        setConversationId(conversation_id);
        setPhase(p || '');

        const initial = [];
        if (message) initial.push({ role: 'assistant', content: message });
        if (question) initial.push({ role: 'assistant', content: question });
        setMessages(initial);
      } catch (err) {
        setError(
          err.response?.data?.detail ||
            'Could not start chat. Please try again.'
        );
      } finally {
        setIsStarting(false);
      }
    };
    startChat();
  }, []);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading || !conversationId) return;

    // Optimistically add user message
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

      const { message, question, phase: p, baseline_results } = res.data;

      const newMessages = [];
      if (message) newMessages.push({ role: 'assistant', content: message });
      if (question) newMessages.push({ role: 'assistant', content: question });

      if (baseline_results) {
        const b = baseline_results;
        const summaryText =
          typeof b === 'object'
            ? Object.entries(b)
                .map(([k, v]) => `${k.replace(/_/g, ' ')}: ${v}`)
                .join('\n')
            : String(b);
        newMessages.push({
          role: 'assistant',
          content: `📊 Baseline Results\n${summaryText}`,
        });
      }

      setMessages((prev) => [...prev, ...newMessages]);
      if (p) setPhase(p);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          'Something went wrong. Please try again.'
      );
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

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 bg-gradient-to-br from-primary-50 via-white to-secondary-50/30">
      <div className="max-w-4xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col h-[700px]">

        {/* HEADER */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
            </Link>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                💬 Chat Session
              </h2>
              {phase && (
                <p className="text-xs text-gray-400 capitalize">
                  {phase.replace(/_/g, ' ')}
                </p>
              )}
            </div>
          </div>
          <Link
            to="/dashboard"
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
          >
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

          <div className="space-y-4">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-primary-600 text-white rounded-br-sm'
                      : 'bg-white border border-gray-200 text-gray-800 rounded-bl-sm'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-sm px-4 py-3">
                  <span className="inline-block w-4 h-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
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
                : isLoading
                  ? 'Waiting for response...'
                  : 'Type your response...'
            }
            className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors outline-none"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isStarting || isLoading || !conversationId}
          />
          <button
            onClick={handleSend}
            disabled={isStarting || isLoading || !input.trim() || !conversationId}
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