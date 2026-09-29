import { Link } from 'react-router-dom';

const socialIllustration = new URL('../assets/social-media-illustration.svg', import.meta.url).href;
const landingBg = new URL('../assets/b1.jpg', import.meta.url).href;

const LandingPage = () => {
  return (
    <div className="relative">

      {/* ===== BACKGROUND IMAGE (only covers Landing Page) ===== */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat z-0"
        style={{ backgroundImage: `url(${landingBg})` }}
      />

      {/* ===== DARK OVERLAY ===== */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary-950/85 via-primary-900/80 to-primary-950/90 z-0" />

      {/* ===== CONTENT ON TOP ===== */}
      <div className="relative z-10">

        {/* ===== HERO SECTION ===== */}
        <section className="min-h-[80vh] flex items-center">
          <div className="max-w-7xl mx-auto px-6 py-20 w-full">
            <div className="grid md:grid-cols-2 gap-12 items-center">

              {/* Left Column: Text */}
              <div>
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-white leading-[1.05] tracking-tight drop-shadow-2xl">
                  Personality
                  <br />
                  <span className="text-primary-300">Prediction</span>
                </h1>

                <p className="mt-6 text-lg md:text-xl text-white/90 max-w-lg leading-relaxed font-medium">
                  Understand personality through language using AI. Upload data and get an instant, data-driven neuroticism score.
                </p>

                <div className="mt-8 flex flex-wrap gap-4">
                  <Link
                    to="/signup"
                    className="px-8 py-4 bg-white text-primary-700 rounded-xl hover:bg-primary-50 transition-all hover:scale-105 shadow-2xl flex items-center gap-2 font-bold text-base"
                  >
                    Get Started <span>→</span>
                  </Link>

                  <Link
                    to="/features"
                    className="px-8 py-4 border-2 border-white/50 text-white rounded-xl hover:border-white hover:bg-white/10 transition-all font-semibold backdrop-blur-sm"
                  >
                    Learn More
                  </Link>
                </div>

                {/* Trust Badges */}
                <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-white/80 font-medium">
                  <span className="flex items-center gap-1.5">✨ AI-powered</span>
                  <span className="flex items-center gap-1.5">⚡ Real-time analysis</span>
                  <span className="flex items-center gap-1.5">🔒 Privacy focused</span>
                </div>
              </div>

              {/* Right Column: Illustration */}
              <div className="hidden md:flex justify-end md:-mr-4 lg:-mr-8">
                <div className="w-full max-w-md aspect-square bg-white/10 backdrop-blur-lg rounded-3xl flex items-center justify-center border border-white/20 p-6 shadow-2xl">
                  <img
                    src={socialIllustration}
                    alt="Social Media Interactions"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ===== HOW IT WORKS SECTION ===== */}
        <section id="how-it-works" className="py-24">
          <div className="max-w-7xl mx-auto px-6">

            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight drop-shadow-lg">
                How It Works
              </h2>
              <p className="text-white/85 mt-3 max-w-xl mx-auto text-lg font-medium">
                Four simple steps to analyze your personality through text
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: '🧠',
                  title: 'Choose Analysis',
                  description: 'Select from Emotion, Sentiment, Toxicity, or Neuroticism analysis modules to focus on what matters to you.'
                },
                {
                  icon: '📤',
                  title: 'Provide Input',
                  description: 'Upload a ZIP file of social media handle, paste text manually, or chat with our AI assistant for conversational analysis.'
                },
                {
                  icon: '📊',
                  title: 'Get Insights',
                  description: 'Our NLP models process your text and display detailed results, including scores and actionable insights.'
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white/10 backdrop-blur-lg p-8 rounded-2xl border border-white/20 hover:bg-white/15 hover:border-white/30 transition-all text-center shadow-xl"
                >
                  <div className="text-6xl mb-5">{item.icon}</div>
                  <h3 className="text-2xl font-bold mb-3 text-white drop-shadow-md">
                    {item.title}
                  </h3>
                  <p className="text-white/85 text-base leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>

          </div>
        </section>

      </div>
    </div>
  );
};

export default LandingPage;