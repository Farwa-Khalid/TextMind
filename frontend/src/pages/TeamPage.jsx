import { Link } from 'react-router-dom';

const teamBg = new URL('../assets/features-bg.jpg', import.meta.url).href;

const TeamPage = () => {
  const team = [
    {
      name: 'Farwa Khalid',
      role: 'Team Lead / Full-Stack Developer',
      description: 'Leads backend development and system integration.',
      initials: 'FK',
    },
    {
      name: 'Fajar Awan',
      role: 'ML & NLP Engineer',
      description: 'Develops ML models for personality analysis.',
      initials: 'FA',
    },
    {
      name: 'Zainab Saeed',
      role: 'Frontend & Backend Developer',
      description: 'Builds the frontend and authentication system.',
      initials: 'ZS',
    },
    {
      name: 'Dr. Ehzaz Mustafa',
      role: 'Project Supervisor',
      description: 'Provides guidance, reviews progress, and ensures project quality.',
      initials: 'EM',
      isSupervisor: true,
    },
  ];

  return (
    <div className="relative min-h-screen">

      {/* ===== BACKGROUND IMAGE ===== */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-[0.45] z-0"
        style={{ backgroundImage: `url(${teamBg})` }}
      />

      {/* ===== LIGHT WASH ===== */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-50/40 via-white/45 to-secondary-50/35 z-0" />

      {/* ===== CONTENT ===== */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 py-20 pt-32">

        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 text-center mb-4">
          Meet Our Team
        </h1>
        <p className="text-gray-500 text-center mb-12 max-w-2xl mx-auto">
          The dedicated team behind TextMind
        </p>

        <div className="grid md:grid-cols-3 gap-6">
          {team.map((member) => (
            <div
              key={member.name}
              className={`bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center hover:shadow-lg transition-all ${
                member.isSupervisor ? 'md:col-start-2' : ''
              }`}
            >
              <div className="w-20 h-20 bg-primary-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                {member.initials}
              </div>

              <h3 className="text-lg font-semibold text-gray-900">
                {member.name}
              </h3>

              <p className="text-sm text-primary-600 font-medium">
                {member.role}
              </p>

              <p className="text-sm text-gray-500 mt-2">
                {member.description}
              </p>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};

export default TeamPage;