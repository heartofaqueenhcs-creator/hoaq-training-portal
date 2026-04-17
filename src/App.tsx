import React, { useEffect, useMemo, useState } from 'react';

type QuizQuestion = {
  q: string;
  o: string[];
  a: number;
};

type ModuleItem = {
  id: string;
  name: string;
  category: string;
  subtitle: string;
  objectives: string[];
  overview: string[];
  training: string[];
  quiz: QuizQuestion[];
};

type User = {
  id: string;
  fullName: string;
  username: string;
  password: string;
  role: 'admin' | 'staff';
};

type ProgressRecord = {
  userId: string;
  moduleId: string;
  score: number;
  passed: boolean;
  answers: Record<number, number>;
  completedAt: string;
};

type CertificateRecord = {
  userId: string;
  moduleId: string;
  score: number;
  issuedAt: string;
};

type Database = {
  users: User[];
  assignments: Record<string, string[]>;
  dueDates: Record<string, string>;
  progress: Record<string, ProgressRecord>;
  certificates: CertificateRecord[];
};

const MODULES: ModuleItem[] = [
  {
    id: 'g_tube',
    name: 'G-Tube Care',
    category: 'Enteral',
    subtitle: 'Pediatric Gastrostomy Tube Management',
    objectives: [
      'Describe indications for G-tube use',
      'Perform safe feedings and medication administration',
      'Recognize site complications and feeding intolerance',
    ],
    overview: [
      'A G-tube delivers nutrition, hydration, and medications directly into the stomach for children who cannot safely meet needs by mouth.',
      'Safe care includes patient verification, site assessment, proper flushing, medication safety, and monitoring tolerance during and after feeding.',
    ],
    training: [
      'Verify the provider order, formula, route, and schedule before starting care.',
      'Assess the child before feeding, including comfort, abdominal status, respiratory effort, and baseline tolerance.',
      'Inspect the tube site for redness, swelling, drainage, leakage, odor, skin breakdown, or pain.',
      'Confirm placement and readiness for use according to the care plan and agency policy.',
      'Flush the tube with ordered water before and after feedings and medications to maintain patency.',
      'Administer medications one at a time unless the order specifically directs otherwise.',
      'Monitor for vomiting, abdominal distention, coughing, aspiration concerns, diarrhea, or discomfort during and after feeding.',
      'Document site findings, feeding details, flushes, tolerance, and any communication or escalation.',
    ],
    quiz: [
      { q: 'A G-tube delivers nutrition into the:', o: ['Jejunum', 'Stomach', 'Trachea'], a: 1 },
      { q: 'Before using a G-tube, the nurse should first:', o: ['Assess the child and verify the order', 'Start feeding immediately', 'Ignore the site'], a: 0 },
      { q: 'Flushing helps prevent:', o: ['Clogging', 'Growth', 'Chart audits'], a: 0 },
      { q: 'A concern during feeding is:', o: ['Vomiting', 'Comfortable sleep', 'Normal rest'], a: 0 },
      { q: 'Documentation should include:', o: ['Site, feeding, tolerance', 'Only time', 'Nothing'], a: 0 },
    ],
  },
  {
    id: 'j_tube',
    name: 'J-Tube Care',
    category: 'Enteral',
    subtitle: 'Pediatric Jejunostomy Tube Management',
    objectives: [
      'Describe indications for J-tube use',
      'Use the correct feeding method and ordered rate',
      'Recognize complications and escalate appropriately',
    ],
    overview: [
      'A J-tube delivers nutrition into the jejunum and is often used when gastric feeding is not tolerated or not appropriate.',
      'Safe care focuses on correct rate, flushing, site assessment, and monitoring for intolerance or dislodgement.',
    ],
    training: [
      'Verify the provider order, formula, route, and continuous or scheduled feeding instructions.',
      'Assess the child and abdomen before starting care.',
      'Inspect the tube site for redness, leakage, drainage, skin breakdown, or pain.',
      'Use only ordered and appropriate medications for J-tube administration.',
      'Never force a flush when resistance is present; stop and reassess.',
      'Monitor for cramping, leakage, vomiting, diarrhea, abdominal discomfort, or intolerance.',
      'Escalate suspected displacement, obstruction, or worsening symptoms immediately.',
      'Document care, flushes, tolerance, site condition, and all communication.',
    ],
    quiz: [
      { q: 'A J-tube delivers nutrition into the:', o: ['Stomach', 'Jejunum', 'Bladder'], a: 1 },
      { q: 'If resistance is met while flushing, the nurse should:', o: ['Push harder', 'Stop and assess', 'Ignore it'], a: 1 },
      { q: 'A concerning symptom is:', o: ['Cramping', 'Stable tolerance', 'Comfort'], a: 0 },
      { q: 'The site should be checked for:', o: ['Redness or drainage', 'Nothing', 'Only tape color'], a: 0 },
      { q: 'Documentation should include:', o: ['Feeding details and tolerance', 'Nothing', 'Only the rate'], a: 0 },
    ],
  },
  {
    id: 'trach',
    name: 'Trach Care',
    category: 'Airway',
    subtitle: 'Pediatric Tracheostomy Management',
    objectives: [
      'Maintain airway patency',
      'Perform routine trach care safely',
      'Recognize emergencies quickly',
    ],
    overview: [
      'Trach care centers on airway patency, securement, suctioning, site care, and emergency readiness.',
      'When problems arise, assess the child first, then the equipment.',
    ],
    training: [
      'Assess the child first for color, breathing effort, secretions, and comfort.',
      'Keep emergency trach supplies and the ordered backup size at bedside.',
      'Perform site care per policy using clean or sterile technique as ordered.',
      'Suction based on assessment and the care plan, not just on a routine alone.',
      'Do not force the suction catheter if resistance is encountered.',
      'Check ties and securement to reduce accidental decannulation risk.',
      'Monitor oxygenation, work of breathing, and secretion characteristics.',
      'Follow the emergency plan for obstruction, accidental decannulation, or respiratory distress.',
    ],
    quiz: [
      { q: 'Priority in trach care is:', o: ['Skin care only', 'Airway patency', 'Documentation'], a: 1 },
      { q: 'Emergency trach equipment should be available:', o: ['At all times', 'Only on day shift', 'Only in the hospital'], a: 0 },
      { q: 'If resistance is met during suctioning:', o: ['Push harder', 'Stop and reassess', 'Ignore it'], a: 1 },
      { q: 'When a trach issue occurs, assess first:', o: ['The child', 'The chart', 'The family'], a: 0 },
      { q: 'Documentation should include:', o: ['Care and response', 'Nothing', 'Only time'], a: 0 },
    ],
  },
  {
    id: 'vent',
    name: 'Ventilator Care',
    category: 'Airway',
    subtitle: 'Pediatric Ventilator Management',
    objectives: [
      'Assess the child before focusing on alarms',
      'Recognize common alarm causes',
      'Escalate instability promptly',
    ],
    overview: [
      'Ventilator care requires monitoring both the child and the equipment.',
      'When alarms occur, always assess the child first for safety.',
    ],
    training: [
      'Verify ventilator settings against the current order.',
      'Check tubing, humidification, secure connections, and power source.',
      'Assess the child first for distress, color change, work of breathing, and oxygen saturation.',
      'Recognize common alarm types such as low pressure, high pressure, or disconnect.',
      'Keep an Ambu bag and emergency supplies immediately available.',
      'Escalate promptly if the child is unstable or the issue is not quickly corrected.',
      'Document alarms, assessment, actions taken, and response.',
      'Follow the individualized respiratory emergency plan at all times.',
    ],
    quiz: [
      { q: 'When an alarm sounds, first:', o: ['Assess the child', 'Silence and leave', 'Call company first'], a: 0 },
      { q: 'A key emergency item is:', o: ['Ambu bag', 'Toy', 'Extra blanket'], a: 0 },
      { q: 'Low pressure may indicate:', o: ['Disconnect', 'Normal function', 'Improvement'], a: 0 },
      { q: 'Vent settings should match the:', o: ['Current order', 'Guess', 'Family preference'], a: 0 },
      { q: 'Documentation should include:', o: ['Alarm and response', 'Nothing', 'Only time'], a: 0 },
    ],
  },
  {
    id: 'foley',
    name: 'Foley Care',
    category: 'Elimination',
    subtitle: 'Pediatric Foley Management',
    objectives: [
      'Maintain a closed drainage system',
      'Monitor output and urine characteristics',
      'Recognize infection or obstruction concerns',
    ],
    overview: [
      'Foley care requires maintaining a closed system and careful monitoring of urine output and site safety.',
      'The drainage bag must stay below bladder level and off the floor.',
    ],
    training: [
      'Maintain a closed catheter system unless a specific order requires otherwise.',
      'Keep the drainage bag below bladder level and off the floor.',
      'Perform catheter care according to policy and the child’s care plan.',
      'Assess urine color, clarity, odor, amount, and any blood or sediment.',
      'Check tubing for kinks, obstruction, or dependent loops.',
      'Secure the catheter to reduce traction and discomfort.',
      'Report fever, pain, absent output, blood, or signs of infection promptly.',
      'Document care, output, urine characteristics, and communication.',
    ],
    quiz: [
      { q: 'Key to Foley safety is maintaining a:', o: ['Closed system', 'Frequent disconnection', 'Loose setup'], a: 0 },
      { q: 'The drainage bag stays:', o: ['Below bladder', 'Above bladder', 'On the bed'], a: 0 },
      { q: 'A reportable concern is:', o: ['No output', 'Clear urine', 'Bag off floor briefly'], a: 0 },
      { q: 'Securement helps prevent:', o: ['Traction injury', 'Hydration', 'Charting'], a: 0 },
      { q: 'Documentation should include:', o: ['Care and output', 'Nothing', 'Only time'], a: 0 },
    ],
  },
  {
    id: 'wound',
    name: 'Wound Care',
    category: 'Skin',
    subtitle: 'Pediatric Wound Care',
    objectives: [
      'Assess wound status accurately',
      'Use the ordered care method',
      'Recognize infection and delayed healing',
    ],
    overview: [
      'Pediatric wound care requires careful assessment, proper technique, and infection prevention.',
      'Report worsening wound appearance, drainage, odor, fever, or delayed healing.',
    ],
    training: [
      'Verify the wound care order before beginning.',
      'Gather supplies and support child comfort and safety.',
      'Assess wound bed, drainage, odor, surrounding skin, and signs of infection.',
      'Use the ordered clean or sterile technique.',
      'Perform hand hygiene before and after care.',
      'Protect surrounding skin and apply dressings as ordered.',
      'Observe for redness, warmth, odor, swelling, or increased drainage.',
      'Document wound appearance, care performed, and response.',
    ],
    quiz: [
      { q: 'A sign of wound infection is:', o: ['Odor and redness', 'Dry intact skin', 'Healed scar'], a: 0 },
      { q: 'Before wound care, the nurse should:', o: ['Verify the order', 'Skip the order', 'Call transport'], a: 0 },
      { q: 'Technique should follow the:', o: ['Ordered method', 'Guess', 'Family preference only'], a: 0 },
      { q: 'Hand hygiene is done:', o: ['Before and after', 'After only', 'Never'], a: 0 },
      { q: 'Documentation should include:', o: ['Appearance and response', 'Nothing', 'Only the date'], a: 0 },
    ],
  },
  {
    id: 'seizures',
    name: 'Seizures',
    category: 'Neuro',
    subtitle: 'Pediatric Seizure Management',
    objectives: [
      'Protect the child from injury',
      'Time and observe the seizure accurately',
      'Follow the emergency plan appropriately',
    ],
    overview: [
      'Seizure care focuses on safety, timing, observation, and following the child’s specific emergency plan.',
      'Post-ictal assessment and escalation are also essential.',
    ],
    training: [
      'Protect the child from injury and maintain a safe environment.',
      'Do not restrain the child during a seizure.',
      'Time the seizure activity accurately.',
      'Follow the individualized seizure action or emergency plan.',
      'Monitor airway, breathing, color, and responsiveness.',
      'Observe post-ictal status and recovery.',
      'Notify RN, provider, or EMS according to the plan and symptoms.',
      'Document onset, duration, observed activity, interventions, and response.',
    ],
    quiz: [
      { q: 'First action during a seizure is to:', o: ['Protect the child', 'Restrain the child', 'Give water'], a: 0 },
      { q: 'Seizure activity should be:', o: ['Timed accurately', 'Estimated later', 'Ignored'], a: 0 },
      { q: 'During a seizure, monitor:', o: ['Airway and breathing', 'Only temperature', 'Only glucose'], a: 0 },
      { q: 'The nurse should follow the:', o: ['Patient-specific plan', 'Habit', 'No plan'], a: 0 },
      { q: 'Documentation should include:', o: ['Duration and response', 'Nothing', 'Only that it happened'], a: 0 },
    ],
  },
  {
    id: 'oxygenation',
    name: 'Oxygenation',
    category: 'Airway',
    subtitle: 'Pediatric Oxygenation Support',
    objectives: [
      'Recognize respiratory distress',
      'Verify oxygen equipment and delivery',
      'Escalate worsening symptoms promptly',
    ],
    overview: [
      'Oxygenation support requires both equipment checks and direct child assessment.',
      'Pulse oximetry supports assessment but does not replace it.',
    ],
    training: [
      'Check the oxygen source, flow rate, tubing, and delivery device.',
      'Assess respiratory effort, color, comfort, mental status, and ability to maintain oxygenation.',
      'Use pulse oximetry alongside a full nursing assessment.',
      'Watch for retractions, nasal flaring, grunting, cyanosis, or decreased responsiveness.',
      'Follow the care plan for titration or escalation as ordered.',
      'Ensure backup equipment and emergency planning are in place.',
      'Escalate promptly if the child worsens or fails to respond.',
      'Document oxygen use, assessment findings, and response.',
    ],
    quiz: [
      { q: 'Along with oxygen equipment, the nurse must assess:', o: ['The child', 'Only tubing', 'Only the brand'], a: 0 },
      { q: 'Retractions may indicate:', o: ['Respiratory distress', 'Comfort', 'No concern'], a: 0 },
      { q: 'Pulse oximetry is used:', o: ['With full assessment', 'Instead of assessment', 'Once per shift only'], a: 0 },
      { q: 'If the child worsens despite oxygen, the nurse should:', o: ['Escalate promptly', 'Wait', 'Turn oxygen off'], a: 0 },
      { q: 'Documentation should include:', o: ['Use and response', 'Nothing', 'Only one number'], a: 0 },
    ],
  },
  {
    id: 'meds',
    name: 'Medication Administration',
    category: 'Medication',
    subtitle: 'Pediatric Medication Safety',
    objectives: [
      'Apply the five rights consistently',
      'Use weight-based pediatric dosing principles',
      'Monitor for medication effects and reactions',
    ],
    overview: [
      'Medication safety in pediatrics requires strict verification, accurate measurement, and careful observation.',
      'Weight-based dosing and allergy checks are especially important.',
    ],
    training: [
      'Verify the five rights before administration.',
      'Use current weight-based dosing information when required.',
      'Confirm allergies before giving medications.',
      'Use proper measuring devices for liquids.',
      'Administer medications as ordered and do not alter unless specifically instructed.',
      'Monitor for side effects, reactions, or therapeutic response.',
      'Report adverse reactions promptly.',
      'Document medication administration and the child’s response.',
    ],
    quiz: [
      { q: 'The five rights include:', o: ['Patient, drug, dose, route, time', 'Only dose and route', 'Only time'], a: 0 },
      { q: 'Pediatric dosing often depends on:', o: ['Weight', 'Height only', 'Guessing'], a: 0 },
      { q: 'Before giving meds, the nurse should check:', o: ['Allergies', 'Nothing', 'Room color'], a: 0 },
      { q: 'Liquid meds should be measured with a:', o: ['Syringe or proper device', 'Hand', 'Guess cup'], a: 0 },
      { q: 'Documentation should include:', o: ['Medication and response', 'Nothing', 'Only time'], a: 0 },
    ],
  },
  {
    id: 'infection',
    name: 'Infection Prevention',
    category: 'Safety',
    subtitle: 'Pediatric Infection Control',
    objectives: [
      'Use hand hygiene consistently',
      'Apply PPE appropriately',
      'Reduce cross-contamination risk',
    ],
    overview: [
      'Infection prevention protects the child, family, and staff.',
      'Hand hygiene and proper equipment handling are essential parts of safe care.',
    ],
    training: [
      'Perform hand hygiene before and after every episode of care.',
      'Use PPE according to the child’s condition, precautions, and task.',
      'Clean and disinfect equipment between uses as directed.',
      'Avoid cross-contamination by maintaining clean-to-dirty workflow.',
      'Recognize signs of infection including fever, drainage, redness, cough, or worsening symptoms.',
      'Follow contact, droplet, or other precautions when indicated.',
      'Dispose of waste and supplies properly.',
      'Educate caregivers on infection prevention basics.',
    ],
    quiz: [
      { q: 'The most important infection prevention step is:', o: ['Hand hygiene', 'Shoes', 'Uniform color'], a: 0 },
      { q: 'PPE stands for:', o: ['Personal protective equipment', 'Patient protection exam', 'Procedure planning equipment'], a: 0 },
      { q: 'Equipment should be:', o: ['Cleaned between use', 'Ignored', 'Shared without cleaning'], a: 0 },
      { q: 'Cross-contamination means:', o: ['Spread of germs', 'Safe care', 'Clean care'], a: 0 },
      { q: 'Drainage may indicate:', o: ['Infection', 'Nothing', 'Perfect healing only'], a: 0 },
    ],
  },
  {
    id: 'assessment',
    name: 'Pediatric Assessment',
    category: 'Assessment',
    subtitle: 'Pediatric Nursing Assessment',
    objectives: [
      'Prioritize ABCs during assessment',
      'Recognize changes from baseline',
      'Document and report accurately',
    ],
    overview: [
      'Pediatric assessment is the foundation of safe nursing care.',
      'Early recognition of changes in airway, breathing, circulation, and responsiveness can prevent emergencies.',
    ],
    training: [
      'Assess airway, breathing, and circulation first.',
      'Compare vital signs to age-appropriate norms.',
      'Observe respiratory effort, color, and overall appearance.',
      'Assess level of consciousness, behavior, and comfort.',
      'Check skin color, temperature, capillary refill, and perfusion.',
      'Listen to heart and lung sounds when indicated.',
      'Assess pain using age-appropriate methods.',
      'Document findings and report significant changes promptly.',
    ],
    quiz: [
      { q: 'First priority in pediatric assessment is:', o: ['ABC', 'Pain only', 'Diet'], a: 0 },
      { q: 'Findings should be compared to:', o: ['Age norms and baseline', 'Guessing', 'Preference'], a: 0 },
      { q: 'LOC means:', o: ['Level of consciousness', 'Length of care', 'List of concerns'], a: 0 },
      { q: 'Skin color may help indicate:', o: ['Oxygenation and perfusion', 'Height', 'Diet only'], a: 0 },
      { q: 'Documentation should be:', o: ['Accurate and timely', 'Skipped', 'Minimal only'], a: 0 },
    ],
  },
];

const STORAGE_KEY = 'hoaq_training_portal_v1';

function pct(a: number, b: number) {
  if (!b) return 0;
  return Math.round((a / b) * 100);
}

function addDaysISO(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function scoreQuiz(moduleItem: ModuleItem, answers: Record<number, number>) {
  let score = 0;
  moduleItem.quiz.forEach((q, i) => {
    if (answers[i] === q.a) score += 1;
  });
  return score;
}

function getDueStatus(dueDate?: string, passed?: boolean) {
  if (passed) return { label: 'Completed', tone: 'bg-green-100 text-green-800' };
  if (!dueDate) return { label: 'No Due Date', tone: 'bg-gray-100 text-gray-700' };
  const now = todayISO();
  if (dueDate < now) return { label: 'Overdue', tone: 'bg-red-100 text-red-800' };
  const soon = addDaysISO(7);
  if (dueDate <= soon) return { label: 'Due Soon', tone: 'bg-amber-100 text-amber-800' };
  return { label: 'Assigned', tone: 'bg-violet-100 text-violet-800' };
}

function downloadFile(filename: string, content: string, type = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function buildCertificateHtml(userName: string, moduleName: string, percent: number) {
  return `
    <html>
      <head>
        <title>Certificate - ${moduleName}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; text-align: center; }
          .box { border: 6px solid #6d28d9; padding: 50px; border-radius: 24px; }
          h1 { font-size: 42px; margin-bottom: 8px; }
          h2 { font-size: 28px; margin: 20px 0; color: #6d28d9; }
          p { font-size: 20px; }
        </style>
      </head>
      <body>
        <div class="box">
          <h1>Certificate of Completion</h1>
          <p>This certifies that</p>
          <h2>${userName}</h2>
          <p>successfully completed</p>
          <h2>${moduleName}</h2>
          <p>with a passing score of ${percent}%</p>
          <p>Heart of a Queen Homecare Services, LLC</p>
        </div>
      </body>
    </html>
  `;
}

function printCertificate(userName: string, moduleName: string, percent: number) {
  const html = buildCertificateHtml(userName, moduleName, percent);
  const w = window.open('', '_blank', 'width=900,height=700');
  if (!w) return;
  w.document.open();
  w.document.write(html + '<script>window.onload = () => window.print();</script>');
  w.document.close();
}

function downloadCertificate(userName: string, moduleName: string, percent: number) {
  const safe = `${userName}-${moduleName}`.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  downloadFile(`${safe}-certificate.html`, buildCertificateHtml(userName, moduleName, percent), 'text/html;charset=utf-8');
}

function downloadBackup(data: Database) {
  downloadFile(`hoaq-backup-${todayISO()}.json`, JSON.stringify(data, null, 2), 'application/json;charset=utf-8');
}

function csvCell(value: string | number) {
  return `"${String(value).replace(/"/g, '""')}"`;
}

function downloadProgressCsv(rows: Array<{ name: string; username: string; role: string; assigned: number; passed: number; dueSoon: number; overdue: number; percent: number; status: string }>) {
  const header = ['Name', 'Username', 'Role', 'Assigned', 'Passed', 'Due Soon', 'Overdue', 'Progress', 'Status'];
  const csvRows = rows.map((r) => [r.name, r.username, r.role, r.assigned, r.passed, r.dueSoon, r.overdue, `${r.percent}%`, r.status]);
  const lines = [header, ...csvRows].map((row) => row.map(csvCell).join(',')).join('\n');
  downloadFile(`hoaq-progress-${todayISO()}.csv`, lines, 'text/csv;charset=utf-8');
}

function seed(): Database {
  const users: User[] = [
    { id: 'admin-1', fullName: 'Edwina Guillebeaux-Quarles', username: 'admin', password: 'admin123', role: 'admin' },
    { id: 'nurse-1', fullName: 'Demo Nurse', username: 'nurse', password: 'nurse123', role: 'staff' },
  ];

  const assignments: Record<string, string[]> = {
    'admin-1': MODULES.map((m) => m.id),
    'nurse-1': MODULES.map((m) => m.id),
  };

  const dueDates: Record<string, string> = {};
  users.forEach((u) => {
    MODULES.forEach((m) => {
      dueDates[`${u.id}_${m.id}`] = u.role === 'admin' ? addDaysISO(365) : addDaysISO(30);
    });
  });

  return {
    users,
    assignments,
    dueDates,
    progress: {},
    certificates: [],
  };
}

function Badge({ label, tone }: { label: string; tone: string }) {
  return <span className={`rounded-full px-2 py-1 text-xs font-medium ${tone}`}>{label}</span>;
}

function TabButton({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-xl px-4 py-2 text-sm font-semibold ${
        active ? 'bg-violet-900 text-white' : 'bg-violet-100 text-violet-900'
      }`}
    >
      {label}
    </button>
  );
}

export default function App() {
  const [db, setDb] = useState<Database>(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : seed();
  });

  const [auth, setAuth] = useState({ username: '', password: '' });
  const [signup, setSignup] = useState({ fullName: '', username: '', password: '' });
  const [showSignup, setShowSignup] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string>(() => localStorage.getItem(`${STORAGE_KEY}_session`) || '');
  const [tab, setTab] = useState<'dashboard' | 'training' | 'tracker' | 'admin' | 'certs'>('dashboard');
  const [selectedModuleId, setSelectedModuleId] = useState('');
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('All');
  const [assignUserId, setAssignUserId] = useState('');
  const [assignmentsDraft, setAssignmentsDraft] = useState<string[]>([]);
  const [dueDatesDraft, setDueDatesDraft] = useState<Record<string, string>>({});

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }, [db]);

  useEffect(() => {
    if (currentUserId) localStorage.setItem(`${STORAGE_KEY}_session`, currentUserId);
    else localStorage.removeItem(`${STORAGE_KEY}_session`);
  }, [currentUserId]);

  const currentUser = useMemo(() => db.users.find((u) => u.id === currentUserId) || null, [db.users, currentUserId]);

  const assignedIds = useMemo(() => {
    if (!currentUser) return [];
    return currentUser.role === 'admin' ? MODULES.map((m) => m.id) : db.assignments[currentUser.id] || [];
  }, [currentUser, db.assignments]);

  const visibleModules = useMemo(() => {
    const q = search.trim().toLowerCase();
    const base = MODULES.filter((m) => assignedIds.includes(m.id));
    if (!q) return base;
    return base.filter((m) => `${m.name} ${m.subtitle} ${m.category}`.toLowerCase().includes(q));
  }, [assignedIds, search]);

  const currentModule = useMemo(() => MODULES.find((m) => m.id === selectedModuleId) || null, [selectedModuleId]);

  const staffRows = useMemo(() => {
    return db.users
      .filter((u) => u.role !== 'admin')
      .map((u) => {
        const ids = db.assignments[u.id] || [];
        const attempts = Object.values(db.progress).filter((p) => p.userId === u.id);
        const passedIds = new Set(attempts.filter((p) => p.passed).map((p) => p.moduleId));

        const dueSoon = ids.filter((id) => getDueStatus(db.dueDates[`${u.id}_${id}`], passedIds.has(id)).label === 'Due Soon').length;
        const overdue = ids.filter((id) => getDueStatus(db.dueDates[`${u.id}_${id}`], passedIds.has(id)).label === 'Overdue').length;
        const percent = pct(passedIds.size, ids.length);

        return {
          id: u.id,
          name: u.fullName,
          username: u.username,
          role: u.role.toUpperCase(),
          assigned: ids.length,
          passed: passedIds.size,
          dueSoon,
          overdue,
          percent,
          status: overdue > 0 ? 'Overdue' : percent >= 80 ? 'Compliant' : passedIds.size === 0 ? 'Not Started' : 'In Progress',
        };
      });
  }, [db]);

  const filteredRows = useMemo(() => {
    if (filterRole === 'All') return staffRows;
    return staffRows.filter((r) => r.role.includes(filterRole));
  }, [filterRole, staffRows]);

  const dueSoonCount = staffRows.reduce((sum, r) => sum + r.dueSoon, 0);
  const overdueCount = staffRows.reduce((sum, r) => sum + r.overdue, 0);
  const overallCompliance = staffRows.length
    ? Math.round(staffRows.reduce((sum, r) => sum + r.percent, 0) / staffRows.length)
    : 0;

  const myProgress = useMemo(() => {
    if (!currentUser) return { assigned: 0, passed: 0, percent: 0, dueSoon: 0, overdue: 0 };
    const passedIds = new Set(
      Object.values(db.progress)
        .filter((p) => p.userId === currentUser.id && p.passed)
        .map((p) => p.moduleId),
    );

    const dueSoon = assignedIds.filter((id) => getDueStatus(db.dueDates[`${currentUser.id}_${id}`], passedIds.has(id)).label === 'Due Soon').length;
    const overdue = assignedIds.filter((id) => getDueStatus(db.dueDates[`${currentUser.id}_${id}`], passedIds.has(id)).label === 'Overdue').length;

    return {
      assigned: assignedIds.length,
      passed: passedIds.size,
      percent: pct(passedIds.size, assignedIds.length),
      dueSoon,
      overdue,
    };
  }, [currentUser, assignedIds, db.progress, db.dueDates]);

  const certificateRows = useMemo(() => {
    return db.certificates.map((c) => ({
      ...c,
      userName: db.users.find((u) => u.id === c.userId)?.fullName || 'Unknown',
      moduleName: MODULES.find((m) => m.id === c.moduleId)?.name || 'Module',
    }));
  }, [db.certificates, db.users]);

  function login() {
    const found = db.users.find((u) => u.username === auth.username && u.password === auth.password);
    if (!found) {
      alert('Invalid login');
      return;
    }
    setCurrentUserId(found.id);
    setAuth({ username: '', password: '' });
  }

  function logout() {
    setCurrentUserId('');
    setSelectedModuleId('');
    setAnswers({});
    setSubmitted(false);
    setTab('dashboard');
  }

  function register() {
    if (!signup.fullName || !signup.username || !signup.password) {
      alert('Complete all fields');
      return;
    }

    const exists = db.users.some((u) => u.username.toLowerCase() === signup.username.toLowerCase());
    if (exists) {
      alert('Username already exists');
      return;
    }

    const newId = `user-${Date.now()}`;
    const newUser: User = {
      id: newId,
      fullName: signup.fullName,
      username: signup.username,
      password: signup.password,
      role: 'staff',
    };

    const newDueDates = { ...db.dueDates };
    MODULES.forEach((m) => {
      newDueDates[`${newId}_${m.id}`] = addDaysISO(30);
    });

    setDb((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      assignments: { ...prev.assignments, [newId]: MODULES.map((m) => m.id) },
      dueDates: newDueDates,
    }));

    setSignup({ fullName: '', username: '', password: '' });
    setShowSignup(false);
    alert('Account created. You can now log in.');
  }

  function openModule(moduleId: string) {
    if (!currentUser) return;
    const saved = db.progress[`${currentUser.id}_${moduleId}`];
    setSelectedModuleId(moduleId);
    setAnswers(saved?.answers || {});
    setSubmitted(false);
    setTab('training');
  }

  function submitQuiz() {
    if (!currentUser || !currentModule) return;

    const rawScore = scoreQuiz(currentModule, answers);
    const percent = pct(rawScore, currentModule.quiz.length);
    const passed = percent >= 80;
    const key = `${currentUser.id}_${currentModule.id}`;

    const record: ProgressRecord = {
      userId: currentUser.id,
      moduleId: currentModule.id,
      score: percent,
      passed,
      answers,
      completedAt: new Date().toISOString(),
    };

    setDb((prev) => ({
      ...prev,
      progress: { ...prev.progress, [key]: record },
      certificates: passed
        ? [
            ...prev.certificates.filter((c) => !(c.userId === currentUser.id && c.moduleId === currentModule.id)),
            {
              userId: currentUser.id,
              moduleId: currentModule.id,
              score: percent,
              issuedAt: record.completedAt,
            },
          ]
        : prev.certificates,
    }));

    setSubmitted(true);
  }

  function loadAssignmentsForUser(userId: string) {
    setAssignUserId(userId);
    setAssignmentsDraft(db.assignments[userId] || []);
    const draft: Record<string, string> = {};
    MODULES.forEach((m) => {
      draft[m.id] = db.dueDates[`${userId}_${m.id}`] || addDaysISO(30);
    });
    setDueDatesDraft(draft);
  }

  function saveAssignments() {
    if (!assignUserId) return;

    const nextDueDates = { ...db.dueDates };
    MODULES.forEach((m) => {
      const key = `${assignUserId}_${m.id}`;
      if (assignmentsDraft.includes(m.id)) {
        nextDueDates[key] = dueDatesDraft[m.id] || addDaysISO(30);
      } else {
        delete nextDueDates[key];
      }
    });

    setDb((prev) => ({
      ...prev,
      assignments: { ...prev.assignments, [assignUserId]: assignmentsDraft },
      dueDates: nextDueDates,
    }));

    alert('Assignments saved.');
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white to-violet-50 p-6 md:p-10 text-gray-900">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-xl">
            <div className="bg-gradient-to-r from-violet-950 to-fuchsia-700 px-8 py-8 text-white">
              <h1 className="text-3xl font-bold">HOAQ Training Portal</h1>
              <p className="mt-2 text-sm text-violet-100">
                Pediatric training platform with nurse progress tracking, assignments, due dates, and certificates.
              </p>
            </div>

            <div className="grid gap-6 p-6 lg:grid-cols-2">
              <div className="rounded-3xl border border-violet-100 bg-violet-50 p-5">
                <div className="text-lg font-bold text-violet-900">Sign In</div>
                <div className="mt-4 grid gap-3">
                  <input
                    className="rounded-xl border border-gray-300 bg-white p-3"
                    placeholder="Username"
                    value={auth.username}
                    onChange={(e) => setAuth({ ...auth, username: e.target.value })}
                  />
                  <input
                    className="rounded-xl border border-gray-300 bg-white p-3"
                    type="password"
                    placeholder="Password"
                    value={auth.password}
                    onChange={(e) => setAuth({ ...auth, password: e.target.value })}
                  />
                  <button onClick={login} className="rounded-xl bg-violet-900 px-4 py-3 font-semibold text-white">
                    Login
                  </button>
                  <button
                    onClick={() => setShowSignup((v) => !v)}
                    className="text-left text-sm font-medium text-violet-700 underline"
                  >
                    {showSignup ? 'Hide Create Nurse Account' : 'Create Nurse Account'}
                  </button>
                </div>

                <div className="mt-4 rounded-2xl bg-white p-4 text-sm text-gray-700">
                  Demo admin: <strong>admin</strong> / <strong>admin123</strong>
                  <br />
                  Demo nurse: <strong>nurse</strong> / <strong>nurse123</strong>
                </div>
              </div>

              <div className="rounded-3xl border border-fuchsia-100 bg-fuchsia-50 p-5">
                <div className="text-lg font-bold text-fuchsia-900">Create Nurse Account</div>
                {showSignup ? (
                  <div className="mt-4 grid gap-3">
                    <input
                      className="rounded-xl border border-gray-300 bg-white p-3"
                      placeholder="Full Name"
                      value={signup.fullName}
                      onChange={(e) => setSignup({ ...signup, fullName: e.target.value })}
                    />
                    <input
                      className="rounded-xl border border-gray-300 bg-white p-3"
                      placeholder="Username"
                      value={signup.username}
                      onChange={(e) => setSignup({ ...signup, username: e.target.value })}
                    />
                    <input
                      className="rounded-xl border border-gray-300 bg-white p-3"
                      type="password"
                      placeholder="Password"
                      value={signup.password}
                      onChange={(e) => setSignup({ ...signup, password: e.target.value })}
                    />
                    <button onClick={register} className="rounded-xl bg-fuchsia-700 px-4 py-3 font-semibold text-white">
                      Create Account
                    </button>
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-gray-700">Use the button on the left to create a nurse account.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentModuleDue = currentModule ? db.dueDates[`${currentUser.id}_${currentModule.id}`] : '';
  const currentScore = currentModule ? scoreQuiz(currentModule, answers) : 0;
  const currentPercent = currentModule ? pct(currentScore, currentModule.quiz.length) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-violet-50 p-6 text-gray-900">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold">HOAQ ELITE SYSTEM</h1>
            <p className="text-sm text-gray-600">
              Signed in as <strong>{currentUser.fullName}</strong> ({currentUser.role === 'admin' ? 'Administrator' : 'Nurse'})
            </p>
          </div>
          <button onClick={logout} className="rounded-xl bg-gray-200 px-4 py-2 font-semibold text-gray-800">
            Log Out
          </button>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          <TabButton active={tab === 'dashboard'} label="Dashboard" onClick={() => { setTab('dashboard'); setSelectedModuleId(''); }} />
          <TabButton active={tab === 'training'} label="Training" onClick={() => setTab('training')} />
          <TabButton active={tab === 'tracker'} label={currentUser.role === 'admin' ? 'Tracker' : 'My Progress'} onClick={() => { setTab('tracker'); setSelectedModuleId(''); }} />
          {currentUser.role === 'admin' && <TabButton active={tab === 'admin'} label="Admin Panel" onClick={() => { setTab('admin'); setSelectedModuleId(''); }} />}
          {currentUser.role === 'admin' && <TabButton active={tab === 'certs'} label="Certificates" onClick={() => setTab('certs')} />}
        </div>

        {tab === 'dashboard' && currentUser.role === 'admin' && (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-4">
              <div className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm">
                <div className="text-sm text-gray-500">Total Staff</div>
                <div className="mt-2 text-4xl font-bold text-violet-900">{staffRows.length}</div>
              </div>
              <div className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm">
                <div className="text-sm text-gray-500">Compliance</div>
                <div className="mt-2 text-4xl font-bold text-violet-900">{overallCompliance}%</div>
              </div>
              <div className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm">
                <div className="text-sm text-gray-500">Due Soon</div>
                <div className="mt-2 text-4xl font-bold text-amber-700">{dueSoonCount}</div>
              </div>
              <div className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm">
                <div className="text-sm text-gray-500">Overdue</div>
                <div className="mt-2 text-4xl font-bold text-red-700">{overdueCount}</div>
              </div>
            </div>

            <div className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-violet-900">Leadership Command Center</h3>
              <div className="mt-4 space-y-4">
                {staffRows.map((r) => (
                  <div key={r.id} className="rounded-2xl border border-violet-100 p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-gray-900">{r.name}</div>
                        <div className="text-sm text-gray-600">
                          {r.role} • {r.status}
                        </div>
                      </div>
                      <div className="font-semibold text-violet-900">{r.percent}%</div>
                    </div>
                    <div className="mt-3 h-3 w-full rounded-full bg-violet-100">
                      <div
                        className={`h-3 rounded-full ${
                          r.percent >= 80 ? 'bg-green-500' : r.percent >= 60 ? 'bg-amber-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${r.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'dashboard' && currentUser.role === 'staff' && (
          <div className="grid gap-4 md:grid-cols-4">
            <div className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm">
              <div className="text-sm text-gray-500">My Progress</div>
              <div className="mt-2 text-4xl font-bold text-violet-900">{myProgress.percent}%</div>
            </div>
            <div className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm">
              <div className="text-sm text-gray-500">Passed</div>
              <div className="mt-2 text-4xl font-bold text-green-700">{myProgress.passed}</div>
            </div>
            <div className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm">
              <div className="text-sm text-gray-500">Due Soon</div>
              <div className="mt-2 text-4xl font-bold text-amber-700">{myProgress.dueSoon}</div>
            </div>
            <div className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm">
              <div className="text-sm text-gray-500">Overdue</div>
              <div className="mt-2 text-4xl font-bold text-red-700">{myProgress.overdue}</div>
            </div>
          </div>
        )}

        {tab === 'training' && !selectedModuleId && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-violet-100 bg-white p-4 shadow-sm">
              <input
                className="w-full rounded-xl border border-gray-300 p-3"
                placeholder="Search training by keyword or category"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {visibleModules.map((m) => {
                const rec = db.progress[`${currentUser.id}_${m.id}`];
                const dueDate = db.dueDates[`${currentUser.id}_${m.id}`];
                const due = getDueStatus(dueDate, rec?.passed);

                return (
                  <button
                    key={m.id}
                    onClick={() => openModule(m.id)}
                    className="rounded-2xl border border-violet-100 bg-white p-5 text-left shadow-sm transition hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-lg font-bold text-violet-900">{m.name}</div>
                        <div className="mt-1 text-sm text-gray-600">{m.subtitle}</div>
                      </div>
                      <span className="rounded-full bg-violet-100 px-2 py-1 text-xs font-medium text-violet-900">
                        {m.category}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <Badge label={due.label} tone={due.tone} />
                      <span className="text-xs text-gray-600">{dueDate ? `Due ${dueDate}` : 'No due date'}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'training' && currentModule && (
          <div className="space-y-6">
            <div className="rounded-3xl border border-violet-100 bg-gradient-to-r from-violet-900 to-fuchsia-700 p-6 text-white">
              <div className="text-2xl font-bold">{currentModule.subtitle}</div>
              <div className="mt-2 text-sm">
                Category: {currentModule.category} • Due: {currentModuleDue || 'None'}
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-3xl border border-violet-100 bg-white p-5 shadow-sm">
                <h3 className="text-lg font-bold text-violet-900">Learning Objectives</h3>
                <ul className="mt-4 space-y-2 text-sm text-gray-700">
                  {currentModule.objectives.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-3xl border border-violet-100 bg-white p-5 shadow-sm">
                <h3 className="text-lg font-bold text-violet-900">Overview</h3>
                <div className="mt-4 space-y-3 text-sm text-gray-700">
                  {currentModule.overview.map((item, i) => (
                    <p key={i}>{item}</p>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-violet-100 bg-violet-50 p-5 shadow-sm">
              <h3 className="text-lg font-bold text-violet-900">Detailed Training and Care Guidance</h3>
              <ul className="mt-4 space-y-3 text-sm text-gray-800">
                {currentModule.training.map((item, i) => (
                  <li key={i}>• {item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border-2 border-gray-300 bg-white p-6 shadow-sm">
              <div className="text-center">
                <h3 className="text-xl font-bold text-gray-900">Knowledge Test</h3>
                <p className="mt-2 text-sm text-gray-700">Passing score: 80%</p>
              </div>

              <div className="mt-6 space-y-6 rounded-2xl bg-gray-50 p-4">
                {currentModule.quiz.map((item, qi) => (
                  <div key={qi} className="rounded-2xl border border-gray-200 bg-white p-4">
                    <p className="font-semibold text-gray-900">
                      {qi + 1}. {item.q}
                    </p>
                    <div className="mt-3 space-y-2">
                      {item.o.map((opt, oi) => (
                        <button
                          key={oi}
                          onClick={() => setAnswers((prev) => ({ ...prev, [qi]: oi }))}
                          className={`block w-full rounded-xl border px-4 py-3 text-left text-sm ${
                            answers[qi] === oi
                              ? 'border-violet-500 bg-violet-100 text-violet-900'
                              : 'border-gray-300 bg-white'
                          }`}
                        >
                          <span className="mr-2 font-medium">{String.fromCharCode(97 + oi)})</span>
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

                <div className="flex flex-wrap gap-3">
                  <button onClick={submitQuiz} className="rounded-xl bg-violet-900 px-4 py-2 font-semibold text-white">
                    Submit Test
                  </button>

                  {submitted && currentPercent >= 80 && (
                    <>
                      <button
                        onClick={() => printCertificate(currentUser.fullName, currentModule.name, currentPercent)}
                        className="rounded-xl bg-green-700 px-4 py-2 font-semibold text-white"
                      >
                        Print Certificate
                      </button>
                      <button
                        onClick={() => downloadCertificate(currentUser.fullName, currentModule.name, currentPercent)}
                        className="rounded-xl bg-blue-700 px-4 py-2 font-semibold text-white"
                      >
                        Download Certificate
                      </button>
                    </>
                  )}
                </div>

                {submitted && (
                  <div
                    className={`rounded-xl px-4 py-3 font-bold ${
                      currentPercent >= 80 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}
                  >
                    Score: {currentScore} / {currentModule.quiz.length} ({currentPercent}%) {currentPercent >= 80 ? '- Pass' : '- Retake Required'}
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={() => {
                setSelectedModuleId('');
                setAnswers({});
                setSubmitted(false);
              }}
              className="rounded-xl bg-gray-200 px-4 py-2 font-semibold text-gray-800"
            >
              Back to Modules
            </button>
          </div>
        )}

        {tab === 'tracker' && currentUser.role === 'admin' && (
          <div className="rounded-3xl border border-violet-100 bg-white p-5 shadow-sm">
            <div className="mb-4 flex gap-2">
              <button onClick={() => setFilterRole('All')} className="rounded-xl bg-violet-100 px-3 py-2 font-medium">
                All
              </button>
              <button onClick={() => setFilterRole('STAFF')} className="rounded-xl bg-violet-100 px-3 py-2 font-medium">
                Staff
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-violet-100 text-violet-900">
                    <th className="py-3 pr-4">Name</th>
                    <th className="py-3 pr-4">Username</th>
                    <th className="py-3 pr-4">Role</th>
                    <th className="py-3 pr-4">Assigned</th>
                    <th className="py-3 pr-4">Passed</th>
                    <th className="py-3 pr-4">Due Soon</th>
                    <th className="py-3 pr-4">Overdue</th>
                    <th className="py-3 pr-4">Progress</th>
                    <th className="py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map((r) => (
                    <tr key={r.id} className="border-b border-violet-50 text-gray-800">
                      <td className="py-3 pr-4 font-medium">{r.name}</td>
                      <td className="py-3 pr-4">{r.username}</td>
                      <td className="py-3 pr-4">{r.role}</td>
                      <td className="py-3 pr-4">{r.assigned}</td>
                      <td className="py-3 pr-4">{r.passed}</td>
                      <td className="py-3 pr-4">{r.dueSoon}</td>
                      <td className="py-3 pr-4">{r.overdue}</td>
                      <td className="py-3 pr-4">{r.percent}%</td>
                      <td className="py-3">{r.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'tracker' && currentUser.role === 'staff' && (
          <div className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-violet-900">My Progress</h3>
            <div className="mt-4 space-y-3 text-sm text-gray-700">
              <div>Name: <strong>{currentUser.fullName}</strong></div>
              <div>Username: <strong>{currentUser.username}</strong></div>
              <div>Assigned Modules: <strong>{myProgress.assigned}</strong></div>
              <div>Passed Modules: <strong>{myProgress.passed}</strong></div>
              <div>Due Soon: <strong>{myProgress.dueSoon}</strong></div>
              <div>Overdue: <strong>{myProgress.overdue}</strong></div>
              <div>Progress: <strong>{myProgress.percent}%</strong></div>
            </div>
            <div className="mt-4 h-3 w-full rounded-full bg-violet-100">
              <div className="h-3 rounded-full bg-violet-700" style={{ width: `${myProgress.percent}%` }} />
            </div>
          </div>
        )}

        {tab === 'admin' && currentUser.role === 'admin' && (
          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-violet-900">Assign Trainings and Due Dates</h3>
              <div className="mt-4 grid gap-3">
                <select
                  className="rounded-xl border border-gray-300 p-3"
                  value={assignUserId}
                  onChange={(e) => loadAssignmentsForUser(e.target.value)}
                >
                  <option value="">Select nurse</option>
                  {db.users
                    .filter((u) => u.role !== 'admin')
                    .map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.fullName} ({u.username})
                      </option>
                    ))}
                </select>

                {assignUserId && (
                  <div className="max-h-[460px] space-y-3 overflow-auto rounded-2xl border border-violet-100 p-4">
                    {MODULES.map((m) => (
                      <div key={m.id} className="rounded-xl border border-violet-50 p-3">
                        <label className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={assignmentsDraft.includes(m.id)}
                            onChange={(e) => {
                              setAssignmentsDraft((prev) =>
                                e.target.checked ? [...prev, m.id] : prev.filter((id) => id !== m.id),
                              );
                            }}
                          />
                          <div className="flex-1">
                            <div className="font-medium text-gray-900">{m.name}</div>
                            <div className="text-sm text-gray-600">{m.category}</div>
                          </div>
                        </label>

                        <div className="mt-3 pl-6">
                          <label className="block text-xs font-medium uppercase tracking-wide text-gray-500">Due Date</label>
                          <input
                            type="date"
                            className="mt-1 rounded-xl border border-gray-300 p-2"
                            value={dueDatesDraft[m.id] || ''}
                            onChange={(e) => {
                              setDueDatesDraft((prev) => ({ ...prev, [m.id]: e.target.value }));
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {assignUserId && (
                  <button onClick={saveAssignments} className="rounded-xl bg-violet-900 px-4 py-3 font-semibold text-white">
                    Save Assignments
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-6">
              <div className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold text-violet-900">Download Center</h3>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button onClick={() => downloadBackup(db)} className="rounded-xl bg-blue-700 px-4 py-2 font-semibold text-white">
                    Download App Backup
                  </button>
                  <button
                    onClick={() => downloadProgressCsv(staffRows)}
                    className="rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white"
                  >
                    Download Progress CSV
                  </button>
                </div>
                <ul className="mt-4 space-y-2 text-sm text-gray-700">
                  <li>• Backup includes users, assignments, due dates, progress, and certificates.</li>
                  <li>• CSV export is ready for leadership review or audit prep.</li>
                  <li>• This version is public-demo ready.</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {tab === 'certs' && currentUser.role === 'admin' && (
          <div className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-violet-900">Issued Certificates</h3>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-violet-100 text-violet-900">
                    <th className="py-3 pr-4">Nurse</th>
                    <th className="py-3 pr-4">Module</th>
                    <th className="py-3 pr-4">Issued</th>
                    <th className="py-3 pr-4">Score</th>
                    <th className="py-3 pr-4">Print</th>
                    <th className="py-3">Download</th>
                  </tr>
                </thead>
                <tbody>
                  {certificateRows.map((c, idx) => (
                    <tr key={idx} className="border-b border-violet-50 text-gray-800">
                      <td className="py-3 pr-4">{c.userName}</td>
                      <td className="py-3 pr-4">{c.moduleName}</td>
                      <td className="py-3 pr-4">{new Date(c.issuedAt).toLocaleDateString()}</td>
                      <td className="py-3 pr-4">{c.score}%</td>
                      <td className="py-3 pr-4">
                        <button
                          className="rounded-lg bg-violet-100 px-3 py-1 text-violet-900"
                          onClick={() => printCertificate(c.userName, c.moduleName, c.score)}
                        >
                          Print
                        </button>
                      </td>
                      <td className="py-3">
                        <button
                          className="rounded-lg bg-blue-100 px-3 py-1 text-blue-900"
                          onClick={() => downloadCertificate(c.userName, c.moduleName, c.score)}
                        >
                          Download
                        </button>
                      </td>
                    </tr>
                  ))}
                  {certificateRows.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-gray-500">
                        No certificates yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}