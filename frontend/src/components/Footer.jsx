
import { Link, useLocation, useNavigate } from 'react-router-dom';

const Footer = () => {
  const location = useLocation();
const navigate = useNavigate();

const handleHowItWorksClick = (e) => {
  e.preventDefault();

  if (location.pathname === '/') {
    const section = document.getElementById('how-it-works');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  } else {
    navigate('/');
    setTimeout(() => {
      const section = document.getElementById('how-it-works');
      if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
      }
    }, 300);
  }
};
  return (
    <footer className="bg-white border-t border-gray-200 py-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div>
            <h3 className="text-xl font-bold text-primary-600">
                        TextMind</h3>
            <p className="text-gray-500 mt-2 text-sm">
                     AI-powered personality analysis </p>
          </div>

          {/* Quick Links Column */}
          <div>
            <h4 className="font-semibold mb-3 text-gray-900">
                         Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link 
                  to="/features" 
                  className="footer-link text-gray-500 hover:text-primary-600 hover:underline hover:font-semibold underline-offset-2 transition-all duration-200"
                >
                         Features
                </Link>
              </li>
              <li>
  <a 
    href="#how-it-works" 
    onClick={handleHowItWorksClick}
    className="text-gray-500 hover:!text-primary-600 hover:underline underline-offset-2 transition-all duration-200"
  >
                         How It Works
  </a>
</li>
              <li>
                <Link 
                  to="/about" 
                  className="footer-link text-gray-500 hover:text-primary-600 hover:underline hover:font-semibold underline-offset-2 transition-all duration-200"
                >
                          About
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal Column */}
          <div>
            <h4 className="font-semibold mb-3 text-gray-900">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link 
                  to="/privacy" 
                  className="footer-link text-gray-500 hover:text-primary-600 hover:underline hover:font-semibold underline-offset-2 transition-all duration-200"
                >
                               Privacy Policy
                </Link>
              </li>
              <li>
                <Link 
                  to="/terms" 
                  className="footer-link text-gray-500 hover:text-primary-600 hover:underline hover:font-semibold underline-offset-2 transition-all duration-200"
                >
                             Terms of Service
                </Link>
              </li>
              <li>
                <Link 
                  to="/cookies" 
                  className="footer-link text-gray-500 hover:text-primary-600 hover:underline hover:font-semibold underline-offset-2 transition-all duration-200"
                >
                              Cookie Policy
                </Link>
              </li>
               <li className="pt-3 mt-2 border-t-2 border-primary-200">
      <Link 
        to="/admin/login" 
        className="flex items-center gap-2 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
      >
        <span className="text-lg">👑</span>
                              Admin Panel
        <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full ml-auto">Secure</span>
      </Link>
    </li>
            </ul>
          </div>

          {/* Social Column */}
          <div>
            <h4 className="font-semibold mb-3 text-gray-900">Follow Us</h4>
            <div className="flex gap-4 text-2xl">
              <a 
                href="#" 
                className="text-gray-400 hover:text-primary-600 hover:scale-110 transition-all duration-200"
                aria-label="Twitter"
              >
                🐦
              </a>
              <a 
                href="#" 
                className="text-gray-400 hover:text-primary-600 hover:scale-110 transition-all duration-200"
                aria-label="LinkedIn"
              >
                💼
              </a>
              <a 
                href="#" 
                className="text-gray-400 hover:text-primary-600 hover:scale-110 transition-all duration-200"
                aria-label="Email"
              >
                📧
              </a>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-200 mt-8 pt-8 text-center text-sm text-gray-400">
                          © 2026 TextMind. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;