// The questions on the review form. Each key is a column in the reviews table,
// so changing a key or an answer also needs a change in supabase/migrations.
// The answers are also scored there to give each place its star ratings: see
// the get_place_stars function.
export const REVIEW_QUESTIONS = {
  step_free: {
    question: "Could you get in and around without steps?",
    label: "Step-free access",
    answers: { yes: "Yes", partly: "Partly", no: "No" },
  },
  accessible_toilet: {
    question: "Was there an accessible toilet?",
    label: "Accessible toilet",
    answers: { yes: "Yes", no: "No" },
  },
  quiet_space: {
    question: "Was there somewhere quiet to take a break?",
    label: "Quiet space",
    answers: { yes: "Yes", moderate: "Moderate", no: "No" },
  },
  noise: {
    question: "How noisy was it?",
    label: "Noise",
    answers: { quiet: "Quiet", moderate: "Moderate", loud: "Loud" },
  },
  lighting: {
    question: "How bright was the lighting?",
    label: "Lighting",
    answers: { soft: "Soft", moderate: "Moderate", bright: "Bright or harsh" },
  },
  crowds: {
    question: "How crowded was it?",
    label: "Crowds",
    answers: { calm: "Calm", moderate: "Moderate", busy: "Busy" },
  },
};

export const MAX_COMMENT_LENGTH = 1000;
