const BLOCKED_KEYWORDS = [
  "delete",
  "drop",
  "remove",
  "truncate",
  "update",
  "set",
  "unset"
];

module.exports = function validateIntent(question) {
  const q = question.toLowerCase();
  for (const word of BLOCKED_KEYWORDS) {
    if (q.includes(word)) {
      throw new Error("Write operations are not allowed");
    }
  }
};
