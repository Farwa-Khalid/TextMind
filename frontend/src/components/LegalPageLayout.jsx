const legalBg = new URL('../assets/features-bg.jpg', import.meta.url).href;

const LegalPageLayout = ({ title, lastUpdated, children }) => {
  return (
    <div className="relative min-h-screen">

      {/* ===== BACKGROUND IMAGE ===== */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-[0.45] z-0"
        style={{ backgroundImage: `url(${legalBg})` }}
      />

      {/* ===== LIGHT WASH ===== */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-50/40 via-white/45 to-secondary-50/35 z-0" />

      {/* ===== CONTENT ===== */}
      <div className="relative z-10 max-w-3xl mx-auto px-6 py-20 pt-32">

        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900">
            {title}
          </h1>
          {lastUpdated && (
            <p className="text-sm text-gray-500 mt-3">
              Last updated: {lastUpdated}
            </p>
          )}
        </div>

        {/* Content card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-10">
          <div className="space-y-8 text-gray-700 leading-relaxed">
            {children}
          </div>
        </div>

      </div>
    </div>
  );
};

export default LegalPageLayout;