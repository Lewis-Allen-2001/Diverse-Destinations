// What people can say is wrong with a review or photo. The keys must match the
// check on public.reports in supabase/migrations.
export const REPORT_REASONS = {
  review: {
    private: "It gives away someone's private information",
    abusive: "It's abusive, hateful or threatening",
    misleading: "It's fake, wrong or misleading about the place",
    spam: "It's spam or advertising",
    profile: "The username or picture isn't suitable",
    other: "Something else",
  },
  photo: {
    private: "It shows someone or gives away something private",
    abusive: "It's abusive, hateful or upsetting",
    misleading: "It's the wrong place, or out of date",
    spam: "It's spam or advertising",
    other: "Something else",
  },
};

export const MAX_REPORT_LENGTH = 1000;
