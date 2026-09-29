import { useState } from 'react';
import { EnvelopeIcon, UserIcon, ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline';
import api from '../services/api';

const contactBg = new URL('../assets/features-bg.jpg', import.meta.url).href;

const ContactPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState(null); // 'success' | 'error'

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSending(true);
    setStatus(null);

    try {
      await api.post('/contact', { name, email, message });
      setStatus('success');
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setStatus('error');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="relative min-h-screen">

      {/* ===== BACKGROUND IMAGE ===== */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-[0.45] z-0"
        style={{ backgroundImage: `url(${contactBg})` }}
      />

      {/* ===== LIGHT WASH ===== */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-50/40 via-white/45 to-secondary-50/35 z-0" />

      {/* ===== CONTENT ===== */}
      <div className="relative z-10 max-w-4xl mx-auto px-6 py-20 pt-32">

        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900">
            Contact Us
          </h1>
          <p className="text-gray-500 mt-4 max-w-xl mx-auto">
            Have questions, feedback, or suggestions? We'd love to hear from you.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-10">

          {/* Info Card 1 — Email */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
            <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <EnvelopeIcon className="w-6 h-6 text-primary-600" />
            </div>
            <h3 className="font-semibold text-gray-900">Email</h3>
            <a
              href="mailto:textmind.team@gmail.com"
              className="text-sm text-gray-500 hover:text-primary-600 transition-colors break-all"
            >
              textmindteam@gmail.com
            </a>
          </div>

          {/* Info Card 2 — Chat */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
            <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <ChatBubbleLeftRightIcon className="w-6 h-6 text-primary-600" />
            </div>
            <h3 className="font-semibold text-gray-900">Chat</h3>
            <p className="text-sm text-gray-500">Available 24/7</p>
          </div>

          {/* Info Card 3 — Team */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
            <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <UserIcon className="w-6 h-6 text-primary-600" />
            </div>
            <h3 className="font-semibold text-gray-900">Team</h3>
            <p className="text-sm text-gray-500">We'll respond within 24h</p>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-10">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">
            Send us a message
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
                  placeholder="john@example.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Message
              </label>
              <textarea
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
                placeholder="Write your message here..."
              />
            </div>

            <button
              type="submit"
              disabled={isSending}
              className="w-full py-3 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-300 text-white font-medium rounded-lg shadow-sm transition-all duration-200"
            >
              {isSending ? 'Sending...' : 'Submit'}
            </button>

            {status === 'success' && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm text-center">
                ✓ Message sent. We'll get back to you soon.
              </div>
            )}
            {status === 'error' && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm text-center">
                ✗ Failed to send. Please try again or email us directly.
              </div>
            )}
          </form>
        </div>

      </div>
    </div>
  );
};

export default ContactPage;