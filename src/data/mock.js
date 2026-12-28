// Static mock data for the whole mockup. Every person, number, school and score here is invented.
import { reactive } from 'vue';
export const interviewer = { honorific: 'Ms', name: 'Hannah Whitlock' };
export const fullName = (p) => `${p.honorific} ${p.name}`;
export const honorifics = ['Prof.', 'Dr', 'Ms', 'Mr'];

const employeeSeed = [
  { id: '047218365', gender: 'm', name: 'Lachlan Ferris', status: 'not-done', track: 'Standard entry' },
  { id: '221604973', gender: 'f', minor: true, name: 'Megan Cho', status: 'done', track: 'Standard entry' },
  { id: '335917204', gender: 'm', name: 'Riley Dawson', status: 'sent', track: 'Honours stream', by: 'Ms Hannah Whitlock', at: '08:40' },
  { id: '224086519', gender: 'f', minor: true, name: 'Tahlia Burns', status: 'sent', track: 'Standard entry', by: 'Mr Liam Brennan', at: '09:15' },
  { id: '052743186', gender: 'm', name: 'Thomas Greer', status: 'done', track: 'Foundation program' },
  { id: '329450871', gender: 'f', minor: true, name: 'Kiara Jovanovic', status: 'returned', track: 'Standard entry' },
  { id: '226391748', gender: 'm', name: 'Angus Doyle', status: 'done', track: 'Honours stream' },
  { id: '322108465', gender: 'f', minor: true, name: 'Sarah Hobbs', status: 'sent', refix: true, track: 'Standard entry', by: 'Ms Hannah Whitlock', at: '09:48' },
  { id: '055627913', gender: 'f', minor: true, name: 'Mei Zhang', status: 'returned', track: 'Standard entry' },
  { id: '329871450', gender: 'm', name: 'Jarrah Simmons', status: 'done', track: 'Foundation program' },
  { id: '223549806', gender: 'f', minor: true, name: 'Abby Brooks', status: 'done', track: 'Standard entry' },
  { id: '334206781', gender: 'm', name: 'Omar Wade', status: 'not-done', track: 'Honours stream' },
  { id: '346015927', gender: 'f', minor: true, name: 'Shanti Orr', status: 'in-progress', track: 'Foundation program',
    by: 'Ms Hannah Whitlock', stepIndex: 3, savedAt: 'Yesterday 16:40' },
  { id: '342768109', gender: 'm', name: 'Gabriel Mancini', status: 'in-progress', track: 'Standard entry',
    by: 'Ms Hannah Whitlock', stepIndex: 0, savedAt: 'Today 08:12' },
  { id: '345380216', gender: 'f', minor: true, name: 'Renee Tsang', status: 'stopped', track: 'Standard entry' },
];

export const statusMeta = {
  'done': { label: 'Completed', chip: 'success' },
  'not-done': { label: 'Not completed', chip: 'neutral' },
  'in-progress': { label: 'In progress', chip: 'info' },
  'sent': { label: 'Awaiting approval', byInterviewer: 'Sent for approval', chip: 'warning' },
  'returned': { label: 'Returned for fixes', byInterviewer: 'Waiting for fixes', chip: 'error' },
  'inquiry': { label: 'In team lead inquiry', chip: 'error' },
  'stopped': { label: 'Process stopped', chip: 'neutral' },
};

export const recentSearchIds = ['047218365', '335917204', '224086519', '329450871', '055627913', '334206781'];

export const completedInterviews = [
  { id: '221604973', gender: 'f', interviewer: 'Hannah Whitlock', date: '13/11/2026' },
  { id: '052743186', gender: 'm', interviewer: 'Priya Nair', date: '12/11/2026' },
  { id: '226391748', gender: 'm', interviewer: 'Hannah Whitlock', date: '10/11/2026' },
  { id: '329871450', gender: 'm', interviewer: 'Liam Brennan', date: '09/11/2026' },
  { id: '223549806', gender: 'f', interviewer: 'Priya Nair', date: '05/11/2026' },
];

export const personFacts = [
  { label: 'Status', value: 'In admission process', code: '02' },
  { label: 'Status reason', value: 'Standard', code: '01' },
  { label: 'Status valid to', value: '20/09/2027' },
  { label: 'Entry pathway', value: 'Standard entry' },
  { label: 'Course start', value: '20/09/2027', note: 'Semester 2, 2027' },
];

export const steps = ['Briefing', 'Interview', 'Data verification', 'Summary'];

export const institutions = [
  { id: 1, name: 'Wattle Flat Primary School', from: '01/02/2014', to: '15/12/2019', city: 'Ballarat', type: 'Primary school', grades: 'Years 1–6' },
  { id: 2, name: 'Goldfields Junior Secondary', from: '01/02/2020', to: '15/12/2020', city: 'Ballarat', type: 'Junior secondary', grades: 'Year 7' },
  { gap: true, id: 'g1', months: 10, from: '01/02/2021', to: '15/12/2021' },
  { id: 3, name: 'Lycée des Tilleuls', from: '01/02/2022', to: '15/12/2022', city: 'France, Lyon', type: 'Junior secondary', grades: 'Year 9', abroad: true },
  { id: 4, name: 'Corio Bay Boarding School', from: '01/02/2023', to: '31/08/2023', city: 'Geelong', type: 'Boarding school', grades: '-' },
  { gap: true, id: 'g2', months: 3, from: '01/09/2023', to: '15/12/2023' },
  { id: 5, name: 'Merri Creek Secondary College', from: '01/02/2024', to: '15/12/2025', city: 'Brunswick', type: 'Secondary college', grades: 'Years 11–12' },
];

export const applicantBirthYear = 2008;

export const institutionTypes = ['Primary school', 'Junior secondary', 'Secondary college', 'Boarding school', 'Technical college', 'Foundation program', 'Other'];

export const gapReasons = ['Moved house', 'Health reason', 'Work', 'Time overseas', 'Other'];

export const year12Results = [
  { id: 1,  subject: 'Computing', units: 4, school: 'Merri Creek Secondary College' },
  { id: 2,  subject: 'English', units: 4, school: 'Merri Creek Secondary College' },
  { id: 3,  subject: 'French', units: null, school: 'Lycée des Tilleuls', abroad: true },
  { id: 4,  subject: 'History', units: 2, school: 'Merri Creek Secondary College' },
  { id: 5,  subject: 'Legal Studies', units: 2, school: 'Corio Bay Boarding School' },
  { id: 6,  subject: 'Legal Studies', units: 1, school: 'Merri Creek Secondary College' },
  { id: 7,  subject: 'Literature', units: 2, school: 'Merri Creek Secondary College' },
  { id: 8,  subject: 'Mathematical Methods', units: null, school: 'Lycée des Tilleuls', abroad: true },
  { id: 9,  subject: 'Mathematical Methods', units: 2, school: 'Corio Bay Boarding School' },
  { id: 10, subject: 'Mathematical Methods', units: 3, school: 'Merri Creek Secondary College' },
  { id: 11, subject: 'Physics', units: 4, school: 'Merri Creek Secondary College' },
];

export const unitOptions = [1, 2, 3, 4];

export const interviewKinds = [
  { id: 1, name: 'Admission interview', short: 'Admission' },
  { id: 2, name: 'Alternative interview', short: 'Alternative' },
  { id: 3, name: 'Access needs interview', short: 'Access needs' },
  { id: 4, name: 'International interview', short: 'International' },
];

export const gradeScale = [
  { v: 100, name: 'Very low' }, { v: 121, name: 'Very low' }, { v: 212, name: 'Nearly low' },
  { v: 200, name: 'Low' }, { v: 232, name: 'Below average' }, { v: 300, name: 'Low average' },
  { v: 323, name: 'Average' }, { v: 343, name: 'High average' }, { v: 434, name: 'Above average' },
  { v: 400, name: 'High' }, { v: 454, name: 'Nearly outstanding' }, { v: 500, name: 'Outstanding' },
  { v: 545, name: 'Outstanding' },
];
export const SCALE13 = gradeScale.map((g) => g.v);
export const SCALE5 = [100, 200, 300, 400, 500];
export const gradeName = (v) => gradeScale.find((g) => g.v === v)?.name ?? '';

const YES_NO_NA = ['Yes', 'No', 'Not asked'];
const T = (no, q, types, a = '', extra = {}) => ({ no, q, type: 'text', required: true, types, a, ...extra });
const YN = (no, q, types, a = '', extra = {}) => ({ no, q, type: 'yesno', required: true, types, a, ...extra });
const CH = (no, q, types, options, a = '', extra = {}) => ({ no, q, type: 'choice', options, required: true, types, a, ...extra });
const S5 = (no, q, types, a, extra = {}) => ({ no, q, type: 'scale', options: SCALE5, required: true, types, a, ...extra });
const S13 = (no, q, types, a, extra = {}) => ({ no, q, type: 'scale', options: SCALE13, required: true, types, a, ...extra });

export const chapters = [
  { id: 1, name: 'Interview details', types: [1, 2, 4], questions: [
    T('', 'Interview conducted by', [1, 2, 3, 4], 'Ms Hannah Whitlock'),
    YN('1', 'Repeat interview', [1, 2, 4], 'No'),
    YN('3', 'International interview', [1, 4], 'No'),
  ] },
  { id: 2, name: 'Motivation to study', types: [1, 4], questions: [
    S5('4', 'Motivation to study', [1, 4], 400, { flag: 'check' }),
  ] },
  { id: 3, name: 'Course fit', types: [1, 4], questions: [
    S5('5', 'Course fit', [1, 4], 300),
    T('6', 'What they want to study and why', [1, 4], 'Computer science; drawn to problem solving and working in a team'),
    CH('7', 'Course choice', [1, 4], ['Decided', 'Undecided', 'No preference yet'], 'Decided'),
    T('8', 'Knowledge of the course', [1, 4], 'Knows the unit names, not what they cover'),
    T('9', 'Open days', [1, 4], 'Did not attend'),
    T('10', 'Second preference and why', [1, 4], 'Open to it, wants to hear what would suit him'),
    T('11', 'Knowledge of entry requirements', [1, 4], '', { flag: 'missing', filled: 'Did not come up' }),
    T('12', 'Response to the workload', [1, 4], 'Interested; asked how many hours a week it takes'),
  ] },
  { id: 4, name: 'Social skills', types: [1, 4], questions: [
    S13('13', 'Social skills', [1, 4], 343),
    S5('14', 'Teamwork', [1, 4], 400),
    T('15', 'Social circle', [1, 4], 'A steady group from school in Brunswick'),
    T('16', 'Close friends', [1, 4], 'Three close friends, one of them from Ballarat days'),
    T('17', 'Shared activities', [1, 4], 'They meet almost every week'),
    T('18', 'Free time', [1, 4], 'Out with friends; sometimes visits family in Ballarat'),
    T('19', 'Meeting new people', [1, 4], 'Gets along outside his close group too'),
    T('20', 'What matters in a study partner', [1, 4], 'Someone you can rely on under pressure'),
    T('21', 'Role in a group', [1, 4], 'Does not lead, but is heard'),
    T('22', 'Studying alone or in a group, and why', [1, 4], 'Prefers a group; says he loses focus alone'),
    S5('23', 'Mutual support', [1, 4], 300),
    T('24', 'Helping others', [1, 4], 'Helped a friend catch up after a long absence'),
    T('25', 'Receiving help', [1, 4], 'Friends passed on notes while he recovered from surgery'),
    T('26', 'Let down in shared work', [1, 4], 'Describes a project partner who missed the deadline'),
    T('27', 'Asking for help', [1, 4], 'Asks for help only once he is stuck'),
    CH('28', 'Working with teachers and staff', [1, 4], ['No particular difficulty', 'Some difficulty'], 'No particular difficulty', { note: true }),
  ] },
  { id: 5, name: 'Performance at school', types: [1, 4], questions: [
    S13('29', 'Performance at school', [1, 4], 323),
    T('30', 'Type of schooling', [1, 4], 'Secondary college, science stream'),
    T('31', 'Attendance', [1, 4], 'Hardly any absences'),
    T('32', 'Study hours', [1, 4], 'Eight to three, plus two hours at home'),
    T('33', 'Grasp of the material', [1, 4], 'Keeps up; says he studies before a test'),
    T('34', 'Late submissions', [1, 4], 'None'),
    T('35', 'Homework', [1, 4], 'Hands it in, not always on time'),
    T('36', 'Major assignments', [1, 4], 'Submitted every major assignment'),
    T('37', 'Exam preparation', [1, 4], 'Tends to study at the last minute'),
    T('38', 'Relationship with teachers', [1, 4], 'Describes a good relationship with his coordinator'),
    T('39', 'Other schools', [1, 4], 'A year at Corio Bay Boarding School and a year at school in Lyon'),
    T('40', 'Time out of school', [1, 4], 'About ten months during the move overseas, and three months after shoulder surgery'),
    T('41', 'School changes', [1, 4], 'Three moves, two of them because the family moved house'),
  ] },
  { id: 6, name: 'Activities outside school', types: [1, 4], questions: [
    S13('42', 'Activities outside school', [1, 4], 343),
    T('43', 'Clubs and hobbies', [1, 4], 'Robotics club, apart from the recovery period'),
    T('44', 'Volunteering', [1, 4], 'Tutors younger students in maths'),
    T('45', 'Sport', [1, 4], 'Basketball twice a week with friends'),
    T('46', 'Interests', [1, 4], 'Photography and bushwalking'),
    T('47', 'Work experience', [1, 4], 'Worked one summer at a computer shop'),
  ] },
  { id: 7, name: 'Coping', types: [1], questions: [
    S13('48', 'Coping with difficulty', [1], 323),
    T('49', 'Dealing with an office', [1], 'Raised a mark with the school office and got an answer'),
    T('50', 'Sense of unfairness', [1], 'Describes a mark he felt did not reflect the work'),
    T('51', 'With classmates', [1], 'Gets along, stays out of conflict'),
    T('52', 'Disagreement', [1], 'An argument with a partner over splitting project work'),
    T('53', 'How it was resolved', [1], 'Prefers to talk directly with whoever is involved'),
    T('54', 'A significant difficulty', [1], 'The shoulder injury before Year 12 exams; worked with a physio'),
    T('55', 'Day-to-day independence', [1], 'Manages on his own, works and studies'),
    T('56', 'Persistence', [1], 'Went back to basketball after recovering'),
  ] },
  { id: 8, name: 'Organisation', types: [1], questions: [
    S13('57', 'Organisation', [1], 323),
    T('58', 'Learning environment', [1], 'Describes a good atmosphere in class'),
    T('59', 'Getting to school', [1], 'On time, by tram'),
    T('60', 'Time management', [1], 'Stays for clubs after school'),
    T('61', 'Task management', [1], 'Works from lists on his phone'),
    T('62', 'Study space at home', [1], 'His own room, quiet and tidy'),
  ] },
  { id: 9, name: 'Needs and adjustments', types: [1, 3], questions: [
    CH('63', 'Needs and adjustments', [1, 3], ['Yes', 'No', 'Not asked', 'Asked unnecessarily'], 'No'),
    CH('64', 'Extra time in exams', [1, 3], YES_NO_NA, 'No'),
    CH('65', 'Diagnosed learning adjustments', [1, 3], YES_NO_NA, 'No'),
    CH('66', 'Physical access', [1, 3], YES_NO_NA, 'No'),
    CH('67', 'Language support', [1, 3], YES_NO_NA, 'No'),
    CH('69', 'Living on campus', [1, 3], YES_NO_NA, 'No'),
    CH('70', 'Financial support', [1, 3], YES_NO_NA, 'No'),
    CH('71', 'Working while studying', [1, 3], YES_NO_NA, 'No'),
    CH('72', 'Distance from campus', [1, 3], YES_NO_NA, 'Not asked'),
    CH('73', 'Caring for a family member', [1, 3], YES_NO_NA, 'No'),
    CH('74', 'Previous study elsewhere', [1, 3], YES_NO_NA, 'Not asked'),
    CH('', 'Source of referral', [1, 3],
      ['Applicant request', 'Interviewer recommendation', 'Documents presented', 'Existing assessment', 'Earlier request', 'Other source', 'No referral'], 'No referral'),
  ] },
  { id: 10, name: 'Interview summary', types: [1, 3], questions: [
    T('75', 'Interview summary', [1, 3],
      'Grew up in Ballarat and went to primary and junior secondary school there. In Year 9 the family moved to Lyon for his mother’s work, and he studied there for a year. He then spent a year at a boarding school in Geelong and finished secondary school in Brunswick. Two periods out of school: about ten months during the move, and three months after shoulder surgery. Wants to study computer science and stresses he is ready to put in the work.',
      { long: true, placeholder: 'Type the interview summary...' }),
    CH('76', 'Further interview needed', [1, 3], YES_NO_NA, 'No'),
    S13('77', 'Motivation rating', [1, 3], 400),
    S13('78', 'Fit rating', [1, 3], 343),
    T('79', 'Weighted score', [1, 3], '18'),
    T('80', 'Opinion on motivation', [1, 3], 'High. Wants a demanding course and is ready to put in the work.'),
    T('81', 'Opinion on fit', [1, 3], 'High average. Comes across as serious and willing to work.'),
    YN('82', 'Referred to course advice', [1, 2, 3], 'No'),
    YN('83', 'Referred to the Access Centre', [1, 2, 3], 'No'),
    YN('84', 'Referred to Student Services', [1, 2, 3], 'No'),
    YN('85', 'Referred to the Careers Centre', [1, 2, 3], 'No'),
    YN('86', 'Exam adjustments requested', [1, 2, 3], 'No'),
    YN('87', 'Housing requested', [1, 2, 3], 'No'),
    YN('88', 'Equity scholarship requested', [1, 2, 3], 'No'),
    YN('89', 'Merit scholarship requested', [1, 2, 3], 'No'),
    YN('90', 'Part-time study', [1, 2, 3], 'No'),
    YN('91', 'Evening classes', [1, 2, 3], 'No'),
    YN('92', 'English bridging course', [1, 2, 3], 'No'),
    YN('93', 'Academic writing course', [1, 2, 3], 'No'),
    YN('94', 'Maths bridging course', [1, 2, 3], 'No'),
    YN('95', 'Year 12 results to be completed', [1, 2, 3], 'No'),
    YN('96', 'Honours stream candidate', [1, 2, 3], 'No'),
    YN('97', 'Deferred start', [1, 2, 3], 'No'),
    YN('98', 'Follow-up needed', [1, 2, 3], 'No'),
  ] },
  { id: 11, name: 'Alternative interview', types: [2], questions: [
    T('99', 'General impression', [2], 'Cooperative, answered to the point'),
    T('100', 'Motivation', [2], 'Is after a challenging course'),
    T('101', 'Performance at school', [2], 'Met the school’s requirements'),
    T('102', 'Social skills', [2], 'Fits into a group'),
    T('103', 'Day-to-day coping', [2], 'Manages on his own'),
    T('104', 'Difficulties / complexities', [2], 'School changes and a recovery period'),
    T('105', 'Summary and recommendations', [2], 'Suited to a demanding course'),
    T('106', 'Interviewer recommendation', [2], 'Proceed to the aptitude check'),
  ] },
];

export const aiSummary = Object.fromEntries(chapters.flatMap((c) =>
  c.questions.map((q, i) => [`${c.id}.${i}`, { a: q.a ?? '', n: q.n ?? '', flag: q.flag, filled: q.filled }])));

export const interviewDate = '10/12/2024';

const line = (speaker, text) => ({ speaker, text });
export const transcript = [
  line('Interviewer', 'Tell me a bit about yourself. Where did you grow up, and what have you been doing these past few years?'),
  line('Applicant', 'I grew up in Ballarat and went to primary and junior secondary school there. In Year 9 my family moved to Lyon for my mum’s work and I studied there for a year. Then we came back, I spent a year at a boarding school in Geelong, and I finished school in Brunswick.'),
  line('Interviewer', 'There was a period when you were not at school. Can you tell me what happened then?'),
  line('Applicant', 'Yes. Between junior secondary and the year overseas there were about ten months when I was not studying. It was during the move, and it took a while to sort out enrolment at the school in Lyon.'),
  line('Interviewer', 'And after the boarding school?'),
  line('Applicant', 'I was home for three months after shoulder surgery. I went back to school at the start of the following year.'),
  line('Interviewer', 'What are you looking for in your studies? Is there something that matters to you?'),
  line('Applicant', 'I want to study something I really enjoy. I would rather take a challenging course even if the workload is heavy.'),
  line('Interviewer', 'Is there anything I have not asked that you think I should know?'),
  line('Applicant', 'Only that I am taking this seriously and I am ready to put in the work.'),
];

export const lead = { id: 'c1', honorific: 'Dr', name: 'Marcus Lindgren' };
export const leads = [
  lead,
  { id: 'c2', honorific: 'Dr', name: 'Fiona Ridley' },
  { id: 'c3', honorific: 'Prof.', name: 'Angela Demetriou' },
];

export const seedComments = {
  '3.1': [
    { who: fullName(lead), role: 'lead', at: '10/12/2024 10:32',
      text: 'The answer is too general. Spell out what was actually said, not just the impression.' },
    { who: fullName(interviewer), role: 'interviewer', at: '10/12/2024 11:05',
      text: 'Updating now, I’ve added the quotes from the conversation.' },
  ],
  '3.3': [
    { who: fullName(lead), role: 'lead', at: '10/12/2024 10:34',
      text: 'Which units did he mention? Detail is missing.' },
  ],
  '5.11': [
    { who: fullName(lead), role: 'lead', at: '10/12/2024 10:41',
      text: 'The time overseas isn’t documented: what did he do in those ten months?' },
  ],
};

export const seedBefore = {
  '3.1': 'Wants computer science',
  '3.3': 'Knows a little',
  '5.11': 'About ten months overseas',
};

export const workStatuses = [
  { value: 'free', label: 'Available', tone: 'success' },
  { value: 'break', label: 'On a break', tone: 'warning' },
  { value: 'consult', label: 'Consulting', tone: 'info' },
  { value: 'talk', label: 'Meeting', tone: 'info' },
  { value: 'training', label: 'Training', tone: 'info' },
  { value: 'personal', label: 'One-on-one', tone: 'neutral' },
  { value: 'other', label: 'Other task', tone: 'neutral' },
];

export const notifications = [
  { id: 1, who: 'lead', title: 'Interview returned for fixes', body: 'Kiara Jovanovic · 2 comments in “Course fit”', at: '12 minutes ago', unread: true },
  { id: 2, who: 'lead', title: 'Task nearing its due date', body: 'Riley Dawson · 2 days left', at: '1 hour ago', unread: true },
  { id: 3, who: 'both', title: 'Applicant awaiting assignment', body: 'Sarah Hobbs · checked in at 09:40', at: '2 hours ago', unread: false },
  { id: 4, who: 'interviewer', title: 'An interview task was assigned to you', body: 'Tahlia Burns · Admission interview', at: '20 minutes ago', unread: true },
];

export const flagStatusMeta = {
  approved: { label: 'Approved', chip: 'success' },
  doing: { label: 'In progress', chip: 'info' },
  rejected: { label: 'Not approved', chip: 'error' },
};

export const fileFlags = [
  { name: 'Document mismatch', date: '03/12/2025', status: 'approved', flag: true },
  { name: 'Recent arrival', date: '03/12/2025', status: 'approved' },
  { name: 'Housing request', date: '03/12/2025', status: 'doing' },
  { name: 'Housing request', date: '03/12/2025', status: 'rejected' },
  { name: 'Document mismatch', date: '03/12/2025', status: 'approved' },
  { name: 'Accelerated track', date: '02/02/2024', status: 'approved', flag: true },
  { name: 'Recent arrival', date: '05/07/2025', status: 'doing' },
  { name: 'Document mismatch', date: '18/11/2026', status: 'rejected' },
  { name: 'English exemption', date: '14/09/2026', status: 'doing' },
  { name: 'Learning adjustments', date: '22/03/2025', status: 'approved' },
  { name: 'Medical certificate', date: '09/01/2026', status: 'doing' },
  { name: 'Equity scholarship', date: '27/06/2025', status: 'approved' },
  { name: 'Deferral request', date: '30/10/2026', status: 'rejected' },
  { name: 'International', date: '11/04/2026', status: 'approved', flag: true },
  { name: 'Learning adjustments', date: '03/08/2026', status: 'doing' },
];

const f = (label, value, flag = false, wide = false, half = false) => ({ label, value, flag, wide, half });

export const personalGroups = [
  { name: 'Personal data', fields: [
    f('Country of birth', 'Australia'), f('Applicant ID', '222496031'), f('Gender', 'Male'),
    f('Other name', 'None'), f('Previous surname', 'None'),
    f('Temporary ID', 'No'), f('Date of birth', '25/02/2008'),
    f('Age', '18.8', false, false, true), f('Age at course start', '17.8', false, false, true),
  ] },
  { name: 'Citizenship', fields: [
    f('Citizenship', 'Australian, Canadian, French, German', false, true),
    f('Arrival date', '02/03/2013'), f('Residency date', '-'), f('Residency status', 'Returning resident', true),
  ] },
  { name: 'Family', fields: [
    f('Marital status date', '16/08/2024'), f('Marital status', 'Married', true),
    f('Children', '1', true), f('Dependent children', '1'),
  ] },
];

export const scoreGroups = [
  [
    { label: 'Motivation', value: '72' }, { label: 'Fit', value: '-' }, { label: 'Points', value: '-' },
    { label: 'ATAR', value: '92' }, { label: 'Scaled maths', value: '56' }, { label: 'Scaled English', value: '42' },
    { label: 'Selection rank', value: '42' }, { label: 'School completed', value: '12/01/2023' },
  ],
  [
    { label: 'Years of schooling', value: '12' }, { label: 'Speaking', value: '56' }, { label: 'English', value: '92' },
    { label: 'Reading', value: '72' }, { label: 'Listening', value: '-' }, { label: 'Writing', value: '56' },
    { label: 'Focus', value: '42' }, { label: 'Test type', value: '56' },
  ],
  [
    { label: 'Leadership index', value: '-' }, { label: 'Socio-economic index', value: '-' }, { label: 'Postcode index', value: '-' },
    { label: 'Honours indicator', value: '-' }, { label: 'Skills', value: '-' }, { label: 'Planning index', value: '-' },
    { label: 'Study score avg', value: '-' }, { label: 'Aptitude score', value: '-' }, { label: 'Preference rank', value: '-' },
  ],
];


export const taskStatusMeta = {
  'done': { label: 'Done', chip: 'success' },
  'doing': { label: 'In progress', chip: 'info' },
  'todo': { label: 'Not done', chip: 'neutral' },
};

export const applicantTasks = [
  { id: 1, name: 'Admission interview', topic: 'Assessment', status: 'todo', due: '03/12/2025', left: 3 },
  { id: 2, name: 'Data verification', topic: 'Assessment', status: 'done', due: '28/11/2025', left: -2 },
  { id: 3, name: 'Aptitude test', topic: 'Assessment', status: 'doing', due: '05/12/2025', left: 5 },
  { id: 4, name: 'Access questionnaire', topic: 'Access', status: 'done', due: '20/11/2025', left: -10 },
  { id: 5, name: 'Exam adjustments request', topic: 'Access', status: 'done', due: '20/11/2025', left: -10 },
  { id: 6, name: 'Provide ID document', topic: 'Documents', status: 'todo', due: '01/12/2025', left: 1 },
  { id: 7, name: 'Provide school transcript', topic: 'Documents', status: 'doing', due: '08/12/2025', left: 8 },
  { id: 8, name: 'Open day', topic: 'Briefing', status: 'todo', due: '15/12/2025', left: 15 },
  { id: 9, name: 'Course preferences form', topic: 'Briefing', status: 'done', due: '10/11/2025', left: -20 },
  { id: 10, name: 'Admissions committee summary', topic: 'Briefing', status: 'todo', due: '20/12/2025', left: 20 },
];

export const briefEvents = [
  { name: 'Application', date: '12/10/2022', status: 'done', icon: 'event-invite' },
  { name: 'Aptitude test', date: '12/10/2022', status: 'missed', icon: 'event-invite' },
  { name: 'Open day', date: '12/10/2022', status: 'future', icon: 'event-form' },
  { name: 'Preferences form', date: '12/10/2022', status: 'future', icon: 'event-form' },
  { name: 'Course start', date: '12/10/2022', status: 'future', icon: 'event-start' },
];
export const eventStatusMeta = {
  done: { label: 'Done', chip: 'success' },
  missed: { label: 'Did not attend', chip: 'error' },
  future: { label: 'Upcoming', chip: 'info' },
};

export const briefFlags = ['Returning resident', '1 child', 'Married'];


export const linkedTasks = [
  { name: 'Admission interview', status: 'doing', due: '03/12/2025', left: 3 },
  { name: 'Task 2', status: 'doing', due: '03/12/2025', left: 3 },
  { name: 'Task 3', status: 'todo', due: '03/12/2025', left: 3 },
  { name: 'Task 4', status: 'done', due: 'Target 2025', left: 0 },
];

const LOREM = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed elementum nisi non nibh. Duis iaculis volutpat diam. Vestibulum at dolor, cras eget lectus dui.';
export const opinions = [
  { title: 'Interviewer opinion', text: LOREM },
  { title: 'Team lead opinion', text: LOREM },
  { title: 'Committee opinion', text: 'No admissions committee opinion recorded.' },
  { title: 'Course adviser opinion', text: LOREM },
];

export const access = [
  { label: 'Request no.', value: '56' }, { label: 'Extra time', value: '25%' },
  { label: 'Special adjustment', value: '17 separate room recommended' },
  { label: 'Adjustment codes', value: 'AC-12, AC-31, EX-04' },
];

export const appeals = [
  { date: '20/07/2026', kind: 'Credit request', what: '-', count: '0', status: 'Open', proof: '-' },
  { date: '20/07/2026', kind: 'Credit request', what: '-', count: '0', status: 'Reviewed', proof: '-' },
  { date: '20/07/2026', kind: 'Document mismatch', what: 'Appeal against entry score', count: '200', status: 'Reviewed', proof: 'Partly upheld - pathway unchanged' },
];

export const notices = [
  { from: '01/09/2020', kind: 'Urgent', text: 'Sample text', dept: 'Office name', note1: 'Sample text', note2: 'Sample text' },
];

export const relatives = [
  { kind: 'Father', first: 'Graham', last: 'Hartwell', marital: 'Divorced', born: '12/03/1974', died: '-', country: 'Australia', phone: '0491 570 156', note: 'Don’t call before 17:00' },
  { kind: 'Mother', first: 'Karen', last: 'Hartwell', marital: 'Divorced', born: '25/11/1980', died: '-', country: 'Australia', phone: '0491 570 156' },
  { kind: 'Brother', first: 'Peter', last: 'Hartwell', marital: 'Single', born: '03/05/2003', died: '-', country: 'Australia', phone: '0491 570 156' },
  { kind: 'Sister', first: 'Tessa', last: 'Hartwell', marital: 'Single', born: '17/08/2006', died: '-', country: 'Australia', phone: '0491 570 156', note: 'Not in direct contact' },
  { kind: 'Brother', first: 'Ben', last: 'Hartwell', marital: 'Single', born: '29/02/2004', died: '-', country: 'Australia', phone: '0491 570 156' },
];

export const pathway = [
  { label: 'Type', value: 'Science foundation' }, { label: 'Stream', value: 'Physical sciences' },
  { label: 'Track', value: 'Biology' }, { label: 'End date', value: '30/06/2029' },
  { label: 'Start date', value: '12/09/2027' },
];

export const languages = [
  { lang: 'English', speak: 'Native', read: 'High', write: 'High', level: 'High' },
  { lang: 'French', speak: 'Good', read: 'Good', write: 'Fair', level: 'Good' },
];

export const addresses = [
  { kind: 'Home address', city: 'Brunswick', street: 'Wattle Street', no: '24' },
  { kind: 'Parents’ address', city: 'Ballarat', street: 'Banksia Avenue', no: '6' },
];

export const contactDetails = [
  { label: 'Mobile', value: '0491 570 156', note: 'Call only after 17:00' },
  { label: 'Home phone', value: '(03) 5550 0162', note: 'Don’t call before 09:00' },
  { label: 'Other phone', value: '0491 570 156', note: 'Call only after 17:00' },
  { label: 'Email', value: 'applicant@example.com' },
  { label: 'Access code', value: '12345678' },
];

export const navItems = [
  { key: 'main', icon: 'home', label: 'Home' },
  { key: 'profile', icon: 'candidate-search', label: 'Applicant profile' },
  { key: 'interview', icon: 'interviews', label: 'Admissions interviews' },
  { key: 'routing', icon: 'routing', label: 'Campus days' },
  { key: 'permissions', icon: 'inquiry', label: 'Permissions' },
  { key: 'tasks', icon: 'task-check', label: 'Task management' },
];


export const interviewerStatuses = {
  purpose:    { label: 'Briefing', group: 'task' },
  consult:    { label: 'Consulting', group: 'task' },
  entering:   { label: 'Entering interview', group: 'task' },
  recording:  { label: 'Interview started', group: 'interview' },
  recorded:   { label: 'Interview ended', group: 'task' },
  summary:    { label: 'Interview summary', group: 'task' },
  fixing:     { label: 'Fixing', group: 'task' },
  talk:       { label: 'Meeting', group: 'away' },
  break:      { label: 'Break', group: 'away' },
  frontDesk:  { label: 'Front desk', group: 'away' },
  training:   { label: 'Training', group: 'away' },
  personal:   { label: 'One-on-one', group: 'away' },
  mentoring:  { label: 'Accrediting', group: 'away' },
  deptTask:   { label: 'Department task', group: 'away' },
  otherTask:  { label: 'Other task', group: 'away' },
  free:       { label: 'Available', group: 'free' },
};
export const statusGroups = {
  free:      { label: 'Available', chip: 'success', icon: 'checkCircle' },
  task:      { label: 'On task', chip: 'info', icon: 'task' },
  interview: { label: 'In interview', chip: 'warning', icon: 'mic' },
  away:      { label: 'Unavailable', chip: 'neutral', icon: 'away' },
};

export const INTL_TEAM_CERTS = ['International interview'];
export const certsFor = (who) => (who.intlTeam
  ? certList : certList.filter((c) => !INTL_TEAM_CERTS.includes(c)));

export const certList = [
  'Alternative interview', 'Mandarin speaker', 'Arabic speaker', 'French speaker', 'International interview',
  'Repeat interview', 'Access needs interview', 'Remote interviews', 'Portfolio review', 'Mentoring', 'Complex interview',
];

const FIRST_F = [
  'Amelia', 'Charlotte', 'Isla', 'Matilda', 'Ruby', 'Zara', 'Priya', 'Mei', 'Sienna', 'Harper',
  'Aisha', 'Freya', 'Ivy', 'Willow', 'Evie', 'Layla', 'Poppy', 'Anika', 'Georgia', 'Imogen',
  'Hana', 'Maeve', 'Thandi', 'Eloise', 'Skye',
];
const FIRST_M = [
  'Jack', 'Lachlan', 'Cooper', 'Archie', 'Hamish', 'Kai', 'Arjun', 'Finn', 'Riley', 'Angus',
  'Mateo', 'Darcy', 'Jasper', 'Omar', 'Hugo', 'Flynn', 'Banjo', 'Tane', 'Felix', 'Minh',
  'Beau', 'Rohan', 'Callum', 'Ezra', 'Harvey',
];
const LAST = [
  'Abbott', 'Brennan', 'Castellano', 'Dimitriou', 'Everett', 'Fairweather', 'Gallagher', 'Haddad', 'Ivanov', 'Jorgensen',
  'Kowalski', 'Lindqvist', 'Mahoney', 'Nakamura', 'Okafor', 'Pellegrini', 'Quigley', 'Rasmussen', 'Sandhu',
  'Tavita', 'Underwood', 'Vasquez', 'Whitfield', 'Xuereb', 'Yeoman', 'Zielinski', 'Ashcroft', 'Blackwood',
  'Carmody', 'Delacroix', 'Ellery',
];
const fakeId = (n) => String(510000000 + (n * 2918437) % 469999981);
function personFor(n) {
  const male = n % 2 === 1;
  const first = male ? FIRST_M[n % FIRST_M.length] : FIRST_F[n % FIRST_F.length];
  return { name: `${first} ${LAST[(n * 7) % LAST.length]}`, gender: male ? 'm' : 'f', minor: !male, id: fakeId(n) };
}

const QUOTA_BOOST = 10;
const shiftCore = [
  {
    id: 'a1', staffNo: '6201225', honorific: 'Ms', name: 'Hannah Whitlock', gender: 'f',
    status: 'recording', since: 34, current: { name: 'Megan Cho', id: '222496031', gender: 'f', minor: true },
    waiting: 2, done: 5, assigned: 8, openTasks: 3, capacity: 10,
    certs: ['Alternative interview', 'Arabic speaker', 'Repeat interview'],
    avgPerDay: 7.4, contractEnd: '14/08/2026', role: 'Interviewer', endRole: '01/07/2026',
  },
  {
    id: 'a2', staffNo: '6275611', honorific: 'Ms', name: 'Priya Nair', gender: 'f',
    status: 'summary', since: 11, current: { name: 'Thomas Greer', id: '335209864', gender: 'm' }, progress: 8,
    waiting: 0, done: 5, assigned: 6, openTasks: 1, capacity: 9,
    certs: ['Remote interviews'],
    avgPerDay: 6.8, contractEnd: '02/03/2026', role: 'Interviewer', endRole: '15/01/2026',
  },
  {
    id: 'a3', staffNo: '6366572', honorific: 'Mr', name: 'Liam Brennan', gender: 'm',
    status: 'entering', since: 3, current: { name: 'Angus Doyle', id: '223185640', gender: 'm' },
    waiting: 1, done: 4, assigned: 6, openTasks: 2, capacity: 8,
    certs: [],
    avgPerDay: 5.9, contractEnd: '28/11/2026', role: 'Interviewer', endRole: '03/09/2026',
  },
  {
    id: 'a4', staffNo: '6121957', honorific: 'Ms', name: 'Chloe Tran', gender: 'f',
    status: 'break', since: 18, current: null,
    waiting: 2, done: 3, assigned: 5, openTasks: 0, capacity: 9,
    certs: ['Arabic speaker', 'Alternative interview', 'Mentoring'],
    avgPerDay: 7.1, contractEnd: '19/05/2026', role: 'Interviewer', endRole: '20/04/2026',
  },
  {
    id: 'a5', staffNo: '6489480', honorific: 'Ms', name: 'Sophie Marchetti', gender: 'f',
    status: 'free', since: 6, current: null,
    waiting: 0, done: 2, assigned: 2, openTasks: 0, capacity: 5,
    certs: [],
    avgPerDay: 4.2, contractEnd: '11/02/2027', role: 'Interviewer', endRole: '30/12/2026',
  },
  {
    id: 'a6', staffNo: '6243828', honorific: 'Ms', name: 'Amelia Hartley-Ross', gender: 'f',
    status: 'recording', since: 63, current: { name: 'Darcy Horvat', id: '319645280', gender: 'm' },
    waiting: 1, done: 4, assigned: 7, openTasks: 2, capacity: 9,
    certs: ['Repeat interview'],
    avgPerDay: 6.5, contractEnd: '07/10/2026', role: 'Interviewer', endRole: '12/08/2026',
  },
  {
    id: 'a7', staffNo: '6330244', honorific: 'Ms', name: 'Grace Nguyen', gender: 'f',
    status: 'fixing', since: 27, current: { name: 'Lina Mahmoud', id: '236410958', gender: 'f', minor: true },
    waiting: 0, done: 3, assigned: 5, openTasks: 4, capacity: 8,
    certs: ['Remote interviews'],
    avgPerDay: 5.4, contractEnd: '23/06/2027', role: 'Interviewer', endRole: '04/05/2027',
  },
  {
    id: 'a8', staffNo: '6115118', honorific: 'Ms', name: 'Isla Papadakis', gender: 'f',
    status: 'break', since: 9, current: null,
    waiting: 3, done: 2, assigned: 6, openTasks: 1, capacity: 10,
    certs: ['Repeat interview'],
    avgPerDay: 7.8, contractEnd: '18/09/2026', role: 'Interviewer', endRole: '02/08/2026',
  },
  {
    id: 'a9', staffNo: '6377851', honorific: 'Ms', name: 'Mia Kowalski', gender: 'f',
    status: 'purpose', since: 4, current: { name: 'Zara Ellis', id: '325094176', gender: 'f', minor: true },
    waiting: 2, done: 1, assigned: 4, openTasks: 0, capacity: 7,
    certs: [],
    avgPerDay: 4.9, contractEnd: '30/01/2027', role: 'Interviewer', endRole: '14/12/2026',
  },
  {
    id: 'a10', staffNo: '6166683', honorific: 'Ms', name: 'Zoe Anderson', gender: 'f',
    status: 'summary', since: 16, current: { name: 'Lachlan Ferris', id: '047218365', gender: 'm' }, progress: 5,
    waiting: 1, done: 5, assigned: 8, openTasks: 2, capacity: 10,
    certs: ['Alternative interview', 'French speaker'],
    avgPerDay: 7.2, contractEnd: '05/04/2026', role: 'Interviewer', endRole: '20/02/2026',
  },
  {
    id: 'a11', staffNo: '6300516', honorific: 'Ms', name: 'Ruby Castellano', gender: 'f',
    status: 'consult', since: 7, current: { name: 'Blake Tierney', id: '418652037', gender: 'm' },
    waiting: 0, done: 2, assigned: 3, openTasks: 1, capacity: 6,
    certs: ['Mentoring'],
    avgPerDay: 4.5, contractEnd: '12/12/2026', role: 'Interviewer', endRole: '28/10/2026',
  },
  {
    id: 'a12', staffNo: '6226359', honorific: 'Ms', name: 'Ella Fitzroy', gender: 'f',
    status: 'training', since: 41, current: null,
    waiting: 0, done: 0, assigned: 2, openTasks: 0, capacity: 8,
    certs: ['Accrediting', 'Mentoring'],
    avgPerDay: 6.1, contractEnd: '26/07/2026', role: 'Interviewer', endRole: '09/06/2026',
  },
  {
    id: 'a13', staffNo: '6382475', honorific: 'Mr', name: 'Noah Deng', gender: 'm',
    status: 'free', since: 2, current: null,
    waiting: 0, done: 3, assigned: 3, openTasks: 0, capacity: 7,
    certs: [],
    avgPerDay: 5.2, contractEnd: '08/03/2027', role: 'Interviewer', endRole: '21/01/2027',
  },
  {
    id: 'a14', staffNo: '6148792', honorific: 'Ms', name: 'Olivia Sharma', gender: 'f',
    status: 'frontDesk', since: 95, current: null,
    waiting: 1, done: 1, assigned: 4, openTasks: 1, capacity: 9,
    certs: ['Repeat interview', 'Remote interviews'],
    avgPerDay: 6.9, contractEnd: '15/11/2026', role: 'Interviewer', endRole: '01/10/2026',
  },
];

const WITH_APPLICANT = new Set(['purpose', 'consult', 'entering', 'recording', 'recorded', 'summary', 'fixing']);
const SHIFT_MORE = [
  ['6213580', 'Ms', 'Charlotte Reid', 'f', 'recording', 22, 5, 1, 2, 10, ['Mandarin speaker']],
  ['6346718', 'Ms', 'Evie Thompson', 'f', 'summary', 9, 4, 0, 1, 8, []],
  ['6130053', 'Ms', 'Matilda Singh', 'f', 'recording', 48, 5, 2, 3, 10, ['Complex interview', 'Portfolio review']],
  ['6392136', 'Ms', 'Harper Wilson', 'f', 'purpose', 5, 3, 1, 0, 7, []],
  ['6174492', 'Ms', 'Willow Chen', 'f', 'entering', 2, 4, 1, 1, 9, ['Mandarin speaker', 'Mentoring']],
  ['6265667', 'Mr', 'Jack Moretti', 'm', 'recorded', 13, 3, 0, 2, 8, ['International interview']],
  ['6104321', 'Ms', 'Poppy Lang', 'f', 'fixing', 31, 4, 1, 3, 9, ['Access needs interview']],
  ['6320445', 'Ms', 'Sienna Ward', 'f', 'consult', 6, 2, 1, 1, 7, []],
  ['6239934', 'Ms', 'Ivy Okafor', 'f', 'recorded', 3, 5, 0, 0, 10, ['Alternative interview', 'French speaker']],
  ['6356222', 'Ms', 'Freya Lindqvist', 'f', 'break', 14, 4, 2, 1, 8, []],
  ['6191878', 'Ms', 'Audrey Bell', 'f', 'mentoring', 52, 3, 1, 2, 9, ['Accrediting', 'Mentoring']],
  ['6284593', 'Mr', 'Ethan Vasquez', 'm', 'frontDesk', 77, 2, 0, 0, 7, []],
  ['6217350', 'Ms', 'Layla Haddad', 'f', 'deptTask', 25, 4, 1, 1, 9, ['Remote interviews']],
  ['6369081', 'Ms', 'Stella Novak', 'f', 'training', 1, 5, 0, 0, 9, ['Mandarin speaker']],
  ['6145709', 'Ms', 'Lucy Abbott', 'f', 'personal', 19, 4, 2, 2, 10, ['Repeat interview', 'Complex interview']],
  ['6329970', 'Mr', 'Oscar Petrov', 'm', 'talk', 8, 3, 1, 1, 8, ['International interview']],
];
const shiftDate = (staffNo, k, months) => {
  const d = ((Number(staffNo) + k * 37) % 27) + 1;
  const m = ((Number(staffNo) + k * 11) % 12) + 1;
  const y = 2026 + ((Number(staffNo) + k) % 2);
  const mm = ((m - 1 + months) % 12) + 1;
  const yy = y + (m - 1 + months >= 12 ? 1 : 0);
  return [`${String(d).padStart(2, '0')}/${String(mm).padStart(2, '0')}/${yy}`,
    `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`];
};
export const interviewers = reactive([
  ...shiftCore,
  ...SHIFT_MORE.map(([staffNo, honorific, name, gender, status, since, done, waiting, openTasks, capacity, certs], k) => {
    const current = WITH_APPLICANT.has(status) ? personFor(600 + k) : null;
    const [contractEnd, endRole] = shiftDate(staffNo, k, 2);
    return {
      id: `x${k}`, staffNo, honorific, name, gender, status, since,
      current: current && { name: current.name, id: current.id, gender: current.gender, minor: current.minor },
      waiting, done, assigned: done + waiting + (current ? 1 : 0), openTasks, capacity, certs,
      avgPerDay: Math.round((done + 2.1 + (k % 5) * 0.4) * 10) / 10,
      contractEnd, role: gender === 'm' ? 'Interviewer' : 'Interviewer', endRole,
    };
  }),
].map((i) => ({ ...i, capacity: i.capacity + QUOTA_BOOST })));

const REVIEW_SEED = [
  ['a1', '09:04'], ['x0', '09:11'], ['a4', '09:17'], ['x2', '09:23'], ['a2', '09:29'],
  ['x6', '09:34'], ['a10', '09:38'], ['x1', '09:45'], ['a6', '09:51'],
];
const REVIEW_EXTRA = 54;
const REVIEW_MORE = [
  ...REVIEW_SEED,
  ...Array.from({ length: REVIEW_EXTRA }, (_, k) => {
    const min = 9 * 60 + 54 + k * 3;
    return [interviewers[(k + 3) % interviewers.length].id,
      `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`];
  }),
];
export const employees = [
  ...employeeSeed,
  ...REVIEW_MORE.map(([by, at], k) => {
    const who = interviewers.find((i) => i.id === by);
    const p = personFor(700 + k);
    return {
      id: p.id, name: p.name, gender: p.gender, status: 'sent',
      track: ['Standard entry', 'Standard entry', 'Honours stream', 'Foundation program'][k % 4],
      by: fullName(who), at,
    };
  }),
];

// The international admissions team. Its members run the international
// interviews; everyone else holds the clearance for applicants under 18.
const INTL_TEAM = ['a3', 'a13', 'x5', 'x11', 'x15'];
interviewers.forEach((i) => { i.intlTeam = INTL_TEAM.includes(i.id); i.minorsOk = !i.intlTeam; });

const TEAM_CYCLE = ['c1', 'c1', 'c2', 'c1', 'c3', 'c2', 'c1', 'c3', 'c2', 'c1'];
interviewers.forEach((i, k) => { i.team = TEAM_CYCLE[k % TEAM_CYCLE.length]; });
interviewers.forEach((i, k) => {
  i.birthMonth = (k % 12) + 1;
  i.birthDay = (Number(i.staffNo) % 28) + 1;
});
{ const sample = interviewers.find((i) => i.name === 'Freya Lindqvist'); if (sample) sample.birthDay = 18; }

export function pairFits(applicant, who) {
  if (applicant.minor) return who.minorsOk;
  if (applicant.need === 'intl') return who.intlTeam;
  return true;
}
export function pairWarning(applicant, who) {
  if (applicant.minor && !who.minorsOk) return 'Applicants under 18 are interviewed only by interviewers with a Working with Children Check.';
  if (applicant.need === 'intl' && !who.intlTeam) return 'International interviews are run only by interviewers from the International Admissions team.';
  return '';
}

export const needMeta = {
  regular: { label: 'Standard interview', short: 'Standard', tone: 'neutral', cert: null },
  repeat:  { label: 'Repeat interview', short: 'Repeat', tone: 'orange', cert: 'Repeat interview' },
  intl:  { label: 'International interview', short: 'International', tone: 'brown',
             cert: 'International interview' },
  alt:     { label: 'Alternative interview in another language', short: 'Alternative, other language', tone: 'indigo',
             cert: 'Alternative interview' },
};

export const invitedToday = 430;

export const waitTargetMin = 45;

const arrivalSeed = [
  { id: '418652037', name: 'Blake Tierney', gender: 'm', at: '07:52', waited: 68, stage: 'assign',
    need: 'alt', lang: 'Arabic speaker', tags: ['Arabic speaker', 'English level 1'], sla: 1 },
  { id: '236410958', name: 'Lina Mahmoud', gender: 'f', minor: true, at: '08:05', waited: 55, stage: 'assign',
    need: 'regular', tags: [], sla: null },
  { id: '325094176', name: 'Zara Ellis', gender: 'f', minor: true, at: '08:14', waited: 46, stage: 'assign',
    need: 'regular', tags: ['Equity scholarship'], sla: 2 },
  { id: '047218365', name: 'Lachlan Ferris', gender: 'm', at: '08:31', waited: 29, stage: 'assign',
    need: 'repeat', tags: ['Previous interview not approved', 'French speaker'], sla: null },
  { id: '417903264', name: 'Eric Kendall', gender: 'm', at: '08:40', waited: 20, stage: 'intake', need: 'regular', tags: [], desk: 'Registration' },
  { id: '055627913', name: 'Mei Zhang', gender: 'f', minor: true, at: '08:47', waited: 13, stage: 'intake', need: 'regular', tags: ['Arabic speaker'], desk: 'Fees desk' },
  { id: '329871450', name: 'Jarrah Simmons', gender: 'm', at: '08:55', waited: 5, stage: 'intake', need: 'regular', tags: [], desk: 'Course advice' },
  { id: '223185640', name: 'Angus Doyle', gender: 'm', at: '24/11', daysAgo: 2, waited: null, stage: 'carried',
    need: 'regular', tags: [], owner: 'Ms Hannah Whitlock', taskStage: 'Summary', sla: -2 },
  { id: '222496031', name: 'Megan Cho', gender: 'f', minor: true, at: '25/11', daysAgo: 1, waited: null, stage: 'carried',
    need: 'regular', tags: [], owner: 'Ms Priya Nair', taskStage: 'Approval', sla: -1 },
  { id: '225730489', name: 'Nathan Ashby', gender: 'm', at: '25/11', daysAgo: 1, waited: null, stage: 'carried',
    need: 'regular', tags: [], owner: 'Mr Liam Brennan', taskStage: 'Fixing', sla: -1 },
  { id: '226813057', name: 'Hayley Sato', gender: 'f', minor: true, at: '23/11', daysAgo: 3, waited: null, stage: 'carried',
    need: 'alt', tags: ['Arabic speaker'], owner: 'Ms Hannah Whitlock', taskStage: 'Approval', sla: -3 },
  { id: '224657302', name: 'Reece Goldman', gender: 'm', at: '21/11', daysAgo: 5, waited: null, stage: 'carried',
    need: 'regular', tags: [], owner: 'Ms Priya Nair', taskStage: 'Fixing', sla: -5 },
  { id: '223971586', name: 'Eden Sadler', gender: 'f', minor: true, at: '17/11', daysAgo: 9, waited: null, stage: 'carried',
    need: 'repeat', tags: ['Previous interview not approved'], owner: 'Mr Liam Brennan', taskStage: 'Approval', sla: -9 },
  { id: '222840697', name: 'Aaron Lindsay', gender: 'm', at: '12/11', daysAgo: 14, waited: null, stage: 'carried',
    need: 'regular', tags: ['Learning adjustments'], owner: 'Ms Hannah Whitlock', taskStage: 'Fixing', sla: -14 },
];

const NOW_MIN = 9 * 60;
const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const NEED_CYCLE = ['regular', 'regular', 'repeat', 'regular', 'alt', 'regular', 'regular', 'intl', 'regular', 'regular'];
const TAG_CYCLE = [[], [], ['Learning adjustments'], [], ['Arabic speaker'], [], ['Equity scholarship'], [], ['English level 1'], []];
const DESKS = ['Registration', 'Fees desk', 'Photo and ID card', 'English test', 'Course advice', 'Campus tour', 'Selection rank', 'Document check'];
const waiterRows = (stage, waits, from) => waits.map((waited, k) => {
  const who = personFor(from + k);
  const wanted = NEED_CYCLE[k % NEED_CYCLE.length];
  const need = wanted === 'intl' && who.minor ? 'regular' : wanted;
  return {
    ...who, at: hhmm(NOW_MIN - waited), waited, stage, need,
    desk: stage === 'intake' ? DESKS[(from + k) % DESKS.length] : null,
    tags: TAG_CYCLE[k % TAG_CYCLE.length],
    sla: null,
  };
});
export const arrivals = reactive([
  ...arrivalSeed,
  ...waiterRows('assign', [62, 59, 56, 53, 50, 47, 44, 41, 38, 35, 32, 26, 23, 20, 17, 14], 300),
  ...waiterRows('assign', Array.from({ length: 160 }, (_, k) => 61 - Math.floor((k * 60) / 160)), 2000),
  ...waiterRows('intake', [25, 24, 22, 19, 18, 16, 15, 12, 11, 9, 8, 4, 2], 330),
]);

const INVITE_TRACKS = ['Standard entry', 'Standard entry', 'Honours stream', 'Foundation program'];
const workdayIn = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  if (d.getDay() === 6) d.setDate(d.getDate() + 2);
  if (d.getDay() === 0) d.setDate(d.getDate() + 1);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};
const invitePerson = (n, k) => {
  const who = personFor(n);
  const wanted = NEED_CYCLE[k % NEED_CYCLE.length];
  const need = wanted === 'intl' && who.minor ? 'regular' : wanted;
  return {
    ...who, track: INVITE_TRACKS[k % INVITE_TRACKS.length], need,
    tags: TAG_CYCLE[k % TAG_CYCLE.length],
  };
};
export const noShows = Array.from({ length: 8 }, (_, k) => ({
  ...invitePerson(900 + k, k),
  inviteAt: hhmm(7 * 60 + 30 + (k % 6) * 15),
}));
export const upcoming = Array.from({ length: 24 }, (_, k) => ({
  ...invitePerson(960 + k, k + 3),
  inviteOn: workdayIn(1 + (k * 3) % 19),
}));

export const arrivalStages = {
  assign:  { label: 'Awaiting assignment', chip: 'warning' },
  intake:  { label: 'Awaiting check-in', chip: 'neutral' },
  carried: { label: 'Open task', chip: 'info' },
};

export const assignedStates = {
  interview: { label: 'In interview', chip: 'warning' },
  waiting:   { label: 'Waiting with them', chip: 'info' },
  done:      { label: 'Completed', chip: 'success' },
};
const needFor = (who, minor, k) => {
  const wanted = NEED_CYCLE[k % NEED_CYCLE.length];
  const cert = needMeta[wanted]?.cert;
  if (cert && !who.certs.includes(cert)) return 'regular';
  if (wanted === 'intl' && minor) return 'regular';
  return wanted;
};
const tagsFor = (need, k) => TAG_CYCLE[k % TAG_CYCLE.length];
export const assignedApplicants = reactive((() => {
  const out = [];
  let n = 0;
  const nextFor = (who) => {
    n += 1;
    if (!who.minorsOk && n % 2 === 0) n += 1;
    const p = personFor(n);
    const need = needFor(who, p.minor, n);
    return { ...p, need, tags: tagsFor(need, n) };
  };
  interviewers.forEach((v) => {
    if (v.current) {
      const need = needFor(v, v.current.minor, n + 3);
      out.push({
        ...v.current, need, tags: tagsFor(need, n + 3),
        owner: v.id, state: 'interview', at: hhmm(NOW_MIN - 50 - (n % 7) * 6),
      });
    }
    for (let i = 0; i < v.waiting; i += 1) {
      out.push({ ...nextFor(v), owner: v.id, state: 'waiting', at: hhmm(NOW_MIN - 30 - (n % 9) * 5) });
    }
    for (let i = 0; i < v.done; i += 1) {
      out.push({ ...nextFor(v), owner: v.id, state: 'done', at: hhmm(NOW_MIN - 95 - (n % 11) * 8) });
    }
  });
  return out;
})());

export const slaReasons = ['Sick leave', 'Workload'];
export const unassignedReasons = ['No accredited interviewer', 'Team workload', 'Applicant unavailable'];




export const shiftTypes = {
  interview: { label: 'Interview', short: 'Interview', chip: 'info', counts: true },
  verify:    { label: 'Data verification', short: 'Verify', chip: 'info', counts: true },
  exams:     { label: 'Exam supervision', short: 'Exams', chip: 'neutral', counts: true },
  training:  { label: 'Training', short: 'Training', chip: 'neutral', counts: false },
  leave:     { label: 'Leave', short: 'Leave', chip: 'warning', counts: false, fullDay: true },
  conference: { label: 'Conference', short: 'Conference', chip: 'neutral', counts: false, fullDay: true },
  loaned:    { label: 'Cover at another campus', short: 'Cover', chip: 'error', counts: false, fullDay: true },
};

export const planDays = [
  { key: 'd0', name: 'Sunday', date: '23/11', demand: 24 },
  { key: 'd1', name: 'Monday', date: '24/11', demand: 31 },
  { key: 'd2', name: 'Tuesday', date: '25/11', demand: 28 },
  { key: 'd3', name: 'Wednesday', date: '26/11', demand: 30, today: true },
  { key: 'd4', name: 'Thursday', date: '27/11', demand: 22 },
];

export const weekPlan = {
  a1: ['interview', ['interview', 'verify'], 'verify', 'interview', 'leave'],
  a2: ['verify', 'interview', 'interview', 'leave', 'leave'],
  a3: ['interview', 'exams', ['interview', 'exams'], 'interview', 'interview'],
  a4: ['leave', 'leave', 'leave', ['interview', 'verify', 'training'], 'verify'],
  a5: ['training', 'interview', 'loaned', 'loaned', 'interview'],
};
const SHIFT_PATTERNS = [
  ['interview', 'interview', 'verify', 'interview', 'leave'],
  ['interview', 'verify', 'interview', 'exams', 'interview'],
  ['verify', 'interview', 'leave', 'interview', 'interview'],
  ['interview', 'interview', 'verify', 'interview', 'training'],
];
interviewers.forEach((i, k) => {
  if (weekPlan[i.id]) return;
  const base = SHIFT_PATTERNS[(Number(i.staffNo) + k) % SHIFT_PATTERNS.length];
  const rot = (Number(i.staffNo) + k * 3) % 5;
  weekPlan[i.id] = base.slice(rot).concat(base.slice(0, rot));
});

export const casualStaff = [
  { id: 'rv1', honorific: 'Dr', name: 'Helen Yates', gender: 'f', minorsOk: true, intlTeam: false, certs: ['Alternative interview', 'Mandarin speaker'],
    days: [null, null, 'interview', 'interview', 'interview'] },
];

export const planAlerts = [
  { kind: 'contract', text: 'Ms Priya Nair’s contract ends on 02/03/2026 - 3 months from today.' },
  { kind: 'short', text: 'On Thursday 26/11, 3 interviewers are rostered against a demand of 30 invitations.' },
  { kind: 'loan', text: 'Ms Sophie Marchetti is covering at Bayview campus on Thursday and Friday.' },
  { kind: 'plan', due: '3 days left', text: 'Next week’s shift roster is not complete yet.' },
];

export const campuses = ['Bayview campus', 'Lakeside campus', 'Riverbend campus', 'Northfield campus', 'City campus'];

export const planRanges = [
  { key: 'week', label: 'Week', weeks: 1 },
  { key: '3w', label: '3 weeks', weeks: 3 },
  { key: 'month', label: 'Month', weeks: 4 },
  { key: '2m', label: '2 months', weeks: 8 },
];

export const inquiryTypes = [
  'Communication difficulty', 'Overseas study', 'Document mismatch', 'Personal circumstances', 'Access adjustments', 'Interview stopped', 'Non-cooperation',
];
export const inquiryDecisions = [
  { value: 'approved', label: 'Approved', tone: 'success', note: 'The interview continues as usual' },
  { value: 'exempt', label: 'Waived', tone: 'neutral', note: 'The process stops' },
  { value: 'defer', label: 'Deferred', tone: 'error', note: 'The process stops until the date set' },
];
export const seedInquiries = [
  {
    id: 1, deferDate: null, personId: '334206781', name: 'Omar Wade',
    types: ['Document mismatch', 'Interview stopped'],
    note: 'He mentioned a year of study overseas that isn’t in the documents he submitted, and couldn’t say at which school. I stopped the interview.',
    by: 'Mr Liam Brennan', created: Date.now() - 7 * 60000, status: 'open',
    decision: null, decisionNote: '', decidedBy: null, decidedAt: null,
  },
  {
    id: 2, personId: '345380216', name: 'Renee Tsang', types: ['Interview stopped'],
    note: 'She presented a temporary adjustments letter that isn’t on file, and asks to defer the interview until it is checked with the Access Centre.',
    by: 'Ms Priya Nair', created: Date.now() - 164 * 60000, status: 'decided',
    decision: 'defer', decisionNote: 'Re-invite after the Access Centre decides.',
    deferDate: '2026-12-17', decidedBy: 'Dr Marcus Lindgren', decidedAt: '09:05',
  },
];

export const loginResultMeta = {
  system: { label: 'System', plural: 'System', chip: 'info' },
  success: { label: 'Success', plural: 'Successes', chip: 'success' },
  fail: { label: 'Failure', plural: 'Failures', chip: 'error' },
};
export const loginHistorySeed = [
  { text: 'Password changed', source: 'sso', date: '02/06/2026', time: '17:42', kind: 'system' },
  { text: 'Successful sign-in', source: 'sso', date: '02/06/2026', time: '17:40', kind: 'success' },
  { text: 'The user changed their mobile number', source: 'sso', date: '28/05/2026', time: '09:12', kind: 'system' },
  { text: 'The user changed their email address', source: 'sso', date: '28/05/2026', time: '09:10', kind: 'system' },
  { text: 'Moved to single sign-on', source: 'idp', date: '14/04/2026', time: '11:05', kind: 'system' },
  { text: 'Account unlocked', by: 'Administrator', source: 'sso', date: '03/03/2026', time: '08:31', kind: 'success' },
  { text: 'Account locked (3 failed attempts)', source: 'sso', date: '02/03/2026', time: '22:17', kind: 'fail' },
  { text: 'Failed sign-in attempt', source: 'sso', date: '02/03/2026', time: '22:16', kind: 'fail' },
  { text: 'Failed sign-in attempt', source: 'sso', date: '02/03/2026', time: '22:15', kind: 'fail' },
  { text: 'Failed sign-in attempt', source: 'sso', date: '02/03/2026', time: '22:14', kind: 'fail' },
  { text: 'First sign-in to the system', source: 'sso', date: '12/02/2021', time: '10:02', kind: 'success' },
];
export const loginOverrides = {
  '345380216': { none: true },
  '342768109': { fresh: true },
  '329450871': { blocked: true },
  '335917204': { abroad: true },
};
