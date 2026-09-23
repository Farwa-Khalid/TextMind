import { Link } from 'react-router-dom';

const aboutBg = new URL('../assets/features-bg.jpg', import.meta.url).href;

const AboutPage = () => {
  const values = [
    {
      icon: '🔬',
      title: 'AI-Powered',
      description: 'Leveraging advanced NLP and machine learning for accurate analysis.'
    },
    {
      icon: '🔒',
      title: 'Privacy First',
      description: 'Your data is secure and never shared with third parties.'
    },
    {
      icon: '📊',
      title: 'Data-Driven',
      description: 'Insights based on real linguistic patterns and behavioral science.'
    },
    {
      icon: '🌍',
      title: 'Accessible',
      description: 'Designed for everyone — no technical expertise required.'
    },
  ];

  return (
    <div className="relative min-h-screen">

      {/* ===== BACKGROUND IMAGE ===== */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-[0.45] z-0"
        style={{ backgroundImage: `url(${aboutBg})` }}
      />

      {/* ===== LIGHT WASH ===== */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-50/40 via-white/45 to-secondary-50/35 z-0" />

      {/* ===== HERO SECTION ===== */}
      <div className="relative z-10 pt-32 pb-16 border-b border-gray-200/60 bg-gradient-to-br from-indigo-50/70 to-purple-50/50 backdrop-blur-[2px]">
        <div className="max-w-6xl mx-auto px-6 text-center">

          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight text-indigo-600">
            Understanding Personality
            <br />
            <span className="text-indigo-700">
              Through AI & Language</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto mt-4">
            TextMind combines Natural Language Processing and Machine Learning to analyze text and predict personality traits.
          </p>
        </div>
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 py-12">

        {/* Section 1: Project Overview */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-10 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-3xl">🧠</span>
            <h2 className="text-2xl font-bold text-gray-900">
              What is TextMind?</h2>
          </div>
          <p className="text-gray-600 leading-relaxed text-base">
            TextMind is a web-based system that analyzes personality traits,
            specifically neuroticism, using text-based data. Using Natural Language
            Processing (NLP) and Machine Learning, the system provides a 0-100%
            neuroticism score based on linguistic patterns in user-generated text.
          </p>
        </div>

        {/* Section 2: Problem & Solution - Two Column */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">⚠️</span>
              <h2 className="text-xl font-bold text-gray-900">
                The Problem</h2>
            </div>
            <p className="text-gray-600 leading-relaxed">
              Mental health conditions affect over 1 billion people worldwide, yet
              traditional personality assessments rely on lengthy questionnaires
              that can be biased and don't capture real-time emotional patterns.
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">💡</span>
              <h2 className="text-xl font-bold text-gray-900">
                Our Solution</h2>
            </div>
            <p className="text-gray-600 leading-relaxed">
              TextMind analyzes everyday digital text (tweets, chat messages,
              reflections) to identify personality indicators. The system offers
              multiple input methods including CSV upload, manual text entry,
              and chatbot conversation.
            </p>
          </div>
        </div>

        {/* Section 3: Mission */}
        <div className="bg-gradient-to-br from-indigo-50/80 to-purple-50/60 backdrop-blur-[2px] rounded-2xl border border-indigo-100 p-8 md:p-10 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-3xl">🎯</span>
            <h2 className="text-2xl font-bold text-gray-900">
              Our Mission</h2>
          </div>
          <p className="text-gray-700 leading-relaxed text-base">
            To bridge the gap between digital expression and psychological
            understanding by providing accessible, AI-driven personality
            insights that promote self-awareness and early detection of
            emotional patterns.
          </p>
        </div>

        {/* Section 4: Core Values */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-10">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
            Our Core Values
          </h2>
          <div className="grid md:grid-cols-4 gap-6">
            {values.map((value) => (
              <div key={value.title} className="text-center">
                <div className="text-4xl mb-3">{value.icon}</div>
                <h3 className="font-semibold text-gray-900">{value.title}</h3>
                <p className="text-sm text-gray-500 mt-1">{value.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ===== CTA Section ===== */}
        <div className="mt-8 bg-indigo-600 rounded-2xl p-10 text-center text-white shadow-xl">
          <h2 className="text-2xl font-bold">
            Ready to Get Started?</h2>
          <p className="text-indigo-100 mt-2 max-w-xl mx-auto">
            Join TextMind today and start analyzing text with AI-powered insights.
          </p>
          <Link
            to="/signup"
            className="inline-block mt-6 px-8 py-3 bg-white text-indigo-600 font-medium rounded-lg hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl"
          >
            Sign Up Now →
          </Link>
        </div>

      </div>
    </div>
  );
};

export default AboutPage;