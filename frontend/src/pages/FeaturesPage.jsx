import { Link } from 'react-router-dom';

const featuresBg = new URL('../assets/features-bg.jpg', import.meta.url).href;

const FeaturesPage = () => {
  const features = [
    {
      icon: '😊',
      title: 'Emotion Analysis',
      description: 'Analyze emotional patterns in text to understand the underlying feelings and mood of the writer.',
      color: 'red'
    },
    {
      icon: '👍',
      title: 'Sentiment Analysis',
      description: 'Measure the positive, negative, or neutral tone of any text to gauge overall sentiment.',
      color: 'blue'
    },
    {
      icon: '⚠️',
      title: 'Toxicity Detection',
      description: 'Identify harmful, offensive, or toxic language to maintain safe and respectful communication.',
      color: 'purple'
    },
    {
      icon: '🧠',
      title: 'Neuroticism Prediction',
      description: 'Analyze personality traits and predict neuroticism levels based on linguistic patterns.',
      color: 'primary'
    },
    {
      icon: '💬',
      title: 'AI Chatbot Assistant',
      description: 'Engage in natural conversations to collect data and provide interactive analysis experiences.',
      color: 'green'
    },
    {
      icon: '📊',
      title: 'Visual Insights',
      description: 'View detailed results with interactive graphs, score gauges, and easy-to-understand visualizations.',
      color: 'yellow'
    },
    {
      icon: '📤',
      title: 'Multiple Input Methods',
      description: 'Upload CSV/ZIP files, paste text manually, or chat with our AI assistant — choose what works best for you.',
      color: 'indigo'
    },
    {
      icon: '📜',
      title: 'History Tracking',
      description: 'Keep track of all your past analyses with detailed history and the ability to review previous results.',
      color: 'gray'
    },
  ];

  const colorMap = {
    red:     'bg-red-100 group-hover:bg-red-200',
    blue:    'bg-blue-100 group-hover:bg-blue-200',
    purple:  'bg-purple-100 group-hover:bg-purple-200',
    primary: 'bg-primary-100 group-hover:bg-primary-200',
    green:   'bg-green-100 group-hover:bg-green-200',
    yellow:  'bg-yellow-100 group-hover:bg-yellow-200',
    indigo:  'bg-indigo-100 group-hover:bg-indigo-200',
    gray:    'bg-gray-100 group-hover:bg-gray-200',
  };

  return (
    <div className="relative min-h-screen">

      {/* ===== BACKGROUND IMAGE (now clearly visible) ===== */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-[0.45] z-0"
        style={{ backgroundImage: `url(${featuresBg})` }}
      />

      {/* ===== LIGHTER WASH (so the image shows through) ===== */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-50/60 via-white/65 to-secondary-50/55 z-0" />

      {/* ===== CONTENT ===== */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-20 pt-32">

        {/* ===== PAGE HEADER ===== */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900">
            Features
          </h1>
          <p className="text-lg text-gray-500 mt-4 max-w-2xl mx-auto">
            Explore the powerful tools and capabilities of TextMind for text-based personality and emotion analysis.
          </p>
        </div>

        {/* ===== FEATURES GRID ===== */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-lg transition-all hover:border-primary-200 group"
            >
              <div className={`w-12 h-12 ${colorMap[feature.color]} rounded-xl flex items-center justify-center mb-4 transition-colors`}>
                <span className="text-2xl">{feature.icon}</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-sm text-gray-500">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* ===== CTA SECTION ===== */}
        <div className="mt-16 text-center bg-primary-600 rounded-3xl p-10 text-white shadow-xl">
          <h2 className="text-2xl font-bold">
            Ready to Get Started?
          </h2>
          <p className="text-primary-100 mt-2 max-w-xl mx-auto">
            Join TextMind today and start analyzing text with AI-powered insights.
          </p>
          <Link
            to="/signup"
            className="inline-block mt-6 px-8 py-3 bg-white text-primary-600 font-medium rounded-lg hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl"
          >
            Sign Up Now →
          </Link>
        </div>

      </div>
    </div>
  );
};

export default FeaturesPage;