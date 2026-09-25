import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  ArrowLeftIcon,
  ChartBarIcon,
  DocumentTextIcon,
  UserIcon,
  ArrowTrendingUpIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ArrowPathIcon,
  SparklesIcon,
  PlusCircleIcon
} from '@heroicons/react/24/outline';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';

// =====  PLUGIN DEFINITION  =====
const doughnutCenterText = {
  id: 'doughnutCenterText',

  afterDraw(chart) {
    if (chart.config.type !== 'doughnut') return;
    const { ctx } = chart;

    if (!chart.data.datasets.length) return;

    const total = chart.data.datasets[0].data.reduce(
      (sum, value) => sum + value,
      0
    );

    const meta = chart.getDatasetMeta(0);

    if (!meta.data.length) return;

    const x = meta.data[0].x;
    const y = meta.data[0].y;

    ctx.save();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = 'bold 24px sans-serif';
    ctx.fillStyle = '#111827';
    ctx.fillText(total, x, y - 7);

    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#6B7280';
    ctx.fillText('Analyses', x, y + 16);

    ctx.restore();
  }
};

// =====  REGISTER CHART.JS =====
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler,
 
);

const InsightsPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); 

  const [stats, setStats] = useState({
    total: 0,
    averageScore: 0,
    neuroticismAverage: 0,
    neuroticismLevel: '—',
    neuroticismAnalyses: 0,
    latestPrediction: null,
    modules: {},
    levelDistribution: { High: 0, Moderate: 0, Low: 0 },
    recentPredictions: [],
    weeklyTrend: []
  });
  const [timeRange, setTimeRange] = useState('week');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchInsights();
  }, [user, timeRange]);

  const fetchInsights = async () => {
    setLoading(true);
    setError(null); //  reset error before fetch
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://127.0.0.1:8000/api/predictions', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        processInsights(data);
      } else {
        setError('Failed to load insights. Please try again.'); //  handle HTTP error
      }
    } catch (error) {
      setError('Network error. Please check your connection and try again.'); // handle network error
      console.error('Error fetching insights:', error);
    } finally {
      setLoading(false);
    }
  };

  const processInsights = (predictions) => {
    const now = new Date();
    const filtered = predictions.filter(p => {
      const date = new Date(p.created_at);
      const diff = (now - date) / (1000 * 60 * 60 * 24);
      if (timeRange === 'week') return diff <= 7;
      if (timeRange === 'month') return diff <= 30;
      return true;
    });

    const total = filtered.length;
    const totalScore = filtered.reduce((sum, p) => sum + p.score, 0);
    const averageScore = total > 0 ? Math.round(totalScore / total) : 0;

    const neuroticismPredictions = filtered.filter(
      p => p.module?.toLowerCase() === 'neuroticism'
    );

    const neuroticismAnalyses = neuroticismPredictions.length;

    const neuroticismAverage = neuroticismAnalyses > 0
      ? Math.round(
          neuroticismPredictions.reduce((sum, p) => sum + p.score, 0) /
          neuroticismAnalyses
        )
      : 0;

    const latestNeuroticism = neuroticismPredictions[0];

    const neuroticismLevel = latestNeuroticism
      ? latestNeuroticism.level
      : '—';

    const latestPrediction = filtered.length > 0
      ? filtered[0]
      : null;

    const modules = {};
    const levelDist = { High: 0, Moderate: 0, Low: 0 };
    filtered.forEach(p => {
      modules[p.module] = (modules[p.module] || 0) + 1;
      levelDist[p.level] = (levelDist[p.level] || 0) + 1;
    });

    // Generate trend data based on selected time range
    const trendData = [];

    if (timeRange === 'week') {
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);

        const dayTotal = filtered.filter(p => {
          const pDate = new Date(p.created_at);
          return pDate.toDateString() === date.toDateString();
        });

        const dayAvg = dayTotal.length > 0
          ? Math.round(
              dayTotal.reduce((sum, p) => sum + p.score, 0) /
              dayTotal.length
            )
          : 0;

        trendData.push({
          label: date.toLocaleDateString('en-US', {
            weekday: 'short'
          }),
          count: dayTotal.length,
          avgScore: dayAvg
        });
      }

    } else if (timeRange === 'month') {
      for (let i = 29; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);

        const dayTotal = filtered.filter(p => {
          const pDate = new Date(p.created_at);
          return pDate.toDateString() === date.toDateString();
        });

        const dayAvg = dayTotal.length > 0
          ? Math.round(
              dayTotal.reduce((sum, p) => sum + p.score, 0) /
              dayTotal.length
            )
          : 0;

        trendData.push({
          label: date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
          }),
          count: dayTotal.length,
          avgScore: dayAvg
        });
      }

    } else {
      // All Time
      const monthlyData = {};

      filtered.forEach(p => {
        const date = new Date(p.created_at);
        const monthKey = `${date.getFullYear()}-${String(
          date.getMonth() + 1
        ).padStart(2, '0')}`;

        if (!monthlyData[monthKey]) {
          monthlyData[monthKey] = {
            scores: [],
            count: 0,
            date
          };
        }

        monthlyData[monthKey].scores.push(p.score);
        monthlyData[monthKey].count++;
      });

      Object.keys(monthlyData)
        .sort()
        .forEach(monthKey => {
          const data = monthlyData[monthKey];
          const avgScore = Math.round(
            data.scores.reduce((sum, score) => sum + score, 0) /
            data.scores.length
          );

          trendData.push({
            label: data.date.toLocaleDateString('en-US', {
              month: 'short',
              year: 'numeric'
            }),
            count: data.count,
            avgScore
          });
        });
    }

    setStats({
      total,
      averageScore,
      neuroticismAverage,
      neuroticismLevel,
      neuroticismAnalyses,
      latestPrediction,
      modules,
      levelDistribution: levelDist,
      recentPredictions: filtered.slice(0, 5),
      weeklyTrend: trendData
    });
  };

  const moduleColors = {
    emotion: '#EF4444',
    sentiment: '#3B82F6',
    toxicity: '#8B5CF6',
    neuroticism: '#4F46E5'
  };

  // =====  MEMOIZED CHART DATA =====
  const pieData = useMemo(() => ({
    labels: Object.keys(stats.modules).map(m => m.charAt(0).toUpperCase() + m.slice(1)),
    datasets: [{
      data: Object.values(stats.modules),
      backgroundColor: Object.keys(stats.modules).map(m => moduleColors[m] || '#9CA3AF'),
      borderWidth: 2,
      borderColor: '#FFFFFF'
    }]
  }), [stats.modules]);

  const barData = useMemo(() => ({
    labels: ['Low', 'Moderate', 'High'],
    datasets: [{
      label: 'Predictions by Level',
      data: [
        stats.levelDistribution.Low || 0,
        stats.levelDistribution.Moderate || 0,
        stats.levelDistribution.High || 0
      ],
      backgroundColor: ['#10B981', '#F59E0B', '#EF4444'],
      borderRadius: 8,
      borderSkipped: false,
    }]
  }), [stats.levelDistribution]);

  const lineData = useMemo(() => ({
    labels: stats.weeklyTrend.map(d => d.label),
    datasets: [
      {
        label: 'Average Score',
        data: stats.weeklyTrend.map(d => d.avgScore),
        borderColor: '#4F46E5',
        backgroundColor: 'rgba(79, 70, 229, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#4F46E5',
        pointBorderColor: '#FFFFFF',
        pointBorderWidth: 2,
        pointRadius: 4,
      },
      {
        label: 'Analyses',
        data: stats.weeklyTrend.map(d => d.count),
        borderColor: '#8B5CF6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        fill: true,
        tension: 0.4,
        borderDash: [5, 5],
        pointBackgroundColor: '#8B5CF6',
        pointBorderColor: '#FFFFFF',
        pointBorderWidth: 2,
        pointRadius: 4,
        yAxisID: 'y1',
      }
    ]
  }), [stats.weeklyTrend]);

  const barOptions = {
  responsive: true,
  maintainAspectRatio: false,
  layout: { padding: { bottom: 4 } },

  plugins: {
    legend: {
      display: false
    },

    tooltip: {
      callbacks: {
        label: function(context) {
          const value = context.parsed.y;

          const total = stats.levelDistribution.Low +
            stats.levelDistribution.Moderate +
            stats.levelDistribution.High;

          const percentage = total > 0
            ? Math.round((value / total) * 100)
            : 0;

          return `${value} analyses (${percentage}%)`;
        }
      }
    }
  },

  scales: {
    x: {
      grid: {
        display: false
      },

      ticks: {
        font: {
          size: 12
        }
      }
    },

    y: {
      beginAtZero: true,
      suggestedMax: 3, 

      ticks: {
        precision: 0,
        stepSize: 1
      },

      grid: {
        color: '#F3F4F6'
      }
    }
  }
};
  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 18,
          usePointStyle: true,
          pointStyle: 'circle',
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const value = context.parsed;
            const total = context.dataset.data.reduce(
              (sum, item) => sum + item,
              0
            );

            const percentage = total > 0
              ? Math.round((value / total) * 100)
              : 0;

            return `${context.label}: ${value} (${percentage}%)`;
          }
        }
      }
    }
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { usePointStyle: true, pointStyle: 'circle', padding: 20 }
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            if (context.datasetIndex === 0) {
              return `Avg Score: ${context.parsed.y}%`;
            }
            return `Analyses: ${context.parsed.y}`;
          }
        }
      }
    },
    scales: {
      x: {
        ticks: {
          maxTicksLimit: timeRange === 'week'
            ? 7
            : timeRange === 'month'
            ? 10
            : 12
        }
      },
      y: {
        beginAtZero: true,
        max: 100,
        title: { display: true, text: 'Score (%)' }
      },
      y1: {
        position: 'right',
        beginAtZero: true,
        grid: { drawOnChartArea: false },
        title: { display: true, text: 'Analyses' }
      }
    }
  };

  const hasData = stats.total > 0;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-500 font-medium">Loading insights...</p>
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

      {/* Back Button */}
      <Link
        to="/dashboard"
        className="text-gray-600 hover:text-primary-600 transition-colors p-2 rounded-lg hover:bg-gray-100"
      >
        <ArrowLeftIcon className="w-5 h-5" />
      </Link>

      {/* Brand + Page Name */}
      <div className="flex items-center gap-3">

        {/* Logo */}
        <div className="w-9 h-9 bg-gradient-to-br from-primary-600 to-secondary-600 rounded-xl flex items-center justify-center">
          <img 
    src="/src/assets/logo.png" 
    alt="TextMind Logo" 
    className="w-24 h-auto object-contain"
  />
        </div>

        {/* Brand */}
        <div>
          <h1 className="text-2xl font-extrabold text-primary-600">
            TextMind
          </h1>

          <p className="text-lg font-bold text-gray-500">
            Insights
          </p>
        </div>

      </div>
    </div>

    {/* Right Side */}
    <div className="flex items-center gap-4">

      <span className="text-sm text-gray-500 hidden sm:inline">
        {stats.total} total analyses
      </span>

      <button
        onClick={fetchInsights}
        className="flex items-center gap-2 px-4 py-2 text-primary-600 border border-primary-200 rounded-lg hover:bg-primary-50 transition-all"
      >
        <ArrowPathIcon className="w-4 h-4" />
        Refresh
      </button>

    </div>

  </div>
</nav>
```


      {/* Main Content */}
      <div className="pt-24 max-w-7xl mx-auto px-6 py-8">
        {/* ===== 4️⃣ ERROR DISPLAY ===== */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm flex items-center justify-between">
            <span>{error}</span>
            <button
              onClick={() => {
                setError(null);
                fetchInsights();
              }}
              className="text-red-700 hover:text-red-900 font-medium hover:underline"
            >
              Retry
            </button>
          </div>
        )}

<div className="mb-8">
  <h1 className="text-3xl font-bold text-gray-900">Insights</h1>
  <p className="mt-2 text-gray-500">Your analysis activity, trends, and personality insights.</p>
</div>
        {/* Time Range Filter */}
        <div className="flex justify-end mb-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-1 flex gap-1">
            {['week', 'month', 'all'].map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all ${
                  timeRange === range
                    ? 'bg-primary-600 text-white shadow-md'
                    : 'text-gray-500 hover:bg-gray-50'
                }`}
              >
                {range === 'week' ? 'This Week' : range === 'month' ? 'This Month' : 'All Time'}
              </button>
            ))}
          </div>
        </div>


        {/* Neuroticism Overview */}
        <div className="bg-gradient-to-br from-white via-primary-50/40 to-secondary-50/50 rounded-3xl shadow-sm border border-primary-100 p-6 md:p-8 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">

            {/* Left Side */}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-11 h-11 bg-primary-100 rounded-xl flex items-center justify-center">
                  <SparklesIcon className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <p className="text-sm text-primary-600 font-semibold">
                    Primary Personality Trait
                  </p>
                  <h2 className="text-2xl font-bold text-gray-900">
                    Neuroticism Overview
                  </h2>
                </div>
              </div>

              <p className="text-gray-500 text-sm max-w-xl mb-5">
                Your recent neuroticism analyses provide an overview of your
                predicted emotional stability and tendency toward negative emotions.
              </p>

              {stats.neuroticismAnalyses > 0 ? (
                <>
                  <div className="flex items-end gap-3 mb-2">
                    <span className="text-4xl font-extrabold text-gray-900">
                      {stats.neuroticismAverage}%
                    </span>
                    <span
                      className={`mb-1 px-3 py-1 rounded-full text-sm font-semibold ${
                        stats.neuroticismLevel === 'High'
                          ? 'bg-red-100 text-red-700'
                          : stats.neuroticismLevel === 'Moderate'
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-green-100 text-green-700'
                      }`}
                    >
                      {stats.neuroticismLevel}
                    </span>
                  </div>

                  {/* ✅ 5️⃣ PROGRESS BAR INSIDE CONDITIONAL */}
                  <div className="w-full max-w-md h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full transition-all duration-700"
                      style={{ width: `${Math.min(stats.neuroticismAverage, 100)}%` }}
                    />
                  </div>

                  <p className="text-xs text-gray-400 mt-2">
                    Average score across {stats.neuroticismAnalyses} analyses
                  </p>
                </>
              ) : (
                <div className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 max-w-xl">
                  <p className="text-sm text-gray-500">
                    No Neuroticism analyses available for this period.
                    <br />
                    <span className="text-xs">Start an analysis to see your personality insights here.</span>
                  </p>
                </div>
              )}
            </div>

            {/* Right Side */}
            <div className="md:w-64">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 border border-primary-100 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm text-gray-500">Current Level</p>
                  <div
                    className={`w-2.5 h-2.5 rounded-full ${
                      stats.neuroticismLevel === 'High'
                        ? 'bg-red-500'
                        : stats.neuroticismLevel === 'Moderate'
                        ? 'bg-yellow-500'
                        : stats.neuroticismLevel === 'Low'
                        ? 'bg-green-500'
                        : 'bg-gray-300'
                    }`}
                  />
                </div>
                <p className="text-2xl font-bold text-gray-900 mb-5">
                  {stats.neuroticismLevel}
                </p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Analyses</span>
                  <span className="font-semibold text-gray-900">
                    {stats.neuroticismAnalyses}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm mt-2">
                  <span className="text-gray-500">Average</span>
                  <span className="font-semibold text-primary-600">
                    {stats.neuroticismAverage}%
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {/* Total Analyses */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-all hover:-translate-y-0.5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500 font-medium">Total Analyses</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {timeRange === 'week' ? 'This week' : timeRange === 'month' ? 'This month' : 'All time'}
                </p>
              </div>
              <div className="p-3 bg-primary-50 rounded-xl">
                <DocumentTextIcon className="w-5 h-5 text-primary-600" />
              </div>
            </div>
          </div>

          {/* Neuroticism Score */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-all hover:-translate-y-0.5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500 font-medium">Neuroticism Score</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {stats.neuroticismAnalyses > 0 ? `${stats.neuroticismAverage}%` : '—'}
                </p>
                <p className="text-xs text-gray-400 mt-1">Average prediction</p>
              </div>
              <div className="p-3 bg-indigo-50 rounded-xl">
                <ArrowTrendingUpIcon className="w-5 h-5 text-indigo-600" />
              </div>
            </div>
          </div>

          {/* Modules Used */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-all hover:-translate-y-0.5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500 font-medium">Modules Used</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {Object.keys(stats.modules).length}
                </p>
                <p className="text-xs text-gray-400 mt-1">Of 4 available modules</p>
              </div>
              <div className="p-3 bg-purple-50 rounded-xl">
                <ChartBarIcon className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </div>

          {/* Latest Analysis */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-all hover:-translate-y-0.5">
            <div className="flex items-start justify-between">
              <div className="min-w-0">
                <p className="text-sm text-gray-500 font-medium">Latest Analysis</p>
                {stats.latestPrediction ? (
                  <>
                    <p className="text-lg font-bold text-gray-900 mt-2 truncate">
                      {stats.latestPrediction.module.charAt(0).toUpperCase() +
                        stats.latestPrediction.module.slice(1)}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(stats.latestPrediction.created_at).toLocaleDateString()}
                    </p>
                  </>
                ) : (
                  <p className="text-lg font-bold text-gray-400 mt-2">No data</p>
                )}
              </div>
              <div className="p-3 bg-blue-50 rounded-xl">
                <UserIcon className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">

          {/* Module Distribution */}

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Module Distribution</h3>
                <p className="text-sm text-gray-500 mt-1">Breakdown of your analyses by module</p>
              </div>
            </div>
            <div className="h-64">
              {hasData ? (
                <Doughnut data={pieData} options={pieOptions} plugins={[doughnutCenterText]}/>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-400">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                    <ChartBarIcon className="w-8 h-8 text-gray-300" />
                  </div>
                  <p className="font-medium text-gray-400">No data available</p>
                  <p className="text-sm text-gray-400">Start analyzing to see module distribution</p>
                </div>
              )}
            </div>
            {hasData && (
              <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-gray-100">
                {Object.entries(stats.modules).map(([module, count]) => (
                  <div key={module} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: moduleColors[module] || '#9CA3AF' }}
                      />
                      <span className="text-sm text-gray-600">
                        {module.charAt(0).toUpperCase() + module.slice(1)}
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-gray-900">{count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Level Distribution */}
          
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="mb-4">
  <h3 className="text-lg font-semibold text-gray-900">
    Score Level Distribution
  </h3>

  <p className="text-sm text-gray-500 mt-1">
    How your predictions are distributed across score levels
  </p>
</div>
            <div className="h-64">
              {hasData ? (
                <Bar data={barData} options={barOptions} />
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-400">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                    <ChartBarIcon className="w-8 h-8 text-gray-300" />
                  </div>
                  <p className="font-medium text-gray-400">No data available</p>
                  <p className="text-sm text-gray-400">Start analyzing to see level distribution</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Weekly Trend */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Analysis Trends</h3>
              <p className="text-sm text-gray-500 mt-1">
                {timeRange === 'week'
                  ? 'Your activity over the last 7 days'
                  : timeRange === 'month'
                  ? 'Your activity over the last 30 days'
                  : 'Your analysis history over time'}
              </p>
            </div>
          </div>
          <div className="h-64">
            {hasData && stats.weeklyTrend.some(d => d.count > 0) ? (
              <Line data={lineData} options={lineOptions} />
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-400">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                  <ArrowTrendingUpIcon className="w-8 h-8 text-gray-300" />
                </div>
                <p className="font-medium text-gray-400">No data available for this period</p>
                <p className="text-sm text-gray-400">Start analyzing to see your activity trends</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          {stats.recentPredictions.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <SparklesIcon className="w-10 h-10 text-gray-300" />
              </div>
              <p className="text-lg font-medium text-gray-400">No recent activity</p>
              <p className="text-sm text-gray-400 mt-1">Start analyzing text to see insights here</p>
              <Link
                to="/dashboard"
                className="inline-block mt-4 px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-all shadow-md hover:shadow-lg"
              >
                <span className="flex items-center gap-2">
                  <PlusCircleIcon className="w-4 h-4" />
                  Start Your First Analysis
                </span>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {stats.recentPredictions.map((pred, idx) => (
                <div key={idx} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${
                      pred.level === 'High' ? 'bg-red-500' :
                      pred.level === 'Moderate' ? 'bg-yellow-500' : 'bg-green-500'
                    }`}></div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {pred.module.charAt(0).toUpperCase() + pred.module.slice(1)} Analysis
                      </p>
                      <p className="text-sm text-gray-500">
                        {new Date(pred.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      pred.level === 'High' ? 'bg-red-100 text-red-700' :
                      pred.level === 'Moderate' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {pred.level}
                    </span>
                    <span className="font-semibold text-gray-900">{pred.score}%</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InsightsPage;