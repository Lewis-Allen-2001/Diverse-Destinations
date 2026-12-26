// Must match the check on public.reports in supabase/migrations.
export const REPORT_REASONS = {
  private: "It gives away someone's private information",
  abusive: "It's abusive, hateful or threatening",
  misleading: "It's wrong or misleading about the place",
  spam: "It's spam or advertising",
  profile: "The username or picture isn't suitable",
  other: "Something else",
};

export const MAX_REPORT_LENGTH = 1000;
