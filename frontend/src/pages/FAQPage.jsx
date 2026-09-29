import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';

const faqBg = new URL('../assets/features-bg.jpg', import.meta.url).href;

const FAQPage = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      icon: '🧠',
      question: 'What is Neuroticism?',
      answer:
        'Neuroticism is a personality trait characterized by emotional reactivity, anxiety, and sensitivity to stress. It is one of the Big Five personality traits (OCEAN model).',
    },
    {
      icon: '⚙️',
      question: 'How does TextMind work?',
      answer:
        'TextMind uses Natural Language Processing (NLP) and Machine Learning to analyze text patterns and predict neuroticism scores on a scale of 0-100%.',
    },
    {
      icon: '📤',
      question: 'What input methods are supported?',
      answer:
        'You can  paste text manually or write down your statements, or interact with our AI chatbot assistant for analysis.',
    },
    {
      icon: '🔒',
      question: 'Is my data private?',
      answer:
        'Yes! We prioritize your privacy. All data is securely stored and only used for analysis within your account.',
    },
    {
      icon: '⚠️',
      question: 'Can I use TextMind for clinical diagnosis?',
      answer:
        'No. TextMind is designed for self-awareness and educational purposes only. It should not be used as a substitute for professional medical advice or diagnosis.',
    },
  ];

  return (
    <div className="relative min-h-screen">

      {/* ===== BACKGROUND IMAGE ===== */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-[0.45] z-0"
        style={{ backgroundImage: `url(${faqBg})` }}
      />

      {/* ===== LIGHT WASH ===== */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-50/40 via-white/45 to-secondary-50/35 z-0" />

      {/* ===== CONTENT ===== */}
      <div className="relative z-10 max-w-4xl mx-auto px-6 py-20 pt-32">

        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900">
            Frequently Asked Questions
          </h1>
          <p className="text-gray-500 mt-4 max-w-xl mx-auto">
            Find answers to common questions about TextMind
          </p>
        </div>

        {/* FAQ Items */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-100">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={index}>
                <button
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="w-full text-left px-6 py-5 flex items-center justify-between hover:bg-gray-50 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl flex-shrink-0">{faq.icon}</span>
                    <span className="text-base font-medium text-gray-900 group-hover:text-primary-600 transition-colors">
                      {faq.question}
                    </span>
                  </div>
                  <span className="ml-4 flex-shrink-0">
                    {isOpen ? (
                      <ChevronUpIcon className="w-5 h-5 text-primary-600" />
                    ) : (
                      <ChevronDownIcon className="w-5 h-5 text-gray-400 group-hover:text-primary-600 transition-colors" />
                    )}
                  </span>
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-gray-600 leading-relaxed">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer CTA */}
        <div className="mt-12 text-center">
          <p className="text-gray-500">
            Still have questions?{' '}
            <Link
              to="/contact"
              className="text-primary-600 hover:text-primary-700 hover:underline font-medium"
            >
              Contact us
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};

export default FAQPage;