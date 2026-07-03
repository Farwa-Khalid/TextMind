import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { 
  ArrowLeftIcon, 
  DocumentArrowUpIcon,
  ChatBubbleLeftRightIcon
} from '@heroicons/react/24/outline';

const AnalyzePage = () => {
  const { module } = useParams();
  const [textInput, setTextInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [file, setFile] = useState(null);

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
      inputMethods: ['text', 'zip', 'chatbot'],
    }
  };

  const config = moduleConfig[module] || moduleConfig.neuroticism;

  const handleAnalyze = () => {
    if (!textInput.trim()) return;
    setIsAnalyzing(true);
    // Simulate loading — no results
    setTimeout(() => {
      setIsAnalyzing(false);
    }, 1500);
  };

  const handleFileUpload = (e) => {
    const uploadedFile = e.target.files[0];
    if (uploadedFile) {
      setFile(uploadedFile);
      console.log('File uploaded:', uploadedFile.name);
    }
  };

  const handleChatbotClick = () => {
    window.location.href = '/chat?module=neuroticism';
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

          {/* EXTRA INPUT METHODS (Only for Neuroticism) */}
          {config.inputMethods.includes('zip') && (
            <div className="grid md:grid-cols-2 gap-4 mb-4">
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-primary-400 transition-colors cursor-pointer">
                <DocumentArrowUpIcon className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">Upload ZIP file</p>
                <p className="text-xs text-gray-400">Upload tweets archive</p>
                <label className="inline-block mt-2 px-4 py-1.5 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700 transition-all cursor-pointer">
                  Browse Files
                  <input type="file" accept=".zip" className="hidden" onChange={handleFileUpload} />
                </label>
                {file && <p className="text-xs text-green-600 mt-2">✅ {file.name}</p>}
              </div>

              <div 
                onClick={handleChatbotClick}
                className="border-2 border-gray-300 rounded-xl p-6 text-center hover:border-primary-400 hover:bg-primary-50 transition-all cursor-pointer"
              >
                <ChatBubbleLeftRightIcon className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">Chat with AI</p>
                <p className="text-xs text-gray-400">Collect data through conversation</p>
                <span className="inline-block mt-2 px-4 py-1.5 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700 transition-all">
                  Start Chat →
                </span>
              </div>
            </div>
          )}

          {/* ANALYZE BUTTON — UI Only */}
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

          {/* FUTURE RESULTS PLACEHOLDER */}
          

        </div>
      </div>
    </div>
  );
};

export default AnalyzePage;