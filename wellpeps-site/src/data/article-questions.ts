/**
 * Learning Center question groups (B2 redesign, approved by Dana 2026-12-29).
 *
 * The hub indexes every article by the question it answers rather than by topic alone.
 * Topic still filters the index (the tabs); the question decides which column an article sits in.
 * An article missing here falls into "How does it work?" so a new article never disappears from the
 * hub; the test in article-questions.test.ts fails until it is given a group.
 */

export type QuestionGroup = 'right' | 'how' | 'expect' | 'habits';

export const QUESTION_GROUPS: readonly { id: QuestionGroup; title: string; lede: string }[] = [
  { id: 'right', title: 'Is it right for me?', lede: 'Causes, symptoms, and when to talk to a provider.' },
  { id: 'how', title: 'How does it work?', lede: 'How treatments work and how the options compare.' },
  { id: 'expect', title: 'What should I expect?', lede: 'Side effects, timelines, and what care looks like.' },
  { id: 'habits', title: 'Everyday health habits', lede: 'The everyday basics underneath every program.' },
];

export const DEFAULT_QUESTION_GROUP: QuestionGroup = 'how';

export const ARTICLE_QUESTIONS: Readonly<Record<string, QuestionGroup>> = {
  // Is it right for me?
  'could-you-be-a-candidate-for-glp1-weight-management': 'right',
  'understanding-obesity-as-a-chronic-disease': 'right',
  'understanding-hair-loss': 'right',
  'male-pattern-baldness': 'right',
  'female-hair-thinning': 'right',
  'understanding-erectile-dysfunction': 'right',
  'when-to-talk-to-a-healthcare-provider-about-ed': 'right',
  'common-causes-of-low-libido-in-men': 'right',
  'performance-anxiety-and-sexual-health': 'right',
  'lifestyle-factors-that-affect-sexual-health': 'right',
  'when-is-telehealth-appropriate': 'right',
  // How does it work?
  'understanding-glp1-medications': 'how',
  'oral-vs-injectable-glp1-medications': 'how',
  'semaglutide-vs-tirzepatide': 'how',
  'understanding-compounded-medications': 'how',
  'hunger-appetite-and-fullness': 'how',
  'oral-vs-topical-minoxidil': 'how',
  'finasteride-explained': 'how',
  'sildenafil-vs-tadalafil': 'how',
  'daily-vs-on-demand-ed-medication': 'how',
  'pt-141-explained': 'how',
  'what-are-peptides': 'how',
  'nad-explained': 'how',
  'sermorelin-explained': 'how',
  'mic-b12-explained': 'how',
  'glutathione-explained': 'how',
  'how-telehealth-works': 'how',
  'personalized-treatment-plans': 'how',
  'understanding-laboratory-testing': 'how',
  // What should I expect?
  'common-glp1-side-effects': 'expect',
  'weight-loss-plateaus-explained': 'expect',
  'common-questions-about-glp1-medications': 'expect',
  'online-weight-management-consultation': 'expect',
  'stopping-glp1-medication': 'expect',
  'why-am-i-not-losing-weight-on-glp1': 'expect',
  'why-hair-growth-takes-time': 'expect',
  'prescription-delivery': 'expect',
  'hipaa-and-telehealth-privacy': 'expect',
  // Everyday health habits
  'healthy-habits-for-long-term-weight-management': 'habits',
  'healthy-aging': 'habits',
  'healthy-nutrition': 'habits',
  'managing-stress': 'habits',
  'benefits-of-regular-exercise': 'habits',
  'importance-of-hydration': 'habits',
  'why-sleep-matters': 'habits',
  'recovery-and-performance': 'habits',
};

export function questionGroupFor(slug: string): QuestionGroup {
  return ARTICLE_QUESTIONS[slug] ?? DEFAULT_QUESTION_GROUP;
}
