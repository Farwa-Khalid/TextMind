const ExplainableText = ({ text, attributions }) => {
  if (!attributions || attributions.length === 0) {
    return <p className="text-gray-700">{text}</p>;
  }

  // Map words to their contributions (lowercase for matching)
  const contributionMap = {};
  attributions.forEach(a => {
    contributionMap[a.word.toLowerCase()] = a.contribution;
  });

  // Find max contribution to scale the color opacity
  const maxContribution = Math.max(...attributions.map(a => Math.abs(a.contribution)));

  // Split text into words while keeping spaces
  const words = text.split(/(\s+)/);

  return (
    <div>
      <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">
        {words.map((word, i) => {
          // Clean word for matching (remove punctuation)
          const cleanWord = word.replace(/[^\w]/g, '').toLowerCase();
          const contribution = contributionMap[cleanWord];

          if (!contribution) {
            return <span key={i}>{word}</span>;
          }

          // Opacity based on contribution strength
          const intensity = Math.abs(contribution) / maxContribution;
          const opacity = Math.min(1, intensity * 1.5);

          // Red for toxic/negative, Green for positive
          const isPositive = contribution > 0;
          const highlightColor = isPositive ? 'bg-green-200' : 'bg-red-200';
          const strongColor = isPositive ? 'bg-green-400 text-white' : 'bg-red-400 text-white';

          return (
            <span
              key={i}
              className={`${intensity > 0.6 ? strongColor : highlightColor} rounded px-0.5`}
              style={{ opacity }}
              title={`Contribution: ${contribution > 0 ? '+' : ''}${contribution.toFixed(3)}`}
            >
              {word}
            </span>
          );
        })}
      </p>

      {/* Legend */}
      <div className="mt-3 pt-3 border-t border-gray-200 text-xs text-gray-500">
        <span className="font-medium">Key drivers:</span>{' '}
        {attributions.slice(0, 5).map((a, i) => (
          <span key={i} className="inline-block mr-2">
            <span className="font-mono bg-gray-100 px-1.5 py-0.5 rounded">{a.word}</span>{' '}
            <span className={a.contribution > 0 ? 'text-green-600' : 'text-red-600'}>
              {a.contribution > 0 ? '+' : ''}{a.contribution.toFixed(2)}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
};

export default ExplainableText;