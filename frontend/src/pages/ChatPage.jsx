import { Link } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

const ChatPage = () => {
  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 bg-gradient-to-br from-primary-50 via-white to-secondary-50/30">
      <div className="max-w-4xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col h-[600px]">
        
        {/* ===== CHAT HEADER ===== */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
            </Link>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">💬 Chat Session</h2>
            
            </div>
          </div>
          <Link
            to="/dashboard"
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
          >
            ✕ Close
          </Link>
        </div>

        {/* ===== CHAT MESSAGES AREA ===== */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="text-6xl mb-4">💬</div>
           
            <p className="text-sm text-gray-400 mt-1">
              This feature will be available in the next update
            </p>
          </div>
        </div>

        {/* ===== CHAT INPUT (DISABLED) ===== */}
        <div className="bg-white border-t border-gray-200 px-6 py-4 flex items-center gap-3 flex-shrink-0">
          <input
            type="text"
            placeholder="Chat feature coming soon..."
            className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl bg-gray-50 cursor-not-allowed"
            disabled
          />
          <button
            disabled
            className="p-2.5 bg-gray-300 text-white rounded-xl cursor-not-allowed"
          >
            <svg className="w-5 h-5 rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;