/**
 * Full product-page content, by product page path: what the treatment is, what the research shows, who should not
 * use it, side effects, questions and references. The product page (src/pages/[program]/[product].astro) shows it
 * between its top and "Learn more" (components/product/ProductGuide.astro). A product with no entry keeps the
 * short page.
 *
 * Sermorelin and Glutathione: final wording approved by Rahel Yirga, MD (owner, 2026-12-29).
 * Any new medical wording needs a new review and a new date in GUIDE_REVIEW below.
 *
 * Markup inside strings:
 *   [[id]]      a citation, numbered by its position in `references`
 *   {{price}}   the product's own price ("$149"), from its card
 * product-guides.test.ts fails on any other {{...}} note, an unknown citation or an unused reference.
 */
import { MEDICAL_REVIEWERS, type ArticleReview } from './medical-review';
import type { ProductPage } from '../lib/products';
import type { Faq } from '../lib/seo/catalog';

export interface GuideReference {
  id: string;
  /** Authors, title, journal, year. */
  label: string;
  href: string;
  /** What kind of source it is, shown after the label. */
  kind: string;
}

export interface GuideSection {
  id: string;
  heading: string;
  paragraphs?: string[];
  table?: { head: string[]; rows: string[][] };
  list?: string[];
  after?: string[];
}

export interface ProductGuide {
  seoTitle: string;
  metaDescription: string;
  lead: string;
  glance: { label: string; value: string }[];
  sections: GuideSection[];
  faqs: Faq[];
  references: GuideReference[];
}

const pubmed = (pmid: string) => `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`;

const FDA_COMPOUNDING_QA = {
  id: 'fda-qa',
  label: 'U.S. Food and Drug Administration. Compounding and the FDA: Questions and Answers.',
  href: 'https://www.fda.gov/drugs/human-drug-compounding/compounding-and-fda-questions-and-answers',
  kind: 'Government agency',
};
const SERMORELIN: ProductGuide = {
  seoTitle: 'Sermorelin Injections Online: {{price}}/mo | WellPeps',
  metaDescription:
    'What sermorelin is, how it differs from HGH, what studies show, and who should not use it. {{price}}/mo, prescribed only if a clinician finds it right for you.',
  lead:
    'Sermorelin is a lab-made peptide that signals your pituitary gland to release your own growth hormone. Here is how it works, what the research does and doesn’t show, and what treatment through WellPeps involves.',
  glance: [
    { label: 'What it is', value: 'A synthetic copy of the active part of GHRH, the hormone your brain uses to signal growth-hormone release. It is not growth hormone.' },
    { label: 'How it’s taken', value: 'A small injection under the skin, usually at bedtime, on a schedule your provider sets.' },
    { label: 'Price', value: '{{price}} a month. Renews monthly, cancel anytime. Full refund if not prescribed.' },
    { label: 'FDA status', value: 'Compounded. Not FDA-approved. FDA has not reviewed it for safety, effectiveness or quality.' },
    { label: 'Who decides', value: 'A licensed healthcare provider reviews your health history before anything is prescribed.' },
  ],
  sections: [
    {
      id: 'what-it-is',
      heading: 'What sermorelin is, and what it isn’t',
      paragraphs: [
        'Your brain controls growth hormone with a two-step signal. The hypothalamus releases growth-hormone-releasing hormone (GHRH), and the pituitary gland answers with a pulse of growth hormone. Sermorelin is a synthetic version of the first 29 amino acids of GHRH, the shortest piece that still carries its full activity [[prakash1999]].',
        'So sermorelin doesn’t contain growth hormone. It asks your pituitary to release its own. It isn’t a steroid, and it isn’t human growth hormone (somatropin), which WellPeps doesn’t offer.',
        'Sermorelin has a real FDA history. It was approved under the brand name Geref as a test for growth-hormone deficiency, and later to treat children whose growth was slowed by it [[prakash1999]] [[thorner1996]]. The manufacturer told FDA in 2008 that it was discontinuing Geref. In 2013 FDA reviewed the question and determined that Geref was not withdrawn from sale for reasons of safety or effectiveness [[fr2013]].',
        'Today sermorelin is available as a compounded medication, prepared by a pharmacy for an individual patient. Compounded sermorelin is not FDA-approved, and FDA has not reviewed it for safety, effectiveness or quality [[fda-qa]].',
      ],
    },
    {
      id: 'how-it-works',
      heading: 'How sermorelin works in the body',
      paragraphs: [
        'Growth hormone isn’t released steadily. It comes in pulses, and the largest usually happen during sleep. Growth hormone then prompts the liver to make IGF-1 (insulin-like growth factor 1), which carries much of its effect. Both tend to fall with age [[corpas1992]].',
        'Because sermorelin works through the pituitary, how much growth hormone you release still depends on your own pituitary and the body’s normal feedback signals. That is the main way it differs from injecting growth hormone itself. It is also why it is usually taken at bedtime, to line up with the body’s night-time pulse. The adult studies below gave it at night as well [[khorram1997]] [[vittone1997]].',
      ],
    },
    {
      id: 'research',
      heading: 'What the research shows, and what it doesn’t',
      paragraphs: [
        'Here is an honest summary of the main human studies. Each one is linked, so you can read it yourself. Several used GHRH peptides closely related to sermorelin rather than sermorelin itself, and we say so where that applies.',
      ],
      table: {
        head: ['Study', 'Who took part', 'What was given', 'What was found'],
        rows: [
          ['Corpas et al., 1992 [[corpas1992]]', '10 healthy men averaging 68, compared with 9 young men', 'GHRH(1-29), the same molecule as sermorelin, injected twice daily for 14 days', 'At the higher dose, 24-hour growth hormone and IGF-1 rose to levels similar to the young men’s. Blood sugar and blood pressure didn’t change.'],
          ['Vittone et al., 1997 [[vittone1997]]', '11 healthy men aged 64 to 76 with low IGF-1', 'GHRH(1-29) once nightly for 6 weeks', 'Night-time growth hormone rose but IGF-1 didn’t. Two of six strength tests improved. Body composition didn’t change. No significant side effects.'],
          ['Khorram et al., 1997 [[khorram1997]]', '19 men and women aged 55 to 71', 'Placebo for 4 weeks, then a close analog of sermorelin nightly for 16 weeks', 'Growth hormone rose. IGF-1 rose too, then drifted back toward its starting level by week 16. Lean mass and insulin sensitivity rose in men only. Men reported better well-being; sleep quality didn’t change. Blood fats rose briefly.'],
          ['Vitiello et al., 2006 [[vitiello2006]]', '89 healthy adults averaging 68', 'Daily GHRH or placebo for 6 months', 'Better scores than placebo on several thinking and memory tests.'],
          ['Baker et al., 2012 [[baker2012]]', '152 adults aged 55 to 87, 66 with mild cognitive impairment', 'Tesamorelin (a different, FDA-approved GHRH analog) or placebo nightly for 20 weeks', 'Better executive-function scores and less body fat than placebo. Mild side effects were more common with treatment (68% vs 36%).'],
          ['Thorner et al., 1996 [[thorner1996]]', '110 children with growth-hormone deficiency', 'Sermorelin once daily at bedtime for up to a year', 'Growth speed roughly doubled in the first 6 months. This is the use FDA approved.'],
        ],
      },
      list: [
        'Sermorelin and related GHRH peptides reliably raise growth hormone, and often IGF-1, in older adults.',
        'Effects on muscle, fat, strength and thinking are mixed. They come from small, short studies, several using related peptides.',
        'No large, long-term trial shows that sermorelin improves health, energy or aging in healthy adults, and compounded sermorelin hasn’t been tested in trials.',
        'The long-term effects of raising growth hormone and IGF-1 in adults aren’t fully known.',
      ],
      after: ['We’d rather you start with realistic expectations: some people notice no change at all.'],
    },
    {
      id: 'who',
      heading: 'Who it may suit, and who shouldn’t use it',
      paragraphs: [
        'A provider may consider sermorelin for an adult who wants to discuss growth-hormone signaling as part of a broader healthy-aging plan, after reviewing their health history, medicines and goals. It doesn’t replace sleep, nutrition, exercise or care for a diagnosed condition.',
        '<strong>Don’t use sermorelin if you have active cancer or an active tumor, or are being checked for one.</strong> Growth hormone and IGF-1 help cells grow, and it isn’t known whether raising them could help a tumor grow.',
        'Tell your provider first if you:',
      ],
      list: [
        'have had cancer, a pituitary or brain tumor, or radiation to the head',
        'have diabetes, prediabetes or high blood sugar',
        'have an underactive thyroid or take thyroid medicine',
        'have heart, kidney or liver disease, high blood pressure, or swelling from fluid retention',
        'are allergic to sermorelin or any ingredient on the label, including a preservative',
        'are pregnant, plan to become pregnant or are breastfeeding (do not use it unless your provider has told you to)',
      ],
    },
    {
      id: 'getting-it',
      heading: 'How an online sermorelin evaluation works at WellPeps',
      list: [
        '<strong>1. Answer the health questions.</strong> The online health questions cover your health history, medicines and goals.',
        '<strong>2. Check out.</strong> You pay {{price}} at checkout, before review. If you aren’t prescribed sermorelin, you get a full refund.',
        '<strong>3. A licensed clinician reviews it.</strong> They decide whether sermorelin is appropriate for you, may ask follow-up questions, and can decide not to prescribe it.',
        '<strong>4. A licensed pharmacy prepares it.</strong> If you are prescribed sermorelin, a state-licensed pharmacy prepares it for you and ships it to your door.',
        '<strong>5. Ongoing care.</strong> You can message your care team, and your clinician checks in and can change or stop treatment.',
      ],
      after: [
        'WellPeps runs the online platform. Independent licensed clinicians make every prescribing decision, and licensed pharmacies fill the prescriptions.',
      ],
    },
    {
      id: 'how-to-take',
      heading: 'How you take it',
      list: [
        '<strong>The injection:</strong> a small needle just under the skin.',
        '<strong>Timing:</strong> usually at bedtime.',
        '<strong>Dose and schedule:</strong> set by your provider and printed on your label. We don’t publish a standard dose, because FDA hasn’t established one for adults.',
        '<strong>Using it and storing it:</strong> follow the instructions on your pharmacy label, and message your care team if anything is unclear.',
        '<strong>Follow-up:</strong> your provider checks in and can change or stop treatment.',
      ],
    },
    {
      id: 'timeline',
      heading: 'What to expect over time',
      list: [
        '<strong>First weeks.</strong> In studies, growth hormone rose within days and IGF-1 within about two weeks [[khorram1997]] [[corpas1992]]. You won’t feel a hormone level. Mild injection-site reactions or flushing are most likely now.',
        '<strong>Around three months.</strong> The longer adult studies ran four to six months. This is a sensible point to review with your provider whether to continue.',
        '<strong>After that.</strong> Your provider decides whether to keep going, change the plan or stop. There’s no proven benefit to continuing indefinitely.',
      ],
    },
    {
      id: 'side-effects',
      heading: 'Side effects and safety',
      paragraphs: [
        'In studies, the most common side effects were facial flushing and pain at the injection site [[prakash1999]]. Reported with sermorelin and similar products: pain, redness, swelling, itching or bruising at the injection site; flushing; headache; nausea; dizziness; and changes in sleep or activity level.',
        'Because sermorelin acts on growth hormone, other effects are possible: swelling of the hands, feet or ankles; joint or muscle aches; numbness or tingling in the hands; and changes in blood sugar. The body may also make antibodies to sermorelin. For a compounded product, side effects and how often they happen may be different or unknown.',
        '<strong>Call 911</strong> for a serious allergic reaction or trouble breathing. <strong>Contact your provider right away</strong> for sudden swelling or fast weight gain, new numbness or tingling, signs of high blood sugar (very thirsty, urinating often, blurred vision), shakiness or sweating if you take diabetes medicine, or any new lump or growth.',
        'Tell your provider about steroid medicines, thyroid medicine, hormone therapy (testosterone or estrogen), insulin or other diabetes medicines, and any growth hormone or growth-hormone-releasing product, including peptides bought online. Sermorelin may be banned in sport and by drug-testing programs; if you are tested, check the rules that apply to you [[wada]]. The full safety information is on our <a href="/safety/healthy-aging/">Healthy Aging safety page</a>.',
      ],
    },
  ],
  faqs: [
    { q: 'Is sermorelin the same as HGH?', a: 'No. HGH (somatropin) is growth hormone itself. Sermorelin prompts your pituitary to release your own, so the body’s normal controls stay involved. They aren’t interchangeable: in children with growth-hormone deficiency, sermorelin increased growth less than daily somatropin did [[prakash1999]].' },
    { q: 'Is sermorelin a steroid?', a: 'No. It’s a short peptide (a chain of amino acids) that copies part of a natural brain signal. It doesn’t contain testosterone or any other steroid hormone.' },
    { q: 'How soon will I notice a difference?', a: 'Hormone levels change within weeks, but how you feel is a separate question. The adult studies ran four to six months and found mixed results, and some people notice nothing. Your provider will check in and decide with you whether to continue.' },
    { q: 'Is sermorelin FDA-approved?', a: 'Not as it’s offered today. The brand Geref was FDA-approved for children with growth-hormone deficiency and is no longer sold. Compounded sermorelin is not FDA-approved, and FDA hasn’t reviewed it for safety, effectiveness or quality [[fda-qa]].' },
    { q: 'Can I use it with testosterone or other hormone therapy?', a: 'Only if your provider says so. Tell them about every hormone, medicine and supplement you take, including peptides bought elsewhere, and don’t combine them on your own.' },
    { q: 'What if I’m not prescribed sermorelin?', a: 'You get a full refund. If you are prescribed it, your plan renews monthly and you can cancel anytime. See our <a href="/refund-and-cancellation/">refund and cancellation policy</a>.' },
    { q: 'Will sermorelin affect a drug test?', a: 'Growth-hormone-releasing peptides are on the World Anti-Doping Agency’s prohibited list [[wada]]. If you compete or are tested at work, check your rules before starting.' },
    { q: 'How much does sermorelin cost at WellPeps?', a: '{{price}} a month. That covers the online health questions, your licensed clinician’s review, follow-up care, your medication if prescribed, messaging with your care team and standard shipping. There is no setup or cancellation fee. Lab tests are billed separately if your provider recommends them, and you get a full refund if you are not prescribed.' },
    { q: 'Will sermorelin help me lose belly fat?', a: 'The studies don’t show that. In the two adult studies that measured body fat, it did not change [[khorram1997]] [[vittone1997]]. One found more lean mass in men only [[khorram1997]]. The research showing less body fat used tesamorelin, a different medicine [[baker2012]]. WellPeps does not offer sermorelin for weight loss.' },
    { q: 'What is the usual sermorelin dosage?', a: 'There is no FDA-established dose for adults, so your provider sets yours and it is printed on your label. In the adult studies above, sermorelin or a close analog was injected under the skin once or twice a day, mostly at bedtime [[corpas1992]] [[vittone1997]] [[khorram1997]]. Those were research schedules, not WellPeps dosing. Don’t change your dose without talking to your provider.' },
    { q: 'Sermorelin vs ipamorelin: what’s the difference?', a: 'Both lead to growth-hormone release, but through different signals. Sermorelin copies GHRH, the brain’s own growth-hormone-releasing hormone. Ipamorelin is a different lab-made peptide that acts on a separate receptor, the one used by growth-hormone-releasing peptides (GHRPs) [[raun1998]]. The study that introduced ipamorelin was done in rats and pigs [[raun1998]]. Ipamorelin is not FDA-approved, and WellPeps doesn’t offer it.' },
    { q: 'Does sermorelin come as a nasal spray or a pill?', a: 'Some telehealth companies offer compounded sermorelin as a nasal spray. Through WellPeps, sermorelin is available only as an injection under the skin, the form used in the human studies on this page.' },
    { q: 'Does sermorelin raise testosterone?', a: 'There is no evidence in people that it does. Sermorelin acts on growth hormone, not testosterone. In one small study, men reported better libido and well-being, but that came from a questionnaire and the study had no separate placebo group [[khorram1997]].' },
  ],
  references: [
    { id: 'prakash1999', label: 'Prakash A, Goa KL. Sermorelin: a review of its use in the diagnosis and treatment of children with idiopathic growth hormone deficiency. BioDrugs. 1999;12(2):139-157.', href: pubmed('18031173'), kind: 'Peer-reviewed review' },
    { id: 'thorner1996', label: 'Thorner M, et al. Once daily subcutaneous growth hormone-releasing hormone therapy accelerates growth in growth hormone-deficient children during the first year of therapy. J Clin Endocrinol Metab. 1996;81(3):1189-1196.', href: pubmed('8772599'), kind: 'Clinical trial' },
    { id: 'fr2013', label: 'Food and Drug Administration. Determination That GEREF (Sermorelin Acetate) Injection Products Were Not Withdrawn From Sale for Reasons of Safety or Effectiveness. Fed Regist. 2013;78(42):14095-14096.', href: 'https://www.govinfo.gov/content/pkg/FR-2013-03-04/html/2013-04827.htm', kind: 'Government notice' },
    FDA_COMPOUNDING_QA,
    { id: 'corpas1992', label: 'Corpas E, et al. Growth hormone (GH)-releasing hormone-(1-29) twice daily reverses the decreased GH and insulin-like growth factor-I levels in old men. J Clin Endocrinol Metab. 1992;75(2):530-535.', href: pubmed('1379256'), kind: 'Clinical study' },
    { id: 'khorram1997', label: 'Khorram O, et al. Endocrine and metabolic effects of long-term administration of [Nle27]growth hormone-releasing hormone-(1-29)-NH2 in age-advanced men and women. J Clin Endocrinol Metab. 1997;82(5):1472-1479.', href: pubmed('9141536'), kind: 'Placebo-controlled trial' },
    { id: 'vittone1997', label: 'Vittone J, et al. Effects of single nightly injections of growth hormone-releasing hormone (GHRH 1-29) in healthy elderly men. Metabolism. 1997;46(1):89-96.', href: pubmed('9005976'), kind: 'Clinical study' },
    { id: 'vitiello2006', label: 'Vitiello MV, et al. Growth hormone releasing hormone improves the cognition of healthy older adults. Neurobiol Aging. 2006;27(2):318-323.', href: pubmed('16399214'), kind: 'Placebo-controlled trial' },
    { id: 'baker2012', label: 'Baker LD, et al. Effects of growth hormone-releasing hormone on cognitive function in adults with mild cognitive impairment and healthy older adults: results of a controlled trial. Arch Neurol. 2012;69(11):1420-1429.', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3764914/', kind: 'Randomized controlled trial' },
    { id: 'wada', label: 'World Anti-Doping Agency. The Prohibited List.', href: 'https://www.wada-ama.org/en/prohibited-list', kind: 'International authority' },
    { id: 'raun1998', label: 'Raun K, Hansen BS, Johansen NL, et al. Ipamorelin, the first selective growth hormone secretagogue. Eur J Endocrinol. 1998;139(5):552-561.', href: pubmed('9849822'), kind: 'Animal and laboratory study' },
  ],
};

const GLUTATHIONE: ProductGuide = {
  seoTitle: 'Glutathione Injections Online: {{price}}/mo | WellPeps',
  metaDescription:
    'What glutathione is, injection vs. oral, what studies show, and who should not use it. {{price}}/mo, prescribed only if a clinician finds it right for you.',
  lead:
    'Glutathione is an antioxidant your body makes in nearly every cell. Here is what it does, what the research on supplements and injections really shows, and what treatment through WellPeps involves.',
  glance: [
    { label: 'What it is', value: 'A small molecule your body makes from three amino acids, best known as the main antioxidant inside cells.' },
    { label: 'How it’s taken', value: 'An injection, on a schedule your provider sets.' },
    { label: 'Price', value: '{{price}} a month. Renews monthly, cancel anytime. Full refund if not prescribed.' },
    { label: 'FDA status', value: 'Compounded. Not FDA-approved. FDA has not reviewed it for safety, effectiveness or quality.' },
    { label: 'What we don’t claim', value: 'Skin lightening, “detox,” immune boosting or anti-aging. The evidence doesn’t support those claims.' },
  ],
  sections: [
    {
      id: 'what-it-is',
      heading: 'What glutathione is',
      paragraphs: [
        'Glutathione is a tripeptide: three amino acids (glutamate, cysteine and glycine) joined together. Nearly every cell makes it. Inside cells it helps neutralize reactive molecules made during normal metabolism, works alongside other antioxidants, and helps cells process some medicines and other compounds [[forman2009]].',
        'Levels can be lower in older adults, and researchers are studying whether that matters for health [[sekhar2011]].',
        'Glutathione injections prescribed through WellPeps are compounded, prepared by a pharmacy for an individual patient. Compounded medications are not FDA-approved, and FDA hasn’t reviewed them for safety, effectiveness or quality [[fda-qa]].',
      ],
    },
    {
      id: 'forms',
      heading: 'Injection, oral or nasal: what the research shows',
      paragraphs: [
        'People often ask whether an injection is better than a capsule. Here is what the studies found for each form. Several were done in people with a specific disease, so they don’t tell us what happens in healthy adults.',
      ],
      table: {
        head: ['Form', 'Study', 'What was found'],
        rows: [
          ['Oral capsules', 'Richie et al., 2015 [[richie2015]]: 54 healthy adults, 250 or 1,000 mg a day or placebo for 6 months', 'Glutathione in blood cells and plasma rose by about 30 to 35% at the higher dose, then fell back within a month of stopping.'],
          ['Liposomal oral', 'Sinha et al., 2018 [[sinha2018]]: 12 healthy adults, 500 or 1,000 mg a day for 1 month', 'Blood levels rose within 1 to 2 weeks. A small pilot with no placebo group, funded by a supplement maker.'],
          ['Building blocks (glycine + NAC)', 'Kumar et al., 2023 [[kumar2023]]: 24 older adults, GlyNAC or placebo for 16 weeks', 'Low glutathione was corrected and several markers improved. This is a different product from a glutathione injection.'],
          ['IV infusion', 'Hauser et al., 2009 [[hauser2009]]: 21 people with Parkinson’s disease, 3 times a week for 4 weeks', 'Well tolerated, but not significantly better than placebo.'],
          ['Nasal spray', 'Mischley et al., 2017 [[mischley2017]]: 45 people with Parkinson’s disease, for 3 months', 'Not better than placebo. One person on the higher dose developed a heart-muscle problem (cardiomyopathy).'],
        ],
      },
      after: [
        'The bottom line: we found no head-to-head study showing that injections work better than oral glutathione for healthy adults. Some patients and providers choose an injection because it doesn’t pass through digestion. That is a reasonable thing to discuss with your provider, but it isn’t a proven advantage.',
      ],
    },
    {
      id: 'evidence',
      heading: 'What is known, and what isn’t',
      list: [
        '<strong>Known:</strong> your body makes glutathione, and it is central to cells’ antioxidant defenses [[forman2009]].',
        '<strong>Early research:</strong> studies of glutathione’s building blocks in older adults are promising but small [[sekhar2011]] [[kumar2023]].',
        '<strong>Not established:</strong> that glutathione injections benefit healthy adults, slow aging, support the immune system or remove toxins. WellPeps doesn’t claim that they do.',
        '<strong>Skin lightening:</strong> reviews find little good evidence for IV glutathione, and a 2025 systematic review advised against IV use for this purpose because of weak results and side effects [[sonthalia2018]] [[sarkar2025]]. Glutathione isn’t offered through WellPeps for skin lightening.',
      ],
    },
    {
      id: 'who',
      heading: 'Who it may suit, and who shouldn’t use it',
      paragraphs: [
        'A provider may consider glutathione for an adult who wants to discuss antioxidant support as part of a broader healthy-aging plan, after reviewing their health history and medicines. It doesn’t replace a balanced diet, sleep, exercise or care for a diagnosed condition.',
        'Tell your provider first if you:',
      ],
      list: [
        'are allergic to glutathione or any ingredient on the label',
        'have asthma or other breathing problems',
        'have cancer or are being treated for it',
        'have kidney or liver disease',
        'are pregnant, plan to become pregnant or are breastfeeding (the effects are not known)',
      ],
    },
    {
      id: 'how-to-take',
      heading: 'How you take it',
      list: [
        '<strong>Using it and storing it:</strong> follow the instructions on your pharmacy label, and message your care team if anything is unclear.',
        '<strong>Dose and schedule:</strong> set by your provider and printed on your label. There’s no standard dose for general wellness, so we don’t publish one.',
        '<strong>Follow-up:</strong> your provider checks in, answers questions by message and can change or stop treatment.',
      ],
    },
    {
      id: 'timeline',
      heading: 'What to expect',
      paragraphs: [
        'In the six-month oral trial, glutathione levels rose within the first month and returned to baseline within a month of stopping [[richie2015]]. Whether a higher level changes how you feel hasn’t been shown. Many people notice no difference, and that’s worth knowing before you start. Your provider will review with you whether to continue.',
      ],
    },
    {
      id: 'side-effects',
      heading: 'Side effects and safety',
      paragraphs: [
        'Reported with glutathione: pain, redness, swelling or itching at the injection site; rash, hives or itching; stomach cramps, bloating or loose stools; flushing; and headache. The long-term effects of glutathione injections are not well known. For a compounded product, side effects and how often they happen may be different or unknown.',
        '<strong>Call 911</strong> for a serious allergic reaction or trouble breathing. <strong>Get medical care right away</strong> for a spreading rash, blisters, peeling skin or sores in the mouth or eyes. <strong>Contact your provider promptly</strong> for wheezing, or for any rash that does not go away.',
        'Little is known about how glutathione interacts with other medicines. Tell your provider about every prescription, over-the-counter medicine, vitamin and supplement you use, and about any cancer treatment. The full safety information is on our <a href="/safety/healthy-aging/">Healthy Aging safety page</a>.',
      ],
    },
  ],
  faqs: [
    { q: 'Are glutathione injections better than oral glutathione?', a: 'Not proven. A six-month trial found that daily oral glutathione raised body levels in healthy adults [[richie2015]], and we found no study that compared injections with capsules head to head. Your provider can talk through which form makes sense for you.' },
    { q: 'Will glutathione lighten my skin?', a: 'Glutathione isn’t offered through WellPeps for skin lightening. The evidence for IV glutathione is weak, and a 2025 systematic review advised against IV use for this purpose [[sarkar2025]].' },
    { q: 'Does glutathione detox your body?', a: 'Glutathione helps cells process some compounds as part of normal metabolism [[forman2009]]. That isn’t the same as a “detox,” and there’s no good evidence that extra glutathione removes toxins in healthy people.' },
    { q: 'Can I raise my glutathione levels naturally?', a: 'Your body builds glutathione from amino acids found in protein foods, and cysteine is usually the one in shortest supply. In a small study of 8 older adults, two weeks of cysteine and glycine supplements raised glutathione levels to those of younger adults [[sekhar2011]]. A varied diet with enough protein, plus good sleep and regular exercise, is a sensible base whatever you decide about treatment.' },
    { q: 'Why would someone choose an injection over a supplement?', a: 'Glutathione taken by mouth has to survive digestion, and for years researchers doubted much of it was absorbed. Newer trials show oral forms can raise body levels [[richie2015]] [[sinha2018]], so the choice is less clear-cut than it once seemed. Some people prefer a provider-guided prescription with a set schedule and follow-up. Others are happy with a supplement. Your provider can talk through the trade-offs, including cost.' },
    { q: 'How often will I take it?', a: 'Your provider sets the schedule and it’s printed on your label.' },
    { q: 'Is glutathione FDA-approved?', a: 'No. Glutathione injections are compounded. Compounded medications are not FDA-approved and haven’t been reviewed by FDA for safety, effectiveness or quality [[fda-qa]].' },
    { q: 'Can I use glutathione with NAD+ or other treatments?', a: 'Possibly, but only if your provider agrees. Tell them about everything you take. Little is known about how glutathione interacts with other medicines.' },
    { q: 'Can I use it if I’m pregnant or breastfeeding?', a: 'Tell your provider first. The effects of glutathione injections in pregnancy and breastfeeding are not known.' },
    { q: 'What if I’m not prescribed glutathione?', a: 'You get a full refund. If you are prescribed it, your plan renews monthly and you can cancel anytime. See our <a href="/refund-and-cancellation/">refund and cancellation policy</a>.' },
  ],
  references: [
    { id: 'forman2009', label: 'Forman HJ, Zhang H, Rinna A. Glutathione: overview of its protective roles, measurement, and biosynthesis. Mol Aspects Med. 2009;30(1-2):1-12.', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2696075/', kind: 'Peer-reviewed review' },
    { id: 'sekhar2011', label: 'Sekhar RV, et al. Deficient synthesis of glutathione underlies oxidative stress in aging and can be corrected by dietary cysteine and glycine supplementation. Am J Clin Nutr. 2011;94(3):847-853.', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3155927/', kind: 'Clinical study' },
    FDA_COMPOUNDING_QA,
    { id: 'richie2015', label: 'Richie JP Jr, et al. Randomized controlled trial of oral glutathione supplementation on body stores of glutathione. Eur J Nutr. 2015;54(2):251-263.', href: pubmed('24791752'), kind: 'Randomized controlled trial' },
    { id: 'sinha2018', label: 'Sinha R, et al. Oral supplementation with liposomal glutathione elevates body stores of glutathione and markers of immune function. Eur J Clin Nutr. 2018;72(1):105-111.', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6389332/', kind: 'Pilot study' },
    { id: 'kumar2023', label: 'Kumar P, et al. Supplementing glycine and N-acetylcysteine (GlyNAC) in older adults improves glutathione deficiency, oxidative stress, mitochondrial dysfunction, inflammation, physical function, and aging hallmarks: a randomized clinical trial. J Gerontol A Biol Sci Med Sci. 2023;78(1):75-89.', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9879756/', kind: 'Randomized controlled trial' },
    { id: 'hauser2009', label: 'Hauser RA, et al. Randomized, double-blind, pilot evaluation of intravenous glutathione in Parkinson’s disease. Mov Disord. 2009;24(7):979-983.', href: pubmed('19230029'), kind: 'Randomized controlled trial' },
    { id: 'mischley2017', label: 'Mischley LK, et al. Phase IIb study of intranasal glutathione in Parkinson’s disease. J Parkinsons Dis. 2017;7(2):289-299.', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5438472/', kind: 'Randomized controlled trial' },
    { id: 'sonthalia2018', label: 'Sonthalia S, et al. Glutathione for skin lightening: a regnant myth or evidence-based verity? Dermatol Pract Concept. 2018;8(1):15-21.', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5808366/', kind: 'Peer-reviewed review' },
    { id: 'sarkar2025', label: 'Sarkar R, et al. Glutathione as a skin-lightening agent and in melasma: a systematic review. Int J Dermatol. 2025;64(6):992-1004.', href: pubmed('39444151'), kind: 'Systematic review' },
  ],
};

export const PRODUCT_GUIDES: Readonly<Record<string, ProductGuide>> = {
  '/healthy-aging/sermorelin/': SERMORELIN,
  '/healthy-aging/glutathione/': GLUTATHIONE,
};

/** Who reviewed the guides, and when: the final wording, edits included, was approved 2026-12-29 (owner). */
export const GUIDE_REVIEW: ArticleReview = { reviewer: MEDICAL_REVIEWERS['rahel-yirga-md'], reviewedOn: '2026-12-29' };

export const guideFor = (page: Pick<ProductPage, 'path'>): ProductGuide | undefined => PRODUCT_GUIDES[page.path];

/** {{price}} -> "$149", from the product's card. */
export function withPrice(text: string, page: Pick<ProductPage, 'price'>): string {
  if (!text.includes('{{price}}')) return text;
  if (!page.price) throw new Error('product-guides: {{price}} is used for a product with no price');
  return text.replaceAll('{{price}}', `$${page.price}`);
}

/** Page HTML for a guide string: the price filled in, citations numbered and linked. */
export function guideHtml(text: string, guide: ProductGuide, page: Pick<ProductPage, 'price'>): string {
  return withPrice(text, page).replace(/\s*\[\[([\w-]+)\]\]/g, (_, id: string) => {
    const n = guide.references.findIndex((r) => r.id === id) + 1;
    if (!n) throw new Error(`product-guides: unknown reference ${id}`);
    return `<sup class="pg-cite"><a href="#ref-${id}" aria-label="Reference ${n}">[${n}]</a></sup>`;
  });
}

/** The same string as plain text, for structured data. */
export function guidePlain(text: string, page: Pick<ProductPage, 'price'>): string {
  return withPrice(text, page).replace(/\s*\[\[[\w-]+\]\]/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}
