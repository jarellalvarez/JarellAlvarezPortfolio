export const thread = [
  ['Sam', 'Monday', 'Can we move interviews without cancelling and rebooking?'],
  ['Priya', 'Monday', 'Calendar sync is fixed on staging.'],
  ['Maya', 'Yesterday', 'Only confirmed interviews trigger an email.'],
  ['Theo', 'Yesterday', 'I’ll update the empty state.'],
];
// problem, impact, outcome: public case-study facts only
export const stories = [
  { id: 'class', slug: 'corporate-ascent', name: 'Corporate Ascent', h: 'I couldn’t listen and run the game.',
    pio: ['Three views to run, with 11 tabs on the projector alone.', 'I hunted for controls while students asked questions.', 'I run class on one screen. Students play on their phones.'],
    tie: 'Keep the issue in view when the agent asks for a decision.', out: 'Three instructor views became one' },
  { id: 'map', slug: 'copperleaf', name: 'Copperleaf', h: 'Where do I start?',
    pio: ['New hires struggled to build investment models.', 'Demos took longer, and clients lost track of the steps.', 'We shipped a guide showing how the parts of a model connect.'],
    tie: 'Link the rule back to the comment where the team agreed on it.', out: 'A map of Framework Designer' },
  { id: 'portal', slug: 'mavi', name: 'MAVI', h: 'What needs me next?',
    pio: ['Hiring ran through email, so clients couldn’t see where things stood.', 'Almost every step needed someone at MAVI to push it along.', 'I designed one place to review candidates, book interviews and sign agreements.'],
    tie: 'Show which decision is waiting and what changed since yesterday.', out: 'Three hiring tasks in one portal' },
];

export const media = {
 class: [
   ['Student town','/linear/town.mp4'],
   ['Projector · Version 3','/work/corporate-ascent/v3-projector-1400.webp'],
   ['Live class','/work/corporate-ascent/live-class.webp'],
   ['Classroom demo · 49s','/work/corporate-ascent/video/ca-overview.mp4']
 ],
 map: [
   ['Value model','/work/copperleaf/value-model.webp'],
   ['Navigation guide','/work/copperleaf/navigation-guide-1400.webp'],
   ['Resource guide','/work/copperleaf/resource-guide.webp']
 ],
 portal: [
   ['Candidate review','/work/mavi/hifi-candidates-1400.webp'],
   ['Overview','/work/mavi/hifi-dashboard-1400.webp'],
   ['My tasks','/work/mavi/hifi-tasks-1400.webp']
 ]
};
