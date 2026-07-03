import { Link } from 'react-router-dom';
//import socialIllustration from '../assets/social-media-illustration.svg'; // Import the SVG
const socialIllustration = new URL('../assets/social-media-illustration.svg', import.meta.url).href;

const LandingPage = () => {
  return (
    <div>
      {/* ===== HERO SECTION ===== */}
      <section className="min-h-[80vh] flex items-center bg-gradient-to-br from-primary-50 via-white to-secondary-50/30">
        <div className="max-w-7xl mx-auto px-6 py-20 w-full">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left Column: Text */}
            <div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-gray-900 leading-tight">
                Predict Neuroticism <br />
                from Tweets
              </h1>
              <p className="mt-6 text-lg md:text-xl text-gray-600 max-w-lg">
                Understand personality through language using AI. Upload tweets and get an instant, data-driven neuroticism score.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  to="/signup"
                  className="px-8 py-4 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all hover:scale-105 shadow-lg shadow-primary-200 flex items-center gap-2"
                >
                  Get Started <span>→</span>
                </Link>
                <Link
                  to="/features"
                  className="px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-xl hover:border-primary-600 hover:text-primary-600 transition-all"
                >
                  Learn More
                </Link>
              </div>
              {/* Trust Badges */}
              <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-gray-500">
                <span className="flex items-center gap-1">✨ AI-powered</span>
                <span className="flex items-center gap-1">⚡ Real-time analysis</span>
                <span className="flex items-center gap-1">🔒 Privacy focused</span>
              </div>
            </div>

            {/* Right Column: Illustration */}
            <div className="hidden md:flex justify-center">
              <div className="w-full max-w-md aspect-square bg-gradient-to-br from-primary-200/50 to-secondary-200/50 rounded-3xl flex items-center justify-center border border-primary-100 p-4">
               {/* <img 
                  src={socialIllustration}
                  alt="Social Media Interactions" 
                  className="w-full h-full object-contain"
                />*/}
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
<section id="how-it-works" className="py-20">
  <div className="max-w-7xl mx-auto px-6">
    <div className="text-center mb-16">
      <h2 className="text-3xl md:text-4xl font-bold text-gray-900">How It Works</h2>
      <p className="text-gray-500 mt-2 max-w-xl mx-auto">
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
          description: 'Upload a ZIP file of tweets, paste text manually, or chat with our AI assistant for conversational analysis.' 
        },
        { 
          icon: '📊', 
          title: 'Get Insights', 
          description: 'Our NLP models process your text and display detailed results, including scores and actionable insights.' 
        },
      ].map((item, idx) => (
        <div
          key={idx}
          className="bg-white p-8 rounded-2xl hover:shadow-xl transition-shadow text-center border border-primary-100"
        >
          <div className="text-5xl mb-4">{item.icon}</div>
          <h3 className="text-xl font-bold mb-2 text-gray-900">{item.title}</h3>
          <p className="text-gray-600">{item.description}</p>
        </div>
      ))}
    </div>
  </div>
</section>
    </div>
  );
};

export default LandingPage;