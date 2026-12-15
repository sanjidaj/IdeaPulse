// Profanity blocklist (starter list)
const profanityWords = [
  "fuck",
  "shit",
  "bitch",
  "asshole",
  "bastard",
  "motherfucker",
];

// Blocked URL domains
const spamDomains = [
  "bit.ly",
  "tinyurl.com",
  "cutt.ly",
  "is.gd",
  "rb.gy",
];

// Check whether content contains profanity
const containsProfanity = (text) => {
  const normalizedText = text.toLowerCase();

  return profanityWords.find((word) => {
    const regex = new RegExp(`\\b${word}\\b`, "i");
    return regex.test(normalizedText);
  });
};

// Extract URLs and check against blocked domains
const containsSpamUrl = (text) => {
  const urlRegex = /https?:\/\/[^\s]+|www\.[^\s]+/gi;

  const urls = text.match(urlRegex) || [];

  for (const url of urls) {
    try {
      const normalizedUrl = url.startsWith("www.")
        ? `https://${url}`
        : url;

      const hostname = new URL(normalizedUrl).hostname
        .toLowerCase()
        .replace(/^www\./, "");

      const isBlocked = spamDomains.some(
        (domain) =>
          hostname === domain ||
          hostname.endsWith(`.${domain}`)
      );

      if (isBlocked) {
        return hostname;
      }
    // eslint-disable-next-line no-unused-vars
    } catch (error) {
      continue;
    }
  }

  return null;
};

// Main moderation function
export const checkContent = (text) => {
  if (!text || typeof text !== "string") {
    return {
      isBlocked: false,
      reason: null,
    };
  }

  const profanity = containsProfanity(text);

  if (profanity) {
    return {
      isBlocked: true,
      reason: "Your content contains inappropriate language.",
    };
  }

  const spamUrl = containsSpamUrl(text);

  if (spamUrl) {
    return {
      isBlocked: true,
      reason: "Your content contains a blocked URL.",
    };
  }

  return {
    isBlocked: false,
    reason: null,
  };
};