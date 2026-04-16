const http = require('http');
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const { URL } = require('url');

const ROOT = __dirname;

function loadDotEnv() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) {
    return;
  }

  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }
    const index = trimmed.indexOf('=');
    if (index === -1) {
      continue;
    }
    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim();
    if (key && !(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadDotEnv();

const PORT = Number(process.env.PORT || 3000);
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';

const doctors = [
  {
    id: 1,
    name: 'Dr. Alistair Vance',
    specialty: 'Cardiology',
    city: 'Karachi',
    rating: 4.9,
    reviews: 312,
    experience: 15,
    fee: 3500,
    consultation: ['Video', 'In-person'],
    featured: true,
    availability: 'Available now',
    nextSlot: 'Today 1:15 PM',
    summary: 'Non-invasive cardiology, chest pain evaluation, and preventive heart care.',
    tags: ['AI Pick', 'PMC Verified']
  },
  {
    id: 2,
    name: 'Dr. Hina Qureshi',
    specialty: 'Pediatrics',
    city: 'Lahore',
    rating: 4.8,
    reviews: 218,
    experience: 11,
    fee: 2800,
    consultation: ['Video', 'Chat'],
    featured: false,
    availability: 'Next slot today',
    nextSlot: 'Today 4:00 PM',
    summary: "Children's fever, cough, vaccination, and nutritional care.",
    tags: ['Child care', 'Vaccination']
  },
  {
    id: 3,
    name: 'Dr. Omar Raza',
    specialty: 'Dermatology',
    city: 'Islamabad',
    rating: 4.7,
    reviews: 156,
    experience: 9,
    fee: 2200,
    consultation: ['Video', 'In-person'],
    featured: false,
    availability: 'Slots open',
    nextSlot: 'Tomorrow 10:30 AM',
    summary: 'Acne, eczema, rashes, and skin allergy consultations.',
    tags: ['Skin', 'Acne']
  },
  {
    id: 4,
    name: 'Dr. Sana Malik',
    specialty: 'Neurology',
    city: 'Karachi',
    rating: 4.9,
    reviews: 193,
    experience: 13,
    fee: 4200,
    consultation: ['Video', 'Chat'],
    featured: true,
    availability: 'Available now',
    nextSlot: 'Today 2:45 PM',
    summary: 'Headache, migraine, dizziness, and nerve-related symptoms.',
    tags: ['Headache', 'Migraine']
  },
  {
    id: 5,
    name: 'Dr. Fahad Iqbal',
    specialty: 'ENT',
    city: 'Rawalpindi',
    rating: 4.8,
    reviews: 142,
    experience: 10,
    fee: 2600,
    consultation: ['In-person', 'Chat'],
    featured: false,
    availability: 'Available this evening',
    nextSlot: 'Today 5:30 PM',
    summary: 'Ear pain, sore throat, sinus pressure, and hearing concerns.',
    tags: ['Ear', 'Throat']
  },
  {
    id: 6,
    name: 'Dr. Ayesha Rahman',
    specialty: 'General Physician',
    city: 'Islamabad',
    rating: 4.8,
    reviews: 284,
    experience: 14,
    fee: 1800,
    consultation: ['Video', 'In-person', 'Chat'],
    featured: false,
    availability: 'Available now',
    nextSlot: 'Today 9:00 AM',
    summary: 'First-line care for cough, fever, body ache, and general symptoms.',
    tags: ['Fever', 'Fatigue']
  }
];

const appointments = [];

const emergencyKeywords = [
  'chest pain',
  'difficulty breathing',
  'shortness of breath',
  'stroke',
  'unconscious',
  'severe bleeding',
  'fainting',
  "can't breathe",
  'cannot breathe'
];

const symptomRules = [
  {
    specialty: 'General Physician',
    filter: 'General Physician',
    keywords: ['fever', 'cough', 'cold', 'fatigue', 'body ache', 'flu', 'sore throat'],
    causes: ['viral infection', 'influenza', 'dehydration'],
    advice: ['Rest and hydrate well.', 'Track your temperature and symptoms.', 'Use paracetamol only as directed by a doctor.'],
    followUp: 'Do you also have a cough, sore throat, or body aches?'
  },
  {
    specialty: 'Cardiologist',
    filter: 'Cardiology',
    keywords: ['heart', 'palpitations', 'chest tightness', 'blood pressure', 'pressure in chest'],
    causes: ['blood pressure fluctuation', 'anxiety', 'cardiac irritation'],
    advice: ['Avoid exertion until evaluated.', 'Check if pain spreads to the arm, jaw, or back.', 'Seek urgent care if symptoms intensify.'],
    followUp: 'Does the discomfort worsen with activity or stress?'
  },
  {
    specialty: 'Neurologist',
    filter: 'Neurology',
    keywords: ['headache', 'migraine', 'dizziness', 'vision', 'numb', 'tingling'],
    causes: ['tension headache', 'migraine', 'sinus pressure'],
    advice: ['Rest in a quiet room.', 'Drink water and avoid skipping meals.', 'Limit screen time if it worsens the pain.'],
    followUp: 'Is the headache one-sided or does it come with nausea or light sensitivity?'
  },
  {
    specialty: 'Pediatrician',
    filter: 'Pediatrics',
    keywords: ['child', 'kid', 'baby', 'fever in child', 'baby cough'],
    causes: ['childhood viral infection', 'fever from infection', 'hydration issue'],
    advice: ['Keep the child hydrated.', 'Watch for breathing changes or lethargy.', 'Follow age-appropriate dosing only.'],
    followUp: 'How old is the child and what symptoms are most concerning?'
  },
  {
    specialty: 'Dermatologist',
    filter: 'Dermatology',
    keywords: ['rash', 'acne', 'itch', 'itching', 'skin', 'eczema'],
    causes: ['allergic reaction', 'contact dermatitis', 'acne flare'],
    advice: ['Avoid new skincare products for now.', 'Keep the area clean and dry.', 'Take a clear photo if the rash changes.'],
    followUp: 'Did anything new touch the skin recently?'
  },
  {
    specialty: 'ENT Specialist',
    filter: 'ENT',
    keywords: ['ear pain', 'sore throat', 'sinus', 'blocked nose', 'hearing'],
    causes: ['sinus inflammation', 'throat infection', 'ear infection'],
    advice: ['Use warm fluids and rest your voice.', 'Avoid cotton buds in the ear.', 'Seek care if fever persists.'],
    followUp: 'Is the pain more in the ear, throat, or sinuses?'
  }
];

const rxLibrary = {
  paracetamol: {
    name: 'Paracetamol',
    generic: 'Acetaminophen',
    purpose: 'Helps reduce fever and relieve mild to moderate pain.',
    dosage: 'Take exactly as prescribed; do not exceed the daily limit on the package or from your doctor.',
    warnings: ['Avoid mixing with other cold/flu medicines that also contain paracetamol.', 'Use caution with liver disease.'],
    sideEffects: ['Nausea', 'Rare rash', 'Liver irritation if overused']
  },
  ibuprofen: {
    name: 'Ibuprofen',
    generic: 'NSAID',
    purpose: 'Reduces inflammation, pain, and fever.',
    dosage: 'Usually taken after food to reduce stomach irritation, but follow your prescription.',
    warnings: ['Avoid if you have a history of stomach ulcers or kidney problems unless your doctor approved it.'],
    sideEffects: ['Stomach upset', 'Acid reflux', 'Dizziness']
  },
  azithromycin: {
    name: 'Azithromycin',
    generic: 'Macrolide antibiotic',
    purpose: 'Treats certain bacterial infections.',
    dosage: 'Take the full course exactly as prescribed, even if you feel better.',
    warnings: ['Do not stop early unless your doctor tells you to.', 'Some medicines can interact with it.'],
    sideEffects: ['Loose stools', 'Nausea', 'Mild abdominal discomfort']
  },
  cetirizine: {
    name: 'Cetirizine',
    generic: 'Antihistamine',
    purpose: 'Helps with allergy symptoms like sneezing, runny nose, and itching.',
    dosage: 'Often taken once daily; follow the label or your doctor\'s advice.',
    warnings: ['May cause drowsiness in some people.', 'Avoid driving if you feel sleepy.'],
    sideEffects: ['Sleepiness', 'Dry mouth', 'Headache']
  },
  metformin: {
    name: 'Metformin',
    generic: 'Antidiabetic medicine',
    purpose: 'Helps manage blood sugar in type 2 diabetes.',
    dosage: 'Usually taken with meals to reduce stomach upset, but follow your prescription.',
    warnings: ['Do not change your dose without medical advice.', 'Tell your doctor if you have kidney issues.'],
    sideEffects: ['Bloating', 'Nausea', 'Loose stools']
  },
  omeprazole: {
    name: 'Omeprazole',
    generic: 'Proton pump inhibitor',
    purpose: 'Reduces stomach acid and helps with reflux or ulcer-related symptoms.',
    dosage: 'Often taken before meals; follow your prescription carefully.',
    warnings: ['Long-term use should be reviewed by a doctor.', 'Mention other stomach medicines you take.'],
    sideEffects: ['Headache', 'Bloating', 'Nausea']
  }
};

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function sendText(res, status, data, contentType = 'text/plain; charset=utf-8') {
  const body = Buffer.isBuffer(data) ? data : Buffer.from(String(data));
  res.writeHead(status, {
    'Access-Control-Allow-Origin': '*',
    'Content-Type': contentType,
    'Content-Length': body.length
  });
  res.end(body);
}

function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function pickSymptomRule(text) {
  const lower = text.toLowerCase();
  let best = symptomRules[0];
  let score = -1;

  for (const rule of symptomRules) {
    const current = rule.keywords.reduce((sum, keyword) => sum + (lower.includes(keyword) ? 1 : 0), 0);
    if (current > score) {
      score = current;
      best = rule;
    }
  }

  return best;
}

function isEmergencyText(text) {
  const lower = text.toLowerCase();
  return emergencyKeywords.some((keyword) => lower.includes(keyword));
}

function symptomFallback(text) {
  if (isEmergencyText(text)) {
    return {
      isEmergency: true,
      possibleCauses: ['Emergency warning'],
      recommendedSpecialist: 'Emergency care',
      immediateAdvice: [
        'Call 1122 or go to the nearest emergency department now.',
        'Do not wait for a normal booking flow.'
      ],
      followUpQuestion: 'Please seek immediate medical attention.'
    };
  }

  const match = pickSymptomRule(text);
  return {
    isEmergency: false,
    possibleCauses: match.causes,
    recommendedSpecialist: match.specialty,
    immediateAdvice: match.advice,
    followUpQuestion: match.followUp
  };
}

function rxFallback(text) {
  const items = text
    .trim()
    .toLowerCase()
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter(Boolean);

  const keys = items.length ? items : ['paracetamol', 'ibuprofen', 'cetirizine'];

  const medicines = keys.map((item) => {
    const key = Object.keys(rxLibrary).find((candidate) => item.includes(candidate)) || 'paracetamol';
    return rxLibrary[key];
  });

  return { medicines };
}

function normalizeSymptomResult(result, text) {
  const fallback = symptomFallback(text);
  if (!result || typeof result !== 'object') {
    return fallback;
  }

  return {
    isEmergency: Boolean(result.isEmergency),
    possibleCauses: Array.isArray(result.possibleCauses) && result.possibleCauses.length > 0
      ? result.possibleCauses
      : fallback.possibleCauses,
    recommendedSpecialist: typeof result.recommendedSpecialist === 'string' && result.recommendedSpecialist.trim()
      ? result.recommendedSpecialist.trim()
      : fallback.recommendedSpecialist,
    immediateAdvice: Array.isArray(result.immediateAdvice) && result.immediateAdvice.length > 0
      ? result.immediateAdvice
      : fallback.immediateAdvice,
    followUpQuestion: typeof result.followUpQuestion === 'string' && result.followUpQuestion.trim()
      ? result.followUpQuestion.trim()
      : fallback.followUpQuestion
  };
}

function normalizeRxResult(result, text) {
  const fallback = rxFallback(text);
  if (!result || typeof result !== 'object' || !Array.isArray(result.medicines) || result.medicines.length === 0) {
    return fallback;
  }

  return {
    medicines: result.medicines.map((medicine) => ({
      name: String(medicine?.name || 'Medicine'),
      generic: String(medicine?.generic || 'General medicine'),
      purpose: String(medicine?.purpose || fallback.medicines[0].purpose),
      dosage: String(medicine?.dosage || fallback.medicines[0].dosage),
      warnings: Array.isArray(medicine?.warnings) && medicine.warnings.length > 0
        ? medicine.warnings.map((warning) => String(warning))
        : fallback.medicines[0].warnings,
      sideEffects: Array.isArray(medicine?.sideEffects) && medicine.sideEffects.length > 0
        ? medicine.sideEffects.map((effect) => String(effect))
        : fallback.medicines[0].sideEffects
    }))
  };
}

function renderAiHtml(result) {
  if (result.isEmergency) {
    return `
      <div class="rounded-[1.5rem] border border-danger/30 bg-danger/10 p-4">
        <div class="flex items-center gap-3">
          <div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-danger/20 text-danger">
            <span class="material-symbols-outlined">emergency</span>
          </div>
          <div>
            <div class="text-xs font-semibold uppercase tracking-[0.26em] text-danger">Emergency detected</div>
            <div class="mt-1 text-lg font-bold text-on-surface">Please seek immediate care now</div>
          </div>
        </div>
        <div class="mt-4 space-y-2 text-sm leading-6 text-on-surface-variant">
          <p>Symptoms like chest pain or trouble breathing can be serious. Call <span class="font-bold text-danger">1122</span> or go to the nearest emergency department.</p>
          <p>Do not wait for a normal booking flow if symptoms are severe or worsening.</p>
        </div>
      </div>
    `;
  }

  return `
    <div class="space-y-3">
      <div class="rounded-[1.5rem] bg-surface-container-high/80 p-4">
        <div class="text-xs font-semibold uppercase tracking-[0.26em] text-primary">Possible causes</div>
        <ul class="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-on-surface-variant">
          ${result.possibleCauses.map((cause) => `<li>${escapeHtml(cause)}</li>`).join('')}
        </ul>
      </div>
      <div class="rounded-[1.5rem] bg-surface-container-high/80 p-4">
        <div class="text-xs font-semibold uppercase tracking-[0.26em] text-primary">Recommended specialist</div>
        <div class="mt-2 text-lg font-bold text-on-surface">${escapeHtml(result.recommendedSpecialist)}</div>
      </div>
      <div class="rounded-[1.5rem] bg-surface-container-high/80 p-4">
        <div class="text-xs font-semibold uppercase tracking-[0.26em] text-primary">Immediate advice</div>
        <ul class="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-on-surface-variant">
          ${result.immediateAdvice.map((tip) => `<li>${escapeHtml(tip)}</li>`).join('')}
        </ul>
      </div>
      <div class="rounded-[1.5rem] bg-surface-container-high/80 p-4">
        <div class="text-xs font-semibold uppercase tracking-[0.26em] text-primary">Follow-up question</div>
        <div class="mt-2 text-sm leading-6 text-on-surface-variant">${escapeHtml(result.followUpQuestion)}</div>
      </div>
    </div>
  `;
}

function renderRxHtml(result) {
  return result.medicines
    .map(
      (medicine) => `
        <article class="rounded-[1.5rem] bg-surface-container-high/80 p-4">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div class="text-xs font-semibold uppercase tracking-[0.26em] text-primary">Medicine</div>
              <h3 class="mt-1 font-headline text-xl font-bold text-on-surface">${escapeHtml(medicine.name)}</h3>
              <p class="mt-1 text-sm text-on-surface-variant">${escapeHtml(medicine.generic)}</p>
            </div>
            <div class="rounded-full bg-secondary/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.24em] text-secondary">Side effects</div>
          </div>
          <p class="mt-4 text-sm leading-6 text-on-surface-variant">${escapeHtml(medicine.purpose)}</p>
          <div class="mt-4 grid gap-3 sm:grid-cols-2">
            <div class="rounded-2xl bg-surface-container-low/70 p-3">
              <div class="text-[11px] uppercase tracking-[0.24em] text-on-surface-variant">How to take</div>
              <div class="mt-1 text-sm leading-6 text-on-surface">${escapeHtml(medicine.dosage)}</div>
            </div>
            <div class="rounded-2xl bg-surface-container-low/70 p-3">
              <div class="text-[11px] uppercase tracking-[0.24em] text-on-surface-variant">Warnings</div>
              <ul class="mt-1 list-disc space-y-1 pl-4 text-sm leading-6 text-on-surface">
                ${medicine.warnings.map((warning) => `<li>${escapeHtml(warning)}</li>`).join('')}
              </ul>
            </div>
          </div>
          <div class="mt-4 flex flex-wrap gap-2">
            ${medicine.sideEffects.map((effect) => `<span class="rounded-full bg-warn/15 px-3 py-1 text-xs font-semibold text-warn">${escapeHtml(effect)}</span>`).join('')}
          </div>
        </article>
      `
    )
    .join('');
}

function renderChatHtml(result, text) {
  return renderAiHtml(result, text);
}

function filterDoctors(query = {}) {
  const search = (query.search || '').toLowerCase().trim();
  const specialty = query.specialty || 'All';
  const city = query.city || 'All';
  const consultation = query.consultation || 'All';
  const featured = query.featured;

  return doctors
    .filter((doctor) => {
      const matchesSpecialty = specialty === 'All' || doctor.specialty === specialty;
      const matchesCity = city === 'All' || doctor.city === city;
      const matchesConsultation = consultation === 'All' || doctor.consultation.includes(consultation);
      const matchesFeatured = featured == null || String(doctor.featured) === String(featured);
      const searchable = `${doctor.name} ${doctor.specialty} ${doctor.city} ${doctor.summary} ${doctor.tags.join(' ')}`.toLowerCase();
      const matchesSearch = !search || searchable.includes(search);
      return matchesSpecialty && matchesCity && matchesConsultation && matchesFeatured && matchesSearch;
    })
    .sort((a, b) => {
      if (a.featured !== b.featured) {
        return a.featured ? -1 : 1;
      }
      return b.rating - a.rating;
    });
}

function buildSlots(doctorId) {
  const doctor = doctors.find((entry) => entry.id === doctorId);
  if (!doctor) {
    return [];
  }

  const baseSlots = ['09:00 AM', '10:30 AM', '01:15 PM', '02:45 PM', '04:00 PM', '05:30 PM'];
  return baseSlots.map((time, index) => ({
    date: index === 0 ? 'Today' : index === 1 ? 'Tomorrow' : `Day ${index + 1}`,
    time,
    available: time !== '05:30 PM' || doctor.featured
  }));
}

async function parseBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      const raw = Buffer.concat(chunks).toString('utf8');
      try {
        resolve(JSON.parse(raw));
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

async function openAiJson({ instructions, input, fallback }) {
  if (!OPENAI_API_KEY) {
    return fallback();
  }

  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENAI_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      instructions,
      input,
      text: {
        format: {
          type: 'json_object'
        }
      }
    })
  });

  if (!response.ok) {
    return fallback();
  }

  const data = await response.json();
  const outputText = data.output_text || '';
  if (!outputText) {
    return fallback();
  }

  try {
    return JSON.parse(outputText);
  } catch {
    return fallback();
  }
}

async function handleAiChat(payload) {
  const message = String(payload.message || payload.text || '').trim();
  const fallback = () => {
    const result = symptomFallback(message);
    return {
      ...result,
      html: renderChatHtml(result, message)
    };
  };

  const result = await openAiJson({
    instructions: [
      'You are MediQ, a healthcare triage assistant.',
      'Never diagnose definitively.',
      'If symptoms suggest emergency, set isEmergency to true and advise immediate emergency care.',
      'Return valid JSON with keys: isEmergency, possibleCauses, recommendedSpecialist, immediateAdvice, followUpQuestion.'
    ].join(' '),
    input: message || 'Welcome the user to MediQ and explain how the symptom checker works.',
    fallback
  });

  const normalized = normalizeSymptomResult(result, message);
  return {
    ...normalized,
    html: renderChatHtml(normalized, message)
  };
}

async function handleAiSymptomCheck(payload) {
  const message = String(payload.message || payload.text || '').trim();
  const fallback = () => symptomFallback(message);

  const result = await openAiJson({
    instructions: [
      'You are MediQ medical triage assistant.',
      'Always provide safe, non-diagnostic guidance.',
      'Return valid JSON with keys: isEmergency, possibleCauses, recommendedSpecialist, immediateAdvice, followUpQuestion.'
    ].join(' '),
    input: message,
    fallback
  });

  return normalizeSymptomResult(result, message);
}

async function handleAiRxExplain(payload) {
  const text = String(payload.text || payload.message || '').trim();
  const fallback = () => rxFallback(text);

  const result = await openAiJson({
    instructions: [
      'You are a pharmacist assistant for patients.',
      'Explain each medicine in simple language.',
      'Return valid JSON with key medicines, where each medicine has name, generic, purpose, dosage, warnings, and sideEffects arrays.'
    ].join(' '),
    input: text || 'Paracetamol, Ibuprofen, Cetirizine',
    fallback
  });

  const normalized = normalizeRxResult(result, text);
  return {
    ...normalized,
    html: renderRxHtml(normalized)
  };
}

async function handleAiRecommend(payload) {
  const specialty = String(payload.specialty || 'All');
  const city = String(payload.city || 'All');
  const search = String(payload.search || '');
  const limit = Number(payload.limit || 3);
  const matches = filterDoctors({ specialty, city, search }).slice(0, limit);

  return { doctors: matches, count: matches.length };
}

async function handleAppointmentCreate(payload) {
  const appointment = {
    id: appointments.length + 1,
    doctorId: Number(payload.doctorId),
    date: String(payload.date || ''),
    time: String(payload.time || ''),
    consultationType: String(payload.consultationType || 'Video'),
    reason: String(payload.reason || ''),
    createdAt: new Date().toISOString()
  };

  appointments.push(appointment);
  return appointment;
}

async function serveStatic(req, res, pathname) {
  const safePath = pathname === '/' ? '/index.html' : pathname;
  const target = path.normalize(path.join(ROOT, safePath));

  if (!target.startsWith(ROOT)) {
    sendText(res, 403, 'Forbidden');
    return true;
  }

  try {
    const data = await fsp.readFile(target);
    const ext = path.extname(target).toLowerCase();
    const types = {
      '.html': 'text/html; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.js': 'text/javascript; charset=utf-8',
      '.json': 'application/json; charset=utf-8',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.svg': 'image/svg+xml'
    };
    sendText(res, 200, data, types[ext] || 'application/octet-stream');
    return true;
  } catch {
    return false;
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const requestUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const { pathname, searchParams } = requestUrl;

    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
        'Content-Length': '0'
      });
      res.end();
      return;
    }

    if (req.method === 'GET' && pathname === '/api/health') {
      sendJson(res, 200, { ok: true, service: 'MediQ API' });
      return;
    }

    if (req.method === 'GET' && pathname === '/api/doctors') {
      sendJson(res, 200, {
        doctors: filterDoctors({
          specialty: searchParams.get('specialty') || 'All',
          city: searchParams.get('city') || 'All',
          consultation: searchParams.get('consultation') || 'All',
          search: searchParams.get('search') || '',
          featured: searchParams.has('featured') ? searchParams.get('featured') : null
        }),
        count: filterDoctors({
          specialty: searchParams.get('specialty') || 'All',
          city: searchParams.get('city') || 'All',
          consultation: searchParams.get('consultation') || 'All',
          search: searchParams.get('search') || '',
          featured: searchParams.has('featured') ? searchParams.get('featured') : null
        }).length
      });
      return;
    }

    if (req.method === 'GET' && pathname.startsWith('/api/doctors/')) {
      const parts = pathname.split('/').filter(Boolean);
      const doctorId = Number(parts[2]);
      const doctor = doctors.find((entry) => entry.id === doctorId);
      if (!doctor) {
        sendJson(res, 404, { error: 'Doctor not found' });
        return;
      }
      if (parts.length === 4 && parts[3] === 'slots') {
        sendJson(res, 200, { doctorId, slots: buildSlots(doctorId) });
        return;
      }
      sendJson(res, 200, doctor);
      return;
    }

    if (req.method === 'POST' && pathname === '/api/appointments') {
      const body = await parseBody(req);
      const appointment = await handleAppointmentCreate(body);
      sendJson(res, 201, {
        ok: true,
        appointment,
        message: 'Appointment request saved.'
      });
      return;
    }

    if (req.method === 'GET' && pathname === '/api/appointments') {
      sendJson(res, 200, { appointments });
      return;
    }

    if (req.method === 'POST' && pathname === '/api/ai/chat') {
      const body = await parseBody(req);
      const result = await handleAiChat(body);
      sendJson(res, 200, result);
      return;
    }

    if (req.method === 'POST' && pathname === '/api/ai/symptom-check') {
      const body = await parseBody(req);
      const result = await handleAiSymptomCheck(body);
      sendJson(res, 200, result);
      return;
    }

    if (req.method === 'POST' && pathname === '/api/ai/rx-explain') {
      const body = await parseBody(req);
      const result = await handleAiRxExplain(body);
      sendJson(res, 200, result);
      return;
    }

    if (req.method === 'POST' && pathname === '/api/ai/recommend') {
      const body = await parseBody(req);
      const result = await handleAiRecommend(body);
      sendJson(res, 200, result);
      return;
    }

    const served = await serveStatic(req, res, pathname);
    if (!served) {
      sendJson(res, 404, { error: 'Not found' });
    }
  } catch (error) {
    sendJson(res, 500, {
      error: 'Server error',
      message: error.message
    });
  }
});

server.listen(PORT, () => {
  console.log(`MediQ is live at http://localhost:${PORT}`);
});
