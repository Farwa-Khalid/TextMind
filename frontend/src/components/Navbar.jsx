import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';


const Navbar = () => {
  const [isAboutOpen, setIsAboutOpen] = useState(false);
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
    <nav className="bg-white border-b border-gray-200 px-6 py-4 fixed top-0 left-0 right-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
       {/* Logo */}
{/* ===== LOGO WITH IMAGE ===== */}
<Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
  <img 
    src="/src/assets/logo.png" 
    alt="TextMind Logo" 
    className="w-24 h-auto object-contain"
  />
</Link>

        {/* Navigation Links */}
        <div className="flex items-center gap-8">
          <Link 
            to="/features" 
            className="text-gray-600 hover:text-primary-600 hover:underline hover:font-semibold underline-offset-4 transition-all"
          >
                   Features
          </Link>
          <a 
  href="#how-it-works" 
  onClick={handleHowItWorksClick}
  className="text-gray-600 hover:text-primary-600 hover:underline hover:font-semibold underline-offset-4 transition-all duration-200"
>
              How It Works
</a>
          
          {/* About Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsAboutOpen(!isAboutOpen)}
              className="text-gray-600 hover:text-primary-600 hover:underline hover:font-semibold underline-offset-4 transition-all flex items-center gap-1"
            >
              About <span className="text-xs">▼</span>
            </button>
            {isAboutOpen && (
              <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-2">
                <Link to="/about" className="block px-4 py-2 hover:bg-gray-50">About Us</Link>
                <Link to="/team" className="block px-4 py-2 hover:bg-gray-50">Team</Link>
                <Link to="/faq" className="block px-4 py-2 hover:bg-gray-50">FAQ</Link>
                <Link to="/contact" className="block px-4 py-2 hover:bg-gray-50">Contact</Link>
              </div>
            )}
          </div>
        </div>

        {/* Auth Buttons */}
        <div className="flex items-center gap-4">
          <Link
            to="/login"
            className="px-6 py-2.5 text-primary-600 border-2 border-primary-600 rounded-lg hover:bg-primary-50 transition-all font-medium"
          >
            Log In
          </Link>
          <Link
            to="/signup"
            className="px-6 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 hover:shadow-lg transition-all font-medium"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;