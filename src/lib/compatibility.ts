import type { SupportedLanguage } from "../types";

export type CompatibilityMode = "love" | "business" | "both";
export type ZodiacElement = "Fuego" | "Tierra" | "Aire" | "Agua";
export type ZodiacModality = "Cardinal" | "Fijo" | "Mutable";

export interface CompatibilityPersonInput {
  name: string;
  birthDate: string;
}

export interface CompatibilityZodiacMeta {
  index: number;
  id: string;
  nameEs: string;
  nameEn: string;
  symbol: string;
  element: ZodiacElement;
  modality: ZodiacModality;
  rulerEs: string;
  rulerEn: string;
}

export interface CompatibilityPersonSummary {
  name: string;
  birthDate: string;
  zodiac: CompatibilityZodiacMeta;
  lifePathNumber: number;
  expressionNumber: number;
}

export interface CompatibilityAspectSummary {
  angleDeg: number;
  nameEs: string;
  nameEn: string;
  natureEs: string;
  natureEn: string;
}

export interface CompatibilityScores {
  overall: number;
  emotionalAffinity: number;
  businessSynergy: number;
  communicationFlow: number;
}

export interface CompatibilityProfile {
  mode: CompatibilityMode;
  personA: CompatibilityPersonSummary;
  personB: CompatibilityPersonSummary;
  aspect: CompatibilityAspectSummary;
  elementPairKey: string;
  elementDynamicsEs: string;
  elementDynamicsEn: string;
  scores: CompatibilityScores;
}

export interface CompatibilityReading {
  headline: string;
  overallVerdict: string;
  loveDynamics: string;
  businessDynamics: string;
  strengths: string[];
  challenges: string[];
  sharedAdvice: string;
  ouijaAnchorPhrase: string;
  isAiEnhanced?: boolean;
}

export const COMPATIBILITY_ZODIAC: CompatibilityZodiacMeta[] = [
  { index: 0, id: "aries", nameEs: "Aries", nameEn: "Aries", symbol: "♈", element: "Fuego", modality: "Cardinal", rulerEs: "Marte", rulerEn: "Mars" },
  { index: 1, id: "tauro", nameEs: "Tauro", nameEn: "Taurus", symbol: "♉", element: "Tierra", modality: "Fijo", rulerEs: "Venus", rulerEn: "Venus" },
  { index: 2, id: "geminis", nameEs: "Géminis", nameEn: "Gemini", symbol: "♊", element: "Aire", modality: "Mutable", rulerEs: "Mercurio", rulerEn: "Mercury" },
  { index: 3, id: "cancer", nameEs: "Cáncer", nameEn: "Cancer", symbol: "♋", element: "Agua", modality: "Cardinal", rulerEs: "Luna", rulerEn: "Moon" },
  { index: 4, id: "leo", nameEs: "Leo", nameEn: "Leo", symbol: "♌", element: "Fuego", modality: "Fijo", rulerEs: "Sol", rulerEn: "Sun" },
  { index: 5, id: "virgo", nameEs: "Virgo", nameEn: "Virgo", symbol: "♍", element: "Tierra", modality: "Mutable", rulerEs: "Mercurio", rulerEn: "Mercury" },
  { index: 6, id: "libra", nameEs: "Libra", nameEn: "Libra", symbol: "♎", element: "Aire", modality: "Cardinal", rulerEs: "Venus", rulerEn: "Venus" },
  { index: 7, id: "escorpio", nameEs: "Escorpio", nameEn: "Scorpio", symbol: "♏", element: "Agua", modality: "Fijo", rulerEs: "Plutón", rulerEn: "Pluto" },
  { index: 8, id: "sagitario", nameEs: "Sagitario", nameEn: "Sagittarius", symbol: "♐", element: "Fuego", modality: "Mutable", rulerEs: "Júpiter", rulerEn: "Jupiter" },
  { index: 9, id: "capricornio", nameEs: "Capricornio", nameEn: "Capricorn", symbol: "♑", element: "Tierra", modality: "Cardinal", rulerEs: "Saturno", rulerEn: "Saturn" },
  { index: 10, id: "acuario", nameEs: "Acuario", nameEn: "Aquarius", symbol: "♒", element: "Aire", modality: "Fijo", rulerEs: "Urano", rulerEn: "Uranus" },
  { index: 11, id: "piscis", nameEs: "Piscis", nameEn: "Pisces", symbol: "♓", element: "Agua", modality: "Mutable", rulerEs: "Neptuno", rulerEn: "Neptune" },
];

export function isValidBirthDateString(birthDate: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate.trim())) return false;
  const [y, m, d] = birthDate.trim().split("-").map(Number);
  if (!y || m < 1 || m > 12 || d < 1 || d > 31) return false;
  const check = new Date(Date.UTC(y, m - 1, d));
  return (
    check.getUTCFullYear() === y &&
    check.getUTCMonth() === m - 1 &&
    check.getUTCDate() === d
  );
}

export function getZodiacFromBirthDate(birthDate: string): CompatibilityZodiacMeta {
  const parts = birthDate.trim().split("-");
  const month = Number(parts[1]) || 1;
  const day = Number(parts[2]) || 1;
  const md = month * 100 + day;

  if (md >= 321 && md <= 419) return COMPATIBILITY_ZODIAC[0]; // Aries
  if (md >= 420 && md <= 520) return COMPATIBILITY_ZODIAC[1]; // Tauro
  if (md >= 521 && md <= 620) return COMPATIBILITY_ZODIAC[2]; // Géminis
  if (md >= 621 && md <= 722) return COMPATIBILITY_ZODIAC[3]; // Cáncer
  if (md >= 723 && md <= 822) return COMPATIBILITY_ZODIAC[4]; // Leo
  if (md >= 823 && md <= 922) return COMPATIBILITY_ZODIAC[5]; // Virgo
  if (md >= 923 && md <= 1022) return COMPATIBILITY_ZODIAC[6]; // Libra
  if (md >= 1023 && md <= 1121) return COMPATIBILITY_ZODIAC[7]; // Escorpio
  if (md >= 1122 && md <= 1221) return COMPATIBILITY_ZODIAC[8]; // Sagitario
  if (md >= 1222 || md <= 119) return COMPATIBILITY_ZODIAC[9]; // Capricornio
  if (md >= 120 && md <= 218) return COMPATIBILITY_ZODIAC[10]; // Acuario
  return COMPATIBILITY_ZODIAC[11]; // Piscis
}

function reduceMasterNumber(value: number): number {
  let n = Math.abs(Math.trunc(value));
  while (n > 9 && n !== 11 && n !== 22 && n !== 33) {
    n = String(n)
      .split("")
      .reduce((acc, ch) => acc + Number(ch), 0);
  }
  return n === 0 ? 1 : n;
}

export function computeLifePathNumber(birthDate: string): number {
  const digits = birthDate.replace(/\D/g, "");
  if (!digits) return 1;
  const sum = digits.split("").reduce((acc, ch) => acc + Number(ch), 0);
  return reduceMasterNumber(sum);
}

const PYTHAGOREAN_MAP: Record<string, number> = {
  a: 1, j: 1, s: 1,
  b: 2, k: 2, t: 2,
  c: 3, l: 3, u: 3,
  d: 4, m: 4, v: 4,
  e: 5, n: 5, w: 5,
  f: 6, o: 6, x: 6,
  g: 7, p: 7, y: 7,
  h: 8, q: 8, z: 8,
  i: 9, r: 9,
};

export function computeExpressionNumber(name: string): number {
  const clean = (name || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z]/g, "");
  if (!clean) return 1;
  let total = 0;
  for (const ch of clean) {
    total += PYTHAGOREAN_MAP[ch] || 0;
  }
  return reduceMasterNumber(total);
}

function computeAspect(indexA: number, indexB: number): CompatibilityAspectSummary {
  const diffSteps = Math.min(
    Math.abs(indexA - indexB),
    12 - Math.abs(indexA - indexB)
  );
  const angleDeg = diffSteps * 30;

  switch (angleDeg) {
    case 0:
      return {
        angleDeg: 0,
        nameEs: "Conjunción (0°)",
        nameEn: "Conjunction (0°)",
        natureEs: "Fusión especular de propósitos",
        natureEn: "Mirror fusion of purpose",
      };
    case 30:
      return {
        angleDeg: 30,
        nameEs: "Semisextil (30°)",
        nameEn: "Semisextile (30°)",
        natureEs: "Ajuste creativo y aprendizaje mutuo",
        natureEn: "Creative adjustment & mutual learning",
      };
    case 60:
      return {
        angleDeg: 60,
        nameEs: "Sextil (60°)",
        nameEn: "Sextile (60°)",
        natureEs: "Fluidez constructiva y cooperación",
        natureEn: "Constructive flow & cooperation",
      };
    case 90:
      return {
        angleDeg: 90,
        nameEs: "Cuadratura (90°)",
        nameEn: "Square (90°)",
        natureEs: "Tensión magnética que impulsa acción",
        natureEn: "Magnetic friction driving action",
      };
    case 120:
      return {
        angleDeg: 120,
        nameEs: "Trígono (120°)",
        nameEn: "Trine (120°)",
        natureEs: "Armonía natural de mismo elemento",
        natureEn: "Natural elemental harmony",
      };
    case 150:
      return {
        angleDeg: 150,
        nameEs: "Quincuncio (150°)",
        nameEn: "Quincunx (150°)",
        natureEs: "Alquimia de miradas distintas",
        natureEn: "Alchemy of distinct perspectives",
      };
    case 180:
    default:
      return {
        angleDeg: 180,
        nameEs: "Oposición (180°)",
        nameEn: "Opposition (180°)",
        natureEs: "Polaridad magnética complementaria",
        natureEn: "Complementary magnetic polarity",
      };
  }
}

interface ElementPairScore {
  emotional: number;
  business: number;
  communication: number;
  es: string;
  en: string;
}

const ELEMENT_PAIR_TABLE: Record<string, ElementPairScore> = {
  "Fuego+Fuego": {
    emotional: 84,
    business: 78,
    communication: 76,
    es: "Fuego + Fuego: impulso apasionado, visión ambiciosa y liderazgo compartido que necesita acuerdos de turno para evitar choques de ego.",
    en: "Fire + Fire: passionate drive, bold vision, and shared leadership that thrives when clear roles prevent ego clashes.",
  },
  "Aire+Fuego": {
    emotional: 86,
    business: 85,
    communication: 92,
    es: "Fuego + Aire: el aire aviva la llama creativa; diálogo ágil, entusiasmo contagioso y enorme potencial para proyectos innovadores.",
    en: "Fire + Air: air feeds the creative flame; lively dialogue, contagious momentum, and strong potential for innovative ventures.",
  },
  "Agua+Fuego": {
    emotional: 79,
    business: 66,
    communication: 68,
    es: "Fuego + Agua: atracción intensa entre pasión y sensibilidad; fascinante en lo afectivo, exige pactos claros al gestionar decisiones prácticas.",
    en: "Fire + Water: intense chemistry between passion and sensitivity; magnetic romantically, requiring clear structure in practical ventures.",
  },
  "Fuego+Tierra": {
    emotional: 71,
    business: 86,
    communication: 74,
    es: "Fuego + Tierra: chispa visionaria unida a ejecución concreta; alianza poderosa en sociedades cuando la paciencia equilibra la urgencia.",
    en: "Fire + Earth: visionary spark paired with grounded execution; a potent business alliance when patience balances urgency.",
  },
  "Tierra+Tierra": {
    emotional: 78,
    business: 92,
    communication: 82,
    es: "Tierra + Tierra: lealtad serena, solidez patrimonial y construcción duradera paso a paso, tanto en el hogar como en empresas.",
    en: "Earth + Earth: steady loyalty, material reliability, and enduring step-by-step building in both home and business.",
  },
  "Agua+Tierra": {
    emotional: 89,
    business: 88,
    communication: 83,
    es: "Tierra + Agua: fertilidad emocional y contención mutua; intuición que guía y estructura que protege, ideal para vínculos estables y sociedades confiables.",
    en: "Earth + Water: fertile emotional care and mutual stability; intuition paired with steady protection for lasting love and trusted ventures.",
  },
  "Aire+Tierra": {
    emotional: 67,
    business: 81,
    communication: 75,
    es: "Tierra + Aire: estrategia intelectual combinada con pragmatismo; crece cuando las ideas se traducen en metas medibles.",
    en: "Earth + Air: strategic intellect combined with pragmatism; flourishes when ideas translate into measurable milestones.",
  },
  "Aire+Aire": {
    emotional: 77,
    business: 82,
    communication: 94,
    es: "Aire + Aire: afinidad mental brillante, intercambio constante de ideas y respeto por la autonomía personal.",
    en: "Air + Air: brilliant mental rapport, constant exchange of ideas, and mutual respect for personal autonomy.",
  },
  "Agua+Aire": {
    emotional: 74,
    business: 72,
    communication: 77,
    es: "Aire + Agua: diálogo entre razón y sentimiento; enseña a escuchar tanto las palabras como los silencios emocionales.",
    en: "Air + Water: bridge between intellect and feeling; teaches attentiveness to both spoken clarity and emotional nuance.",
  },
  "Agua+Agua": {
    emotional: 92,
    business: 73,
    communication: 80,
    es: "Agua + Agua: empatía profunda casi telepática y entrega afectiva; en sociedad conviene fijar límites financieros objetivos.",
    en: "Water + Water: deep, almost telepathic empathy and devotion; in partnerships, objective boundaries keep plans grounded.",
  },
};

function clampScore(v: number): number {
  return Math.max(38, Math.min(98, Math.round(v)));
}

function getNumerologyDelta(lpA: number, lpB: number, expA: number, expB: number) {
  const baseA = lpA > 9 ? (lpA === 11 ? 2 : lpA === 22 ? 4 : 6) : lpA;
  const baseB = lpB > 9 ? (lpB === 11 ? 2 : lpB === 22 ? 4 : 6) : lpB;
  const pair = [baseA, baseB].sort((x, y) => x - y).join("-");

  let emoMod = 0;
  let bizMod = 0;
  let commMod = 0;

  // Classic Pythagorean affinity & business pairings
  if (["1-3", "1-5", "2-6", "3-5", "3-9", "6-9"].includes(pair)) {
    emoMod += 6;
    commMod += 5;
  }
  if (["1-8", "2-4", "4-8", "1-4", "5-8", "2-8"].includes(pair)) {
    bizMod += 7;
    commMod += 3;
  }
  if (["2-7", "4-7", "7-9", "5-7"].includes(pair)) {
    commMod += 4;
    emoMod += 2;
  }
  if (baseA === baseB) {
    emoMod += 3;
    bizMod += 2;
  }
  if (["1-1", "4-5", "7-8"].includes(pair)) {
    bizMod += 2;
    emoMod -= 2;
  }

  // Master number resonance
  if (lpA >= 11 || lpB >= 11) {
    emoMod += 2;
    bizMod += 2;
  }

  // Expression harmony
  const expDiff = Math.abs((expA % 9 || 9) - (expB % 9 || 9));
  if (expDiff === 0 || expDiff === 3 || expDiff === 6) {
    commMod += 4;
  } else if (expDiff === 1 || expDiff === 8) {
    commMod -= 2;
  }

  return { emoMod, bizMod, commMod };
}

export function calculateCompatibilityProfile(
  personAInput: CompatibilityPersonInput,
  personBInput: CompatibilityPersonInput,
  mode: CompatibilityMode = "both"
): CompatibilityProfile {
  const nameA = personAInput.name.trim() || "Persona 1";
  const nameB = personBInput.name.trim() || "Persona 2";
  const dateA = personAInput.birthDate.trim();
  const dateB = personBInput.birthDate.trim();

  const zodiacA = getZodiacFromBirthDate(dateA);
  const zodiacB = getZodiacFromBirthDate(dateB);
  const lpA = computeLifePathNumber(dateA);
  const lpB = computeLifePathNumber(dateB);
  const expA = computeExpressionNumber(nameA);
  const expB = computeExpressionNumber(nameB);

  const aspect = computeAspect(zodiacA.index, zodiacB.index);
  const pairKey = [zodiacA.element, zodiacB.element].sort().join("+");
  const elemMeta = ELEMENT_PAIR_TABLE[pairKey] || ELEMENT_PAIR_TABLE["Aire+Fuego"];

  // Aspect modifiers
  let aspectEmo = 0;
  let aspectBiz = 0;
  let aspectComm = 0;
  if (aspect.angleDeg === 120 || aspect.angleDeg === 60) {
    aspectEmo += 5;
    aspectBiz += 5;
    aspectComm += 6;
  } else if (aspect.angleDeg === 0) {
    aspectEmo += 4;
    aspectBiz += 3;
    aspectComm += 4;
  } else if (aspect.angleDeg === 180) {
    aspectEmo += 4;
    aspectBiz += 2;
    aspectComm -= 2;
  } else if (aspect.angleDeg === 90) {
    aspectEmo -= 2;
    aspectBiz += 3;
    aspectComm -= 4;
  } else if (aspect.angleDeg === 150) {
    aspectEmo -= 3;
    aspectBiz -= 1;
    aspectComm -= 2;
  }

  // Modality business boost when Cardinal meets Fixed or Mutable
  if (zodiacA.modality !== zodiacB.modality) {
    aspectBiz += 3;
  }

  const numDelta = getNumerologyDelta(lpA, lpB, expA, expB);

  const emotionalAffinity = clampScore(elemMeta.emotional + aspectEmo + numDelta.emoMod);
  const businessSynergy = clampScore(elemMeta.business + aspectBiz + numDelta.bizMod);
  const communicationFlow = clampScore(elemMeta.communication + aspectComm + numDelta.commMod);

  const overall =
    mode === "love"
      ? clampScore(emotionalAffinity * 0.55 + communicationFlow * 0.3 + businessSynergy * 0.15)
      : mode === "business"
      ? clampScore(businessSynergy * 0.55 + communicationFlow * 0.3 + emotionalAffinity * 0.15)
      : clampScore(emotionalAffinity * 0.38 + businessSynergy * 0.38 + communicationFlow * 0.24);

  return {
    mode,
    personA: {
      name: nameA,
      birthDate: dateA,
      zodiac: zodiacA,
      lifePathNumber: lpA,
      expressionNumber: expA,
    },
    personB: {
      name: nameB,
      birthDate: dateB,
      zodiac: zodiacB,
      lifePathNumber: lpB,
      expressionNumber: expB,
    },
    aspect,
    elementPairKey: pairKey,
    elementDynamicsEs: elemMeta.es,
    elementDynamicsEn: elemMeta.en,
    scores: {
      overall,
      emotionalAffinity,
      businessSynergy,
      communicationFlow,
    },
  };
}

export function getElementLabel(element: ZodiacElement, lang: SupportedLanguage): string {
  const map: Record<ZodiacElement, Record<SupportedLanguage, string>> = {
    Fuego: { es: "Fuego", en: "Fire", pt: "Fogo", fr: "Feu", it: "Fuoco", de: "Feuer" },
    Tierra: { es: "Tierra", en: "Earth", pt: "Terra", fr: "Terre", it: "Terra", de: "Erde" },
    Aire: { es: "Aire", en: "Air", pt: "Ar", fr: "Air", it: "Aria", de: "Luft" },
    Agua: { es: "Agua", en: "Water", pt: "Água", fr: "Eau", it: "Acqua", de: "Wasser" },
  };
  return map[element]?.[lang] || element;
}

export function buildLocalCompatibilityReading(
  profile: CompatibilityProfile,
  contextNote = "",
  language: SupportedLanguage = "es"
): CompatibilityReading {
  const { personA, personB, aspect, scores, mode } = profile;
  const zA = language === "en" ? personA.zodiac.nameEn : personA.zodiac.nameEs;
  const zB = language === "en" ? personB.zodiac.nameEn : personB.zodiac.nameEs;
  const aspectLabel = language === "en" ? aspect.nameEn : aspect.nameEs;
  const elemA = getElementLabel(personA.zodiac.element, language);
  const elemB = getElementLabel(personB.zodiac.element, language);
  const noteFragment = contextNote.trim() ? ` (${contextNote.trim().slice(0, 80)})` : "";

  if (language === "en") {
    return {
      headline: `${personA.name} (${zA}) & ${personB.name} (${zB}) — ${aspectLabel}`,
      overallVerdict: `Your ${mode === "love" ? "romantic" : mode === "business" ? "partnership" : "love & business"} resonance reaches ${scores.overall}% under a ${aspectLabel}. ${profile.elementDynamicsEn}${noteFragment}`,
      loveDynamics: `Emotionally (${scores.emotionalAffinity}%), ${elemA} meets ${elemB} with Life Paths ${personA.lifePathNumber} and ${personB.lifePathNumber}. Attraction grows when vulnerability and mutual timing are honored.`,
      businessDynamics: `In shared ventures (${scores.businessSynergy}%), ${personA.name} (Expression ${personA.expressionNumber}) and ${personB.name} (Expression ${personB.expressionNumber}) combine complementary instincts when responsibilities and finances are written clearly.`,
      strengths: [
        `${aspect.natureEn} creates a recognizable bond from the first conversations.`,
        `Numerological bridge between Life Path ${personA.lifePathNumber} and ${personB.lifePathNumber} balances vision with execution.`,
        `Communication flow at ${scores.communicationFlow}% supports honest course-correction.`,
      ],
      challenges: [
        `Avoid leaving unspoken expectations around commitment, pace, or resource allocation.`,
        `When stressed, ${zA} (${personA.zodiac.modality}) and ${zB} (${personB.zodiac.modality}) react at different speeds; pause before deciding.`,
      ],
      sharedAdvice: `Define one clear shared goal this month and review agreements openly with calm curiosity rather than assumptions.`,
      ouijaAnchorPhrase: `ALMA ${scores.overall}`,
      isAiEnhanced: false,
    };
  }

  if (language === "pt") {
    return {
      headline: `${personA.name} (${zA}) & ${personB.name} (${zB}) — ${aspect.nameEs}`,
      overallVerdict: `A ressonância entre vocês alcança ${scores.overall}% sob um aspecto de ${aspect.nameEs}. ${elemA} encontra ${elemB}, unindo os Caminhos de Vida ${personA.lifePathNumber} e ${personB.lifePathNumber}.${noteFragment}`,
      loveDynamics: `No campo amoroso (${scores.emotionalAffinity}%), a química cresce quando ambos respeitam seus ritmos afetivos e transformam diferenças em complemento.`,
      businessDynamics: `No plano societário (${scores.businessSynergy}%), os números de Expressão ${personA.expressionNumber} e ${personB.expressionNumber} favorecem alianças produtivas com metas, papéis e acordos claros por escrito.`,
      strengths: [
        `Afinidade reconhecível entre ${zA} e ${zB} com fluxo comunicativo de ${scores.communicationFlow}%.`,
        `Complementaridade entre os Caminhos de Vida ${personA.lifePathNumber} e ${personB.lifePathNumber}.`,
        `Capacidade real de sustentar projetos ou vínculos de médio e longo prazo.`,
      ],
      challenges: [
        `Evitar suposições silenciosas sobre tempos, prioridades afetivas ou divisão de tarefas.`,
        `Cuidar da impaciência em momentos de pressão antes de tomar decisões definitivas.`,
      ],
      sharedAdvice: `Estabeleçam um objetivo comum concreto e alinhem expectativas com transparência e escuta ativa.`,
      ouijaAnchorPhrase: `ALIANCA ${scores.overall}`,
      isAiEnhanced: false,
    };
  }

  if (language === "fr") {
    return {
      headline: `${personA.name} (${zA}) & ${personB.name} (${zB}) — ${aspect.nameEs}`,
      overallVerdict: `Votre résonance atteint ${scores.overall}% sous un aspect de ${aspect.nameEs}. ${elemA} rencontre ${elemB}, reliant les Chemins de Vie ${personA.lifePathNumber} et ${personB.lifePathNumber}.${noteFragment}`,
      loveDynamics: `Sur le plan amoureux (${scores.emotionalAffinity}%), l'attirance se renforce lorsque chacun respecte la sensibilité et le rythme de l'autre.`,
      businessDynamics: `En partenariat professionnel (${scores.businessSynergy}%), les nombres d'Expression ${personA.expressionNumber} et ${personB.expressionNumber} favorisent des accords solides si les rôles sont définis clairement.`,
      strengths: [
        `Lien magnétique entre ${zA} et ${zB} avec une communication évaluée à ${scores.communicationFlow}%.`,
        `Synergie entre les Chemins de Vie ${personA.lifePathNumber} et ${personB.lifePathNumber}.`,
        `Potentiel concret pour bâtir ensemble dans la durée.`,
      ],
      challenges: [
        `Ne pas laisser d'attentes implicites sur l'engagement ou le partage des responsabilités.`,
        `Apaiser les réactions impulsives lors des désaccords passagers.`,
      ],
      sharedAdvice: `Fixez un cap commun clair et privilégiez le dialogue direct plutôt que les non-dits.`,
      ouijaAnchorPhrase: `HARMONIE ${scores.overall}`,
      isAiEnhanced: false,
    };
  }

  if (language === "it") {
    return {
      headline: `${personA.name} (${zA}) & ${personB.name} (${zB}) — ${aspect.nameEs}`,
      overallVerdict: `La vostra risonanza raggiunge il ${scores.overall}% sotto un aspetto di ${aspect.nameEs}. ${elemA} incontra ${elemB}, unendo i Percorsi di Vita ${personA.lifePathNumber} e ${personB.lifePathNumber}.${noteFragment}`,
      loveDynamics: `Sul piano amoroso (${scores.emotionalAffinity}%), l'intesa cresce quando vulnerabilità, ascolto e tempi emotivi vengono rispettati.`,
      businessDynamics: `In ambito societario (${scores.businessSynergy}%), i numeri di Espressione ${personA.expressionNumber} e ${personB.expressionNumber} sostengono collaborazioni efficaci con ruoli e accordi chiari.`,
      strengths: [
        `Intesa riconoscibile tra ${zA} e ${zB} con flusso comunicativo del ${scores.communicationFlow}%.`,
        `Complementarità tra i Percorsi di Vita ${personA.lifePathNumber} e ${personB.lifePathNumber}.`,
        `Buona tenuta per progetti condivisi nel tempo.`,
      ],
      challenges: [
        `Evitare aspettative non dette su tempi, impegni o gestione delle risorse.`,
        `Gestire con calma le differenze di reazione nei momenti di pressione.`,
      ],
      sharedAdvice: `Definite un obiettivo comune concreto questo mese e confrontatevi con chiarezza e fiducia reciproca.`,
      ouijaAnchorPhrase: `UNIONE ${scores.overall}`,
      isAiEnhanced: false,
    };
  }

  if (language === "de") {
    return {
      headline: `${personA.name} (${zA}) & ${personB.name} (${zB}) — ${aspect.nameEs}`,
      overallVerdict: `Eure Resonanz erreicht ${scores.overall}% unter einem ${aspect.nameEs}. ${elemA} trifft auf ${elemB} und verbindet die Lebenswege ${personA.lifePathNumber} und ${personB.lifePathNumber}.${noteFragment}`,
      loveDynamics: `In der Liebe (${scores.emotionalAffinity}%) wächst die Anziehung, wenn Gefühle offen geteilt und unterschiedliche Tempi geachtet werden.`,
      businessDynamics: `Geschäftlich (${scores.businessSynergy}%) ergänzen sich eure Ausdruckszahlen ${personA.expressionNumber} und ${personB.expressionNumber} besonders gut bei klar definierten Rollen und Verträgen.`,
      strengths: [
        `Spürbare Verbindung zwischen ${zA} und ${zB} mit ${scores.communicationFlow}% Kommunikationsfluss.`,
        `Ausgleich zwischen den Lebenswegen ${personA.lifePathNumber} und ${personB.lifePathNumber}.`,
        `Tragfähige Basis für gemeinsame Vorhaben.`,
      ],
      challenges: [
        `Unausgesprochene Erwartungen an Verbindlichkeit oder Verantwortung frühzeitig klären.`,
        `Bei Stress unterschiedliche Reaktionsgeschwindigkeiten bewusst abfedern.`,
      ],
      sharedAdvice: `Setzt euch ein klares gemeinsames Monatsziel und haltet Absprachen transparent.`,
      ouijaAnchorPhrase: `EINKLANG ${scores.overall}`,
      isAiEnhanced: false,
    };
  }

  // Default Español
  return {
    headline: `${personA.name} (${zA}) y ${personB.name} (${zB}) — ${aspect.nameEs}`,
    overallVerdict: `La sintonía ${mode === "love" ? "amorosa" : mode === "business" ? "societaria" : "amorosa y societaria"} alcanza un ${scores.overall}% bajo un aspecto de ${aspect.nameEs}. ${profile.elementDynamicsEs}${noteFragment}`,
    loveDynamics: `En el plano afectivo (${scores.emotionalAffinity}%), ${elemA} y ${elemB} cruzan los Senderos de Vida ${personA.lifePathNumber} y ${personB.lifePathNumber}. La atracción y el cuidado mutuo florecen cuando ambos validan sus tiempos emocionales sin presiones.`,
    businessDynamics: `En acuerdos y sociedades (${scores.businessSynergy}%), la Expresión ${personA.expressionNumber} de ${personA.name} y la Expresión ${personB.expressionNumber} de ${personB.name} rinden al máximo cuando delimitan funciones, aportes y criterios de decisión desde el inicio.`,
    strengths: [
      `${aspect.natureEs} que facilita entender qué aporta cada uno al vínculo.`,
      `Puente numerológico entre el Sendero ${personA.lifePathNumber} y el Sendero ${personB.lifePathNumber} para sostener metas reales.`,
      `Flujo de comunicación del ${scores.communicationFlow}% propicio para negociar con franqueza.`,
    ],
    challenges: [
      `Evitar dar por sentados acuerdos afectivos, tiempos de respuesta o reparto de responsabilidades.`,
      `Cuando hay tensión, ${zA} (${personA.zodiac.modality}) y ${zB} (${personB.zodiac.modality}) procesan a distinto ritmo; conviene conversar en frío.`,
    ],
    sharedAdvice: `Acuerden un objetivo concreto para los próximos 30 días y revisen las expectativas de ambos con claridad, afecto y reglas simples.`,
    ouijaAnchorPhrase: `VINCULO ${scores.overall}`,
    isAiEnhanced: false,
  };
}

export function buildCompatibilitySpokenScript(
  profile: CompatibilityProfile,
  reading: CompatibilityReading,
  language: SupportedLanguage = "es"
): string {
  if (language === "en") {
    return `${reading.headline}. Overall compatibility: ${profile.scores.overall} percent. ${reading.overallVerdict} Love dynamics: ${reading.loveDynamics} Partnership synergy: ${reading.businessDynamics} Shared advice: ${reading.sharedAdvice}`;
  }
  if (language === "pt") {
    return `${reading.headline}. Compatibilidade geral: ${profile.scores.overall} por cento. ${reading.overallVerdict} No amor: ${reading.loveDynamics} Em sociedade: ${reading.businessDynamics} Conselho: ${reading.sharedAdvice}`;
  }
  if (language === "fr") {
    return `${reading.headline}. Compatibilité globale : ${profile.scores.overall} pour cent. ${reading.overallVerdict} Amour : ${reading.loveDynamics} Partenariat : ${reading.businessDynamics} Conseil : ${reading.sharedAdvice}`;
  }
  if (language === "it") {
    return `${reading.headline}. Compatibilità complessiva: ${profile.scores.overall} percento. ${reading.overallVerdict} Amore: ${reading.loveDynamics} Società: ${reading.businessDynamics} Consiglio: ${reading.sharedAdvice}`;
  }
  if (language === "de") {
    return `${reading.headline}. Gesamtkompatibilität: ${profile.scores.overall} Prozent. ${reading.overallVerdict} Liebe: ${reading.loveDynamics} Partnerschaft: ${reading.businessDynamics} Rat: ${reading.sharedAdvice}`;
  }
  return `${reading.headline}. Compatibilidad general: ${profile.scores.overall} por ciento. ${reading.overallVerdict} En el amor: ${reading.loveDynamics} En sociedad y proyectos: ${reading.businessDynamics} Consejo compartido: ${reading.sharedAdvice}`;
}
