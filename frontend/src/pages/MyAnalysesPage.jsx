import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion'; // <--- Naya Import
import { 
  ArrowLeftIcon,
  MagnifyingGlassIcon,
  DocumentTextIcon,
  TrashIcon,
  EyeIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';

const MyAnalysesPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [predictions, setPredictions] = useState([]);
  const [filteredPredictions, setFilteredPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterModule, setFilterModule] = useState('all');
  const [sortField, setSortField] = useState('created_at');
  const [sortDirection, setSortDirection] = useState('desc');
  const [selectedPrediction, setSelectedPrediction] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchPredictions();
  }, [user]);

  const fetchPredictions = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://127.0.0.1:8000/api/predictions', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        setPredictions(data);
        setFilteredPredictions(data);
      }
    } catch (error) {
      console.error('Error fetching predictions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this analysis?')) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://127.0.0.1:8000/api/predictions/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        setPredictions(predictions.filter(p => p.id !== id));
        setFilteredPredictions(filteredPredictions.filter(p => p.id !== id));
      }
    } catch (error) {
      console.error('Error deleting prediction:', error);
    }
  };

  // Apply filters and search
  useEffect(() => {
    let result = [...predictions];
    
    // Search
    if (searchTerm) {
      result = result.filter(p => 
        p.text.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Filter by module
    if (filterModule !== 'all') {
      result = result.filter(p => p.module === filterModule);
    }
    
    // Sort
    result.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];
      if (sortField === 'created_at') {
        aVal = new Date(aVal);
        bVal = new Date(bVal);
      }
      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
    
    setFilteredPredictions(result);
  }, [predictions, searchTerm, filterModule, sortField, sortDirection]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const getModuleColor = (module) => {
    const colors = {
      emotion: 'bg-red-100 text-red-700',
      sentiment: 'bg-blue-100 text-blue-700',
      toxicity: 'bg-purple-100 text-purple-700',
      neuroticism: 'bg-primary-100 text-primary-700'
    };
    return colors[module] || 'bg-gray-100 text-gray-700';
  };

  const getLevelColor = (module, level) => {
    if (module === 'toxicity') {
      if (level === 'High') return 'bg-red-100 text-red-700';
      if (level === 'Moderate') return 'bg-yellow-100 text-yellow-700';
      return 'bg-green-100 text-green-700';
    }
    if (level === 'High') return 'bg-blue-100 text-blue-700';
    if (level === 'Moderate') return 'bg-yellow-100 text-yellow-700';
    return 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-500 font-medium">Loading analyses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-primary-50/20">
     
      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200/50 px-6 py-4 fixed top-0 left-0 right-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Left Side */}
          <div className="flex items-center gap-4">
            <Link
              to="/dashboard"
              className="text-gray-600 hover:text-primary-600 transition-colors p-2 rounded-lg hover:bg-gray-100"
            >
              <ArrowLeftIcon className="w-5 h-5" />
            </Link>

            <div className="flex items-center gap-3">
              {/* TextMind Logo */}
              <div className="w-9 h-9 bg-gradient-to-br from-primary-600 to-secondary-600 rounded-xl flex items-center justify-center shadow-sm">
              <img 
          src="/src/assets/logo.png" 
          alt="TextMind Logo" 
          className="w-8 h-auto object-contain"
        />
              </div>

              {/* Brand + Page Name */}
              <div className="leading-tight">
                <p className="text-lg font-extrabold text-primary-600">
                  TextMind
                </p>
                <p className="text-xs text-gray-500 font-medium">
                 My Analyses
                </p>
              </div>
            </div>
          </div>

         {/* Right Side — Refresh button */}
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500 hidden sm:inline">
              {filteredPredictions.length} analyses
            </span>

            <button
              onClick={fetchPredictions}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-primary-600 border border-primary-200 rounded-lg hover:bg-primary-50 transition-all"
            >
              <ArrowPathIcon className="w-4 h-4" />
              Refresh
            </button>
          </div>

        </div>
      </nav>
      
      {/* Main Content */}
      <div className="pt-24 max-w-7xl mx-auto px-6 py-8">
        {/* Stats Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Analyses</h1>
            <p className="text-gray-500 text-sm">{filteredPredictions.length} analyses found</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">Module:</span>
              <select
                value={filterModule}
                onChange={(e) => setFilterModule(e.target.value)}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
              >
                <option value="all">All</option>
                <option value="emotion">Emotion</option>
                <option value="sentiment">Sentiment</option>
                <option value="toxicity">Toxicity</option>
                <option value="neuroticism">Neuroticism</option>
              </select>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
          <div className="flex items-center gap-3">
            <MagnifyingGlassIcon className="w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search analyses by text content..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 outline-none text-sm text-gray-700 placeholder-gray-400"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="text-sm text-gray-400 hover:text-gray-600"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Predictions Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700" onClick={() => handleSort('created_at')}>
                    <div className="flex items-center gap-1">
                      Date
                      {sortField === 'created_at' && (
                        sortDirection === 'asc' ? <ChevronUpIcon className="w-4 h-4" /> : <ChevronDownIcon className="w-4 h-4" />
                      )}
                    </div>
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Text Preview</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700" onClick={() => handleSort('module')}>
                    <div className="flex items-center gap-1">
                      Module
                      {sortField === 'module' && (
                        sortDirection === 'asc' ? <ChevronUpIcon className="w-4 h-4" /> : <ChevronDownIcon className="w-4 h-4" />
                      )}
                    </div>
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700" onClick={() => handleSort('score')}>
                    <div className="flex items-center gap-1">
                      Score
                      {sortField === 'score' && (
                        sortDirection === 'asc' ? <ChevronUpIcon className="w-4 h-4" /> : <ChevronDownIcon className="w-4 h-4" />
                      )}
                    </div>
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700" onClick={() => handleSort('level')}>
                    <div className="flex items-center gap-1">
                      Level
                      {sortField === 'level' && (
                        sortDirection === 'asc' ? <ChevronUpIcon className="w-4 h-4" /> : <ChevronDownIcon className="w-4 h-4" />
                      )}
                    </div>
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredPredictions.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-12 text-gray-400">
                      <div className="flex flex-col items-center gap-2">
                        <DocumentTextIcon className="w-12 h-12 text-gray-300" />
                        <p className="font-medium">No analyses found</p>
                        <p className="text-sm">Start analyzing text to see your history here</p>
                        <Link
                          to="/dashboard"
                          className="mt-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-all"
                        >
                          Go to Dashboard
                        </Link>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredPredictions.map((pred, index) => (
                    /* Yahan motion.tr use kiya hai animation ke liye */
                    <motion.tr 
                      key={pred.id} 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="hover:bg-primary-50/30 transition-colors"
                    >
                      <td className="py-3 px-4 text-gray-500 whitespace-nowrap">
                        {new Date(pred.created_at).toLocaleDateString()}
                        <br />
                        <span className="text-xs text-gray-400">
                          {new Date(pred.created_at).toLocaleTimeString()}
                        </span>
                      </td>
                      <td className="py-3 px-4 max-w-xs">
                        <p className="text-gray-700 truncate" title={pred.text}>
                          {pred.text.length > 60 ? pred.text.substring(0, 60) + '...' : pred.text}
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${getModuleColor(pred.module)}`}>
                          {pred.module}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-gray-900">
                        {pred.score}%
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-col gap-1.5 items-start">
                          {/* Exact Label (e.g. Joy, POSITIVE, Toxic) */}
                          {pred.label && (
                            <span className="font-bold capitalize text-gray-800 text-sm">
                              {pred.label.replace(/_/g, ' ')} 
                            </span>
                          )}
                          
                          {/* Level Badge */}
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${getLevelColor(pred.module, pred.level)}`}>
                            {pred.level}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setSelectedPrediction(pred)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="View Details"
                          >
                            <EyeIcon className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(pred.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Empty State */}
        {predictions.length === 0 && !loading && (
          <div className="mt-6 text-center">
            <p className="text-gray-400 text-sm">
              No analyses yet. Start by analyzing text from the dashboard.
            </p>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedPrediction && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="bg-white rounded-2xl p-8 max-w-2xl w-full shadow-2xl max-h-[80vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary-100 rounded-lg">
                    <DocumentTextIcon className="w-5 h-5 text-primary-600" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">Analysis Details</h2>
                </div>
                <button
                  onClick={() => setSelectedPrediction(null)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">Date</p>
                  <p className="text-gray-900">{new Date(selectedPrediction.created_at).toLocaleString()}</p>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-500">Module</p>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${getModuleColor(selectedPrediction.module)}`}>
                    {selectedPrediction.module}
                  </span>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-500">Text</p>
                  <div className="bg-gray-50 rounded-lg p-4 text-gray-700 text-sm leading-relaxed">
                    {selectedPrediction.text}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Score</p>
                    <p className="text-2xl font-bold text-primary-600">{selectedPrediction.score}%</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Exact Prediction</p>
                    {selectedPrediction.label ? (
                      <p className="text-lg font-bold text-gray-800 capitalize mb-2">
                        {selectedPrediction.label.replace(/_/g, ' ')}
                      </p>
                    ) : (
                      <p className="text-lg font-bold text-gray-800 mb-2">N/A</p>
                    )}
                    
                    <p className="text-xs font-medium text-gray-500 mb-1">Intensity Level</p>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getLevelColor(selectedPrediction.module, selectedPrediction.level)}`}>
                      {selectedPrediction.level} ({selectedPrediction.score}%)
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-100">
                <button
                  onClick={() => setSelectedPrediction(null)}
                  className="w-full px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-all"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MyAnalysesPage;