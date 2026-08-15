// ============================================================================
// Rule content for "Secret rules". Owned by the LLM side of this project,
// shaped by design-doc direction and feedback from the idea owner — not a
// file the idea owner is expected to hand-edit.
// ============================================================================
//
// Interface expected by ../engine.js:
//
//   export const RULES = [
//     { id: string, check(text: string): boolean },
//     ...
//   ];
//
// Difficulty (design doc): Easy/Medium/Hard samples 3/6/9 rules at random
// out of RULES to form one game's "list" — so a tier only appears on the
// menu once RULES has at least that many entries. RULES has 12 below, so
// all three tiers are available and still vary game to game.
//
// Design doc, "Rules" section: each rule pairs a rough component (coarse,
// findable in a few guesses — word count, word length) with a fine
// component (a subtler numeric/structural constraint) ANDed together, so
// the rough half gives players an early foothold and the fine half is
// what takes real experimentation to nail down.

function words(text) {
  return text.trim().split(/\s+/).filter(Boolean);
}

function lettersOnly(text) {
  return text.replace(/[^a-zA-Z]/g, "");
}

function countLetter(text, ch) {
  let count = 0;
  for (const c of text.toLowerCase()) if (c === ch) count++;
  return count;
}

function countVowels(text) {
  let count = 0;
  for (const c of text.toLowerCase()) if ("aeiou".includes(c)) count++;
  return count;
}

function isVowel(ch) {
  return "aeiouAEIOU".includes(ch);
}

function isConsonant(ch) {
  return /[a-zA-Z]/.test(ch) && !isVowel(ch);
}

function isPalindrome(word) {
  const w = word.toLowerCase();
  return w.length >= 2 && w === [...w].reverse().join("");
}

function hasDoubledLetter(text) {
  for (let i = 0; i < text.length - 1; i++) {
    if (
      /[a-zA-Z]/.test(text[i]) &&
      text[i].toLowerCase() === text[i + 1].toLowerCase()
    ) {
      return true;
    }
  }
  return false;
}

export const RULES = [
  {
    // rough: 2 or 3 words / fine: fewer than 3 letter 'e's
    id: "two-or-three-words-few-e",
    check(text) {
      const w = words(text);
      return (
        (w.length === 2 || w.length === 3) && countLetter(text, "e") < 3
      );
    },
  },
  {
    // rough: every word is exactly 4 letters / fine: total letter count is even
    id: "four-letter-words-even-total",
    check(text) {
      const w = words(text);
      if (w.length === 0 || !w.every((word) => lettersOnly(word).length === 4))
        return false;
      return lettersOnly(text).length % 2 === 0;
    },
  },
  {
    // rough: exactly one word / fine: no two identical letters in a row
    id: "single-word-no-doubles",
    check(text) {
      const w = words(text);
      return w.length === 1 && !hasDoubledLetter(text);
    },
  },
  {
    // rough: first and last word start with the same letter / fine: odd vowel count
    id: "matching-bookends-odd-vowels",
    check(text) {
      const w = words(text);
      if (w.length < 2) return false;
      const first = w[0][0]?.toLowerCase();
      const last = w[w.length - 1][0]?.toLowerCase();
      return first === last && countVowels(text) % 2 === 1;
    },
  },
  {
    // rough: 5 or more words / fine: no letter 'e' at all
    id: "many-words-no-e",
    check(text) {
      return words(text).length >= 5 && countLetter(text, "e") === 0;
    },
  },
  {
    // rough: at least one word of length 3 or less / fine: letter count divisible by 3
    id: "has-short-word-div3",
    check(text) {
      const w = words(text);
      const hasShort = w.some((word) => lettersOnly(word).length <= 3);
      return hasShort && lettersOnly(text).length % 3 === 0;
    },
  },
  {
    // rough: exactly one word / fine: that word is a palindrome
    id: "single-word-palindrome",
    check(text) {
      const w = words(text);
      return w.length === 1 && isPalindrome(w[0]);
    },
  },
  {
    // rough: exactly two words / fine: text ends in a consonant
    id: "two-words-end-consonant",
    check(text) {
      const w = words(text);
      if (w.length !== 2) return false;
      const trimmed = text.trim();
      const lastChar = trimmed[trimmed.length - 1];
      return isConsonant(lastChar);
    },
  },
  {
    // rough: contains no letter 'a' / fine: word count is odd
    id: "no-a-odd-word-count",
    check(text) {
      const w = words(text);
      return countLetter(text, "a") === 0 && w.length % 2 === 1;
    },
  },
  {
    // rough: first word starts with a vowel / fine: 12 letters or fewer total
    id: "starts-vowel-short-total",
    check(text) {
      const w = words(text);
      if (w.length === 0) return false;
      return isVowel(w[0][0]) && lettersOnly(text).length <= 12;
    },
  },
  {
    // rough: 3 or more words / fine: word lengths strictly alternate odd/even
    id: "alternating-word-lengths",
    check(text) {
      const w = words(text);
      if (w.length < 3) return false;
      for (let i = 1; i < w.length; i++) {
        const prevParity = lettersOnly(w[i - 1]).length % 2;
        const curParity = lettersOnly(w[i]).length % 2;
        if (prevParity === curParity) return false;
      }
      return true;
    },
  },
  {
    // rough: exactly one word / fine: contains a doubled letter
    id: "single-word-has-double",
    check(text) {
      const w = words(text);
      return w.length === 1 && hasDoubledLetter(text);
    },
  },
];
