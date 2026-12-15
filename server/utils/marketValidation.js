
const POSITIVE_WORDS = [
  "good", "great", "excellent", "amazing", "useful",
  "helpful", "love", "like", "interested", "innovative",
  "valuable", "needed", "support", "success", "promising",
  "beneficial", "effective", "interested", "potential",
];

const NEGATIVE_WORDS = [
  "bad", "poor", "useless", "boring", "expensive",
  "difficult", "problem", "issue", "hate", "dislike",
  "unrealistic", "risky", "impossible", "unnecessary",
  "confusing", "concern", "weak", "limited",
];

const clampScore = (score) => Math.max(0, Math.min(100, score));

export const calculateMarketValidation = (
  comments = [],
  externalSignals = null
) => {
  const safeComments = Array.isArray(comments) ? comments : [];

  // 1. Unique commenter diversity (30%)
  const uniqueCommenters = new Set(
    safeComments
      .map((comment) => comment.user?._id || comment.user)
      .filter(Boolean)
      .map((userId) => String(userId))
  );

  const uniqueCommenterCount = uniqueCommenters.size;

  const diversityScore = clampScore(
    (uniqueCommenterCount / 10) * 100
  );

  // 2. Comment depth (30%)
  const commentWordCounts = safeComments.map((comment) => {
    const text = String(comment.text || "").trim();
    return text ? text.split(/\s+/).length : 0;
  });

  const averageWords =
    commentWordCounts.length > 0
      ? commentWordCounts.reduce((total, count) => total + count, 0) /
        commentWordCounts.length
      : 0;

  const depthScore = clampScore(
    (averageWords / 30) * 100
  );

  // 3. Comment sentiment (25%)
  let positiveCount = 0;
  let negativeCount = 0;
  let neutralCount = 0;

  safeComments.forEach((comment) => {
    const words = String(comment.text || "")
      .toLowerCase()
      .match(/\b[a-z]+\b/g) || [];

    const positiveMatches = words.filter((word) =>
      POSITIVE_WORDS.includes(word)
    ).length;

    const negativeMatches = words.filter((word) =>
      NEGATIVE_WORDS.includes(word)
    ).length;

    if (positiveMatches > negativeMatches) {
      positiveCount++;
    } else if (negativeMatches > positiveMatches) {
      negativeCount++;
    } else {
      neutralCount++;
    }
  });

  const hasComments = safeComments.length > 0;

  const sentimentScore = hasComments
    ? clampScore(
        ((positiveCount + neutralCount * 0.5) /
          safeComments.length) *
          100
      )
    : null;

  // 4. Optional external signals (15%)
  // Pass an object like { score: 80, source: "..." } when
  // an external validation provider is integrated.
  const hasExternalSignal =
    externalSignals &&
    typeof externalSignals.score === "number" &&
    Number.isFinite(externalSignals.score);

  const externalScore = hasExternalSignal
    ? clampScore(externalSignals.score)
    : null;

  // Calculate weighted average using only available factors.
  // Unavailable factors are excluded from the denominator.
  const factors = [
    { score: diversityScore, weight: 30 },
    { score: depthScore, weight: 30 },
    ...(hasComments
      ? [{ score: sentimentScore, weight: 25 }]
      : []),
    ...(hasExternalSignal
      ? [{ score: externalScore, weight: 15 }]
      : []),
  ];

  const totalWeight = factors.reduce(
    (total, factor) => total + factor.weight,
    0
  );

  const weightedScore = factors.reduce(
    (total, factor) =>
      total + factor.score * factor.weight,
    0
  );

  const marketValidationScore =
    totalWeight > 0
      ? Math.round(weightedScore / totalWeight)
      : 0;

  return {
    score: marketValidationScore,

    breakdown: {
      commenterDiversity: {
        score: Math.round(diversityScore),
        weight: 30,
        uniqueCommenters: uniqueCommenterCount,
        details: `${uniqueCommenterCount} unique commenters`,
      },

      commentDepth: {
        score: Math.round(depthScore),
        weight: 30,
        averageWords: Number(averageWords.toFixed(1)),
        details: `Average ${averageWords.toFixed(1)} words per comment`,
      },

      sentiment: {
        available: hasComments,
        score: sentimentScore === null
          ? null
          : Math.round(sentimentScore),
        weight: 25,
        positive: positiveCount,
        neutral: neutralCount,
        negative: negativeCount,
        details: hasComments
          ? "Rule-based sentiment estimate from comment keywords"
          : "No comments available for sentiment analysis",
      },

      externalSignals: {
        available: Boolean(hasExternalSignal),
        score: externalScore,
        weight: 15,
        source: hasExternalSignal
          ? externalSignals.source || "External source"
          : null,
        details: hasExternalSignal
          ? "External validation signal included"
          : "No external signal provider configured",
      },
    },

    methodology:
      "Market validation is estimated using unique commenter diversity, comment depth, comment sentiment, and optional external signals. Likes and saves are excluded.",
  };
};
