import React, { useState, useEffect, useCallback } from "react";
import {
  HeartHandshake,
  Heart,
  Briefcase,
  Sparkles,
  Volume2,
  Square,
  Share2,
  Check,
  Download,
  RotateCcw,
  Compass,
  Lock,
  RefreshCw,
  ArrowRight,
  User,
  Calendar,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import type { SupportedLanguage } from "../types";
import {
  type CompatibilityMode,
  type CompatibilityProfile,
  type CompatibilityReading,
  calculateCompatibilityProfile,
  buildLocalCompatibilityReading,
  buildCompatibilitySpokenScript,
  getElementLabel,
  isValidBirthDateString,
} from "../lib/compatibility";
import { audio } from "../lib/audio";
import { triggerHaptic, HAPTIC_PATTERNS } from "../lib/haptics";
import { copyMysticShareText, downloadParchmentImage } from "../lib/parchmentExport";
import { getAdminAuthHeaders, isAdminSession } from "../lib/adminTracking";
import { recordConsultationHappened, notifyConsultationRecorded } from "../lib/monetization";

export const COMPATIBILITY_STORAGE_KEY = "ouija_compatibility_saved_v1";

interface CompatibilityPanelProps {
  onSendToOuija?: (query: string) => void;
  isPaywallEnabled?: boolean;
  freeLimit?: number;
  remainingFree?: number;
  isPassUnlocked?: boolean;
  isCreatorUnlimited?: boolean;
  onOpenPaywall?: () => void;
  onConsumeFreeConsultation?: () => void;
}

interface CompatibilityCopy {
  kicker: string;
  title: string;
  subtitle: string;
  modeLove: string;
  modeBusiness: string;
  modeBoth: string;
  personALabel: string;
  personBLabel: string;
  nameLabel: string;
  birthDateLabel: string;
  namePlaceholderA: string;
  namePlaceholderB: string;
  contextLabel: string;
  contextPlaceholder: string;
  submitBtn: string;
  calculatingBtn: string;
  unlockBtn: string;
  quotaLabel: string;
  resetBtn: string;
  speakBtn: string;
  stopSpeakBtn: string;
  copyBtn: string;
  copiedBtn: string;
  downloadBtn: string;
  askOuijaBtn: string;
  overallLabel: string;
  emotionalMeter: string;
  businessMeter: string;
  communicationMeter: string;
  lifePathLabel: string;
  expressionLabel: string;
  aspectLabel: string;
  verdictTitle: string;
  loveTitle: string;
  businessTitle: string;
  strengthsTitle: string;
  challengesTitle: string;
  adviceTitle: string;
  emptyTitle: string;
  emptyDesc: string;
  validationErr: string;
}

const COPY: Record<SupportedLanguage, CompatibilityCopy> = {
  es: {
    kicker: "Sinastría Astral & Numerología Vincular",
    title: "Compatibilidad Amorosa y Societaria",
    subtitle:
      "Compara signos solares, elementos, aspectos zodiacales y numerología pitagórica para medir la sintonía afectiva, la química y la solidez en sociedades o proyectos compartidos.",
    modeLove: "Compatibilidad Amorosa",
    modeBusiness: "Compatibilidad Societaria",
    modeBoth: "Amor y Sociedad",
    personALabel: "Primera Persona",
    personBLabel: "Segunda Persona",
    nameLabel: "Nombre completo",
    birthDateLabel: "Fecha de nacimiento",
    namePlaceholderA: "Ej. Valeria Morales",
    namePlaceholderB: "Ej. Martín Cabrera",
    contextLabel: "Intención o consulta puntual (opcional)",
    contextPlaceholder:
      "Ej. Queremos saber si somos compatibles como pareja o para abrir un emprendimiento juntos...",
    submitBtn: "Analizar Compatibilidad",
    calculatingBtn: "Calculando sinastría y vibración...",
    unlockBtn: "Desbloquear Consultas Ilimitadas",
    quotaLabel: "estudios gratis",
    resetBtn: "Nueva comparación",
    speakBtn: "Escuchar lectura",
    stopSpeakBtn: "Detener voz",
    copyBtn: "Copiar síntesis",
    copiedBtn: "Copiado",
    downloadBtn: "Guardar imagen",
    askOuijaBtn: "Consultar en la Ouija",
    overallLabel: "Afinidad Global",
    emotionalMeter: "Sintonía Amorosa y Emocional",
    businessMeter: "Sinergia Societaria y Negocios",
    communicationMeter: "Fluidez y Acuerdos",
    lifePathLabel: "Sendero",
    expressionLabel: "Expresión",
    aspectLabel: "Aspecto",
    verdictTitle: "Diagnóstico del Vínculo",
    loveTitle: "Dinámica Amorosa y Afectiva",
    businessTitle: "Dinámica Societaria y de Negocios",
    strengthsTitle: "Fortalezas Clave",
    challengesTitle: "Desafíos a Cuidar",
    adviceTitle: "Acuerdo Práctico Recomendado",
    emptyTitle: "Ingresa ambos nombres y fechas para revelar la sinastría",
    emptyDesc:
      "Calcularemos al instante el ángulo zodiacal, equilibrio elemental, Sendero de Vida y lectura personalizada para amor o sociedad.",
    validationErr: "Ingresa el nombre y una fecha de nacimiento válida para ambas personas.",
  },
  en: {
    kicker: "Astral Synastry & Relational Numerology",
    title: "Love & Business Compatibility",
    subtitle:
      "Compare sun signs, elements, zodiac aspects, and Pythagorean numerology to measure romantic chemistry and business partnership synergy.",
    modeLove: "Love Match",
    modeBusiness: "Business Partnership",
    modeBoth: "Love & Business",
    personALabel: "First Person",
    personBLabel: "Second Person",
    nameLabel: "Full name",
    birthDateLabel: "Birth date",
    namePlaceholderA: "e.g. Claire Bennett",
    namePlaceholderB: "e.g. Julian Carter",
    contextLabel: "Context or specific question (optional)",
    contextPlaceholder:
      "e.g. Evaluating romantic compatibility or launching a joint venture together...",
    submitBtn: "Analyze Compatibility",
    calculatingBtn: "Calculating synastry & vibration...",
    unlockBtn: "Unlock Unlimited Readings",
    quotaLabel: "free studies",
    resetBtn: "New comparison",
    speakBtn: "Listen",
    stopSpeakBtn: "Stop voice",
    copyBtn: "Copy summary",
    copiedBtn: "Copied",
    downloadBtn: "Save image",
    askOuijaBtn: "Ask the Ouija",
    overallLabel: "Overall Resonance",
    emotionalMeter: "Love & Emotional Affinity",
    businessMeter: "Business & Partnership Synergy",
    communicationMeter: "Communication & Agreements",
    lifePathLabel: "Life Path",
    expressionLabel: "Expression",
    aspectLabel: "Aspect",
    verdictTitle: "Bond Overview",
    loveTitle: "Love & Emotional Dynamics",
    businessTitle: "Business & Partnership Dynamics",
    strengthsTitle: "Core Strengths",
    challengesTitle: "Points to Watch",
    adviceTitle: "Shared Practical Advice",
    emptyTitle: "Enter both names and birth dates to unveil synastry",
    emptyDesc:
      "We calculate zodiac aspect angles, elemental balance, Life Paths, and tailored guidance for love or partnership.",
    validationErr: "Please enter a valid name and birth date for both people.",
  },
  pt: {
    kicker: "Sinastria Astral & Numerologia Vincular",
    title: "Compatibilidade Amorosa e Societária",
    subtitle:
      "Compare signos solares, elementos, aspectos zodiacais e numerologia para avaliar química afetiva e solidez em sociedades comerciais.",
    modeLove: "Amorosa",
    modeBusiness: "Societária",
    modeBoth: "Amor e Sociedade",
    personALabel: "Primeira Pessoa",
    personBLabel: "Segunda Pessoa",
    nameLabel: "Nome completo",
    birthDateLabel: "Data de nascimento",
    namePlaceholderA: "Ex. Sofia Ribeiro",
    namePlaceholderB: "Ex. Lucas Almeida",
    contextLabel: "Intenção ou dúvida específica (opcional)",
    contextPlaceholder: "Ex. Queremos avaliar uma relação amorosa ou abrir um negócio juntos...",
    submitBtn: "Analisar Compatibilidade",
    calculatingBtn: "Calculando sinastria...",
    unlockBtn: "Desbloquear Consultas Ilimitadas",
    quotaLabel: "estudos grátis",
    resetBtn: "Nova comparação",
    speakBtn: "Ouvir",
    stopSpeakBtn: "Parar voz",
    copyBtn: "Copiar síntese",
    copiedBtn: "Copiado",
    downloadBtn: "Salvar imagem",
    askOuijaBtn: "Consultar na Ouija",
    overallLabel: "Afinidade Global",
    emotionalMeter: "Sintonia Amorosa",
    businessMeter: "Sinergia Societária",
    communicationMeter: "Comunicação e Acordos",
    lifePathLabel: "Caminho",
    expressionLabel: "Expressão",
    aspectLabel: "Aspecto",
    verdictTitle: "Visão Geral do Vínculo",
    loveTitle: "Dinâmica Amorosa",
    businessTitle: "Dinâmica Societária e Negócios",
    strengthsTitle: "Pontos Fortes",
    challengesTitle: "Pontos de Atenção",
    adviceTitle: "Conselho Prático",
    emptyTitle: "Informe ambos os nomes e datas para revelar a sinastria",
    emptyDesc:
      "Calculamos o aspecto zodiacal, equilíbrio elemental, Caminho de Vida e orientação para amor ou sociedade.",
    validationErr: "Informe nome e data de nascimento válida para ambas as pessoas.",
  },
  fr: {
    kicker: "Synastrie Astrale & Numérologie",
    title: "Compatibilité Amoureuse & Associative",
    subtitle:
      "Comparez signes solaires, éléments, aspects zodiacaux et numérologie pour mesurer l'affinité sentimentale et la solidité d'un partenariat professionnel.",
    modeLove: "Amoureuse",
    modeBusiness: "Associative",
    modeBoth: "Amour & Affaires",
    personALabel: "Première Personne",
    personBLabel: "Seconde Personne",
    nameLabel: "Nom complet",
    birthDateLabel: "Date de naissance",
    namePlaceholderA: "Ex. Camille Laurent",
    namePlaceholderB: "Ex. Thomas Bernard",
    contextLabel: "Contexte ou question précise (optionnel)",
    contextPlaceholder: "Ex. Évaluer notre entente amoureuse ou lancer un projet commun...",
    submitBtn: "Analyser la Compatibilité",
    calculatingBtn: "Calcul de la synastrie...",
    unlockBtn: "Débloquer l'accès illimité",
    quotaLabel: "études gratuites",
    resetBtn: "Nouvelle comparaison",
    speakBtn: "Écouter",
    stopSpeakBtn: "Arrêter la voix",
    copyBtn: "Copier",
    copiedBtn: "Copié",
    downloadBtn: "Enregistrer l'image",
    askOuijaBtn: "Consulter la Ouija",
    overallLabel: "Affinité Globale",
    emotionalMeter: "Résonance Amoureuse",
    businessMeter: "Synergie Professionnelle",
    communicationMeter: "Communication & Accords",
    lifePathLabel: "Chemin",
    expressionLabel: "Expression",
    aspectLabel: "Aspect",
    verdictTitle: "Synthèse du Lien",
    loveTitle: "Dynamique Amoureuse",
    businessTitle: "Dynamique Associative",
    strengthsTitle: "Points Forts",
    challengesTitle: "Points de Vigilance",
    adviceTitle: "Conseil Pratique",
    emptyTitle: "Saisissez les deux noms et dates pour révéler la synastrie",
    emptyDesc:
      "Nous calculons l'angle zodiacal, les éléments, les Chemins de Vie et l'analyse adaptée.",
    validationErr: "Veuillez saisir un nom et une date de naissance valides pour les deux personnes.",
  },
  it: {
    kicker: "Sinastria Astrale & Numerologia",
    title: "Compatibilità Amorosa e Societaria",
    subtitle:
      "Confronta segni solari, elementi, aspetti zodiacali e numerologia per valutare l'intesa sentimentale e la solidità di una società.",
    modeLove: "Amorosa",
    modeBusiness: "Societaria",
    modeBoth: "Amore e Società",
    personALabel: "Prima Persona",
    personBLabel: "Seconda Persona",
    nameLabel: "Nome completo",
    birthDateLabel: "Data di nascita",
    namePlaceholderA: "Es. Sofia Conti",
    namePlaceholderB: "Es. Matteo Ferri",
    contextLabel: "Intenzione o domanda specifica (opzionale)",
    contextPlaceholder: "Es. Valutare l'intesa di coppia o avviare un'attività insieme...",
    submitBtn: "Analizza Compatibilità",
    calculatingBtn: "Calcolo sinastria...",
    unlockBtn: "Sblocca Consulti Illimitati",
    quotaLabel: "studi gratuiti",
    resetBtn: "Nuovo confronto",
    speakBtn: "Ascolta",
    stopSpeakBtn: "Ferma voce",
    copyBtn: "Copia sintesi",
    copiedBtn: "Copiato",
    downloadBtn: "Salva immagine",
    askOuijaBtn: "Chiedi alla Ouija",
    overallLabel: "Affinità Globale",
    emotionalMeter: "Sintonia Amorosa",
    businessMeter: "Sinergia Societaria",
    communicationMeter: "Comunicazione e Accordi",
    lifePathLabel: "Percorso",
    expressionLabel: "Espressione",
    aspectLabel: "Aspetto",
    verdictTitle: "Sintesi del Legame",
    loveTitle: "Dinamica Amorosa",
    businessTitle: "Dinamica Societaria",
    strengthsTitle: "Punti di Forza",
    challengesTitle: "Punti di Attenzione",
    adviceTitle: "Consiglio Condiviso",
    emptyTitle: "Inserisci entrambi i nomi e le date per svelare la sinastria",
    emptyDesc:
      "Calcoliamo angolo zodiacale, elementi, Percorsi di Vita e lettura personalizzata.",
    validationErr: "Inserisci un nome e una data di nascita valida per entrambe le persone.",
  },
  de: {
    kicker: "Astrale Synastrie & Numerologie",
    title: "Liebes- & Geschäftskompatibilität",
    subtitle:
      "Vergleiche Sonnenzeichen, Elemente, Tierkreisaspekte und Numerologie für romantische Chemie und geschäftliche Partnerschaft.",
    modeLove: "Liebe",
    modeBusiness: "Partnerschaft",
    modeBoth: "Liebe & Geschäft",
    personALabel: "Erste Person",
    personBLabel: "Zweite Person",
    nameLabel: "Vollständiger Name",
    birthDateLabel: "Geburtsdatum",
    namePlaceholderA: "z. B. Clara Weber",
    namePlaceholderB: "z. B. Lukas Becker",
    contextLabel: "Anliegen oder Frage (optional)",
    contextPlaceholder: "z. B. Romantische Passung oder gemeinsames Unternehmen prüfen...",
    submitBtn: "Kompatibilität Analysieren",
    calculatingBtn: "Synastrie wird berechnet...",
    unlockBtn: "Unbegrenzte Analysen Freischalten",
    quotaLabel: "Gratis-Studien",
    resetBtn: "Neuer Vergleich",
    speakBtn: "Anhören",
    stopSpeakBtn: "Stimme stoppen",
    copyBtn: "Kopieren",
    copiedBtn: "Kopiert",
    downloadBtn: "Bild speichern",
    askOuijaBtn: "Ouija befragen",
    overallLabel: "Gesamtresonanz",
    emotionalMeter: "Liebes- & Gefühlsharmonie",
    businessMeter: "Geschäfts- & Teamsynergie",
    communicationMeter: "Kommunikation & Absprachen",
    lifePathLabel: "Lebensweg",
    expressionLabel: "Ausdruck",
    aspectLabel: "Aspekt",
    verdictTitle: "Gesamtbewertung",
    loveTitle: "Liebesdynamik",
    businessTitle: "Geschäftsdynamik",
    strengthsTitle: "Stärken",
    challengesTitle: "Achtsamkeitspunkte",
    adviceTitle: "Gemeinsamer Rat",
    emptyTitle: "Beide Namen und Geburtsdaten eingeben",
    emptyDesc:
      "Wir berechnen Tierkreiswinkel, Elementbilanz, Lebenswege und individuelle Deutung.",
    validationErr: "Bitte gültigen Namen und Geburtsdatum für beide Personen eingeben.",
  },
};

const ScoreRing: React.FC<{ score: number; label: string }> = ({ score, label }) => {
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center shrink-0">
      <div className="relative w-32 h-32 flex items-center justify-center">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
          <defs>
            <linearGradient id="compatRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fb7185" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#e879f9" />
            </linearGradient>
          </defs>
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="rgba(136, 19, 55, 0.35)"
            strokeWidth="8"
          />
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="url(#compatRingGrad)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono tabular-nums font-bold text-3xl text-amber-100 leading-none">
            {clamped}%
          </span>
          <span className="text-[10px] font-cinzel uppercase tracking-wider text-rose-300/90 mt-1">
            {label}
          </span>
        </div>
      </div>
    </div>
  );
};

const HarmonyMeter: React.FC<{
  label: string;
  value: number;
  barClass: string;
}> = ({ label, value, barClass }) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between gap-2 text-xs">
      <span className="font-cinzel text-rose-100/90 tracking-wide">{label}</span>
      <span className="font-mono tabular-nums font-semibold text-amber-200">{value}%</span>
    </div>
    <div className="h-2 w-full rounded-md bg-black/50 border border-rose-950/60 overflow-hidden">
      <div
        className={`h-full rounded-md transition-all duration-700 ease-out ${barClass}`}
        style={{ width: `${Math.max(5, Math.min(100, value))}%` }}
      />
    </div>
  </div>
);

export const CompatibilityPanel: React.FC<CompatibilityPanelProps> = ({
  onSendToOuija,
  isPaywallEnabled = false,
  freeLimit = 2,
  remainingFree = 2,
  isPassUnlocked = false,
  isCreatorUnlimited = false,
  onOpenPaywall,
  onConsumeFreeConsultation,
}) => {
  const { language } = useLanguage();
  const copy = COPY[language] || COPY.es;

  const [mode, setMode] = useState<CompatibilityMode>("both");
  const [nameA, setNameA] = useState<string>("");
  const [birthDateA, setBirthDateA] = useState<string>("1990-05-14");
  const [nameB, setNameB] = useState<string>("");
  const [birthDateB, setBirthDateB] = useState<string>("1992-09-21");
  const [contextNote, setContextNote] = useState<string>("");

  const [profile, setProfile] = useState<CompatibilityProfile | null>(null);
  const [reading, setReading] = useState<CompatibilityReading | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [formError, setFormError] = useState<string>("");

  const canConsult =
    isCreatorUnlimited || isPassUnlocked || !isPaywallEnabled || remainingFree > 0;

  useEffect(() => {
    try {
      const savedRaw = localStorage.getItem(COMPATIBILITY_STORAGE_KEY);
      if (savedRaw) {
        const parsed = JSON.parse(savedRaw);
        if (parsed?.profile && parsed?.reading) {
          setProfile(parsed.profile);
          setReading(parsed.reading);
          if (parsed.profile.mode) setMode(parsed.profile.mode);
          if (parsed.profile.personA?.name) setNameA(parsed.profile.personA.name);
          if (parsed.profile.personA?.birthDate) setBirthDateA(parsed.profile.personA.birthDate);
          if (parsed.profile.personB?.name) setNameB(parsed.profile.personB.name);
          if (parsed.profile.personB?.birthDate) setBirthDateB(parsed.profile.personB.birthDate);
        }
      }
    } catch {
      // ignore corrupted cache
    }
  }, []);

  useEffect(() => {
    const handleCleared = () => {
      setProfile(null);
      setReading(null);
      setNameA("");
      setNameB("");
      setContextNote("");
      setIsSpeaking(false);
      audio.stopSpeech();
    };
    window.addEventListener("ouija-history-cleared", handleCleared);
    return () => window.removeEventListener("ouija-history-cleared", handleCleared);
  }, []);

  const handleSpeakToggle = useCallback(() => {
    if (!profile || !reading) return;
    if (isSpeaking) {
      audio.stopSpeech();
      setIsSpeaking(false);
      return;
    }
    const script = buildCompatibilitySpokenScript(profile, reading, language);
    audio.primeSpeech();
    setIsSpeaking(true);
    audio.speakSpiritText(
      script,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false),
      language
    );
  }, [profile, reading, isSpeaking, language]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanA = nameA.trim();
    const cleanB = nameB.trim();
    if (
      !cleanA ||
      !cleanB ||
      !isValidBirthDateString(birthDateA) ||
      !isValidBirthDateString(birthDateB)
    ) {
      setFormError(copy.validationErr);
      return;
    }

    if (!canConsult) {
      onOpenPaywall?.();
      return;
    }

    setFormError("");
    triggerHaptic(HAPTIC_PATTERNS.click);
    audio.stopSpeech();
    audio.primeSpeech();
    audio.playChime(528);
    setIsSpeaking(false);
    setIsLoading(true);

    const localProfile = calculateCompatibilityProfile(
      { name: cleanA, birthDate: birthDateA },
      { name: cleanB, birthDate: birthDateB },
      mode
    );
    const localReading = buildLocalCompatibilityReading(localProfile, contextNote, language);

    try {
      const adminExclude = isAdminSession();
      const authHeaders = adminExclude ? await getAdminAuthHeaders() : {};
      const res = await fetch("/api/compatibility/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify({
          personA: { name: cleanA, birthDate: birthDateA },
          personB: { name: cleanB, birthDate: birthDateB },
          mode,
          contextNote: contextNote.trim(),
          language,
          isAdmin: adminExclude,
        }),
      });

      let finalProfile = localProfile;
      let finalReading = localReading;

      if (res.ok) {
        const data = await res.json();
        finalProfile = data.profile || localProfile;
        finalReading = data.reading || localReading;
        notifyConsultationRecorded();
      } else {
        recordConsultationHappened();
      }

      setProfile(finalProfile);
      setReading(finalReading);

      if (isPaywallEnabled && !isPassUnlocked && !isCreatorUnlimited) {
        onConsumeFreeConsultation?.();
      }

      try {
        localStorage.setItem(
          COMPATIBILITY_STORAGE_KEY,
          JSON.stringify({ profile: finalProfile, reading: finalReading })
        );
      } catch {
        // ignore quota errors
      }
    } catch (err) {
      console.error("Compatibility analysis fallback:", err);
      setProfile(localProfile);
      setReading(localReading);
      recordConsultationHappened();
      if (isPaywallEnabled && !isPassUnlocked && !isCreatorUnlimited) {
        onConsumeFreeConsultation?.();
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!profile || !reading) return;
    const summary = [
      `${reading.headline} (${profile.scores.overall}%)`,
      "",
      reading.overallVerdict,
      "",
      `${copy.loveTitle}: ${reading.loveDynamics}`,
      `${copy.businessTitle}: ${reading.businessDynamics}`,
      "",
      `${copy.adviceTitle}: ${reading.sharedAdvice}`,
    ].join("\n");

    const ok = await copyMysticShareText({
      title: reading.headline,
      seekerName: `${profile.personA.name} & ${profile.personB.name}`,
      bodyText: summary,
      karmicLesson: reading.sharedAdvice,
    });
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    }
  };

  const handleDownloadImage = async () => {
    if (!profile) return;
    setIsDownloading(true);
    try {
      const slug = `${profile.personA.name}-${profile.personB.name}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/gi, "-")
        .slice(0, 40);
      await downloadParchmentImage(
        "compatibility-parchment-card",
        `compatibilidad-${slug || "vinculo"}.png`
      );
    } finally {
      setIsDownloading(false);
    }
  };

  const handleReset = () => {
    audio.stopSpeech();
    setIsSpeaking(false);
    setProfile(null);
    setReading(null);
    setFormError("");
    try {
      localStorage.removeItem(COMPATIBILITY_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const modeOptions: Array<{
    id: CompatibilityMode;
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: "love", label: copy.modeLove, icon: <Heart className="w-3.5 h-3.5" /> },
    { id: "business", label: copy.modeBusiness, icon: <Briefcase className="w-3.5 h-3.5" /> },
    { id: "both", label: copy.modeBoth, icon: <HeartHandshake className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fade-in p-4 sm:p-6 bg-[#0a0511]/95 border border-rose-500/40 rounded-3xl backdrop-blur-xl shadow-[0_0_50px_rgba(244,63,94,0.2)] text-rose-50 font-gothic">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-rose-900/50">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-rose-950/75 border border-rose-400/50 flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(244,63,94,0.3)]">
            <HeartHandshake className="w-6 h-6 text-rose-300" />
          </div>
          <div className="space-y-1">
            <p className="text-[11px] font-cinzel uppercase tracking-[0.2em] text-amber-300/90">
              {copy.kicker}
            </p>
            <h2 className="font-cinzel font-bold text-xl sm:text-2xl text-rose-50 tracking-wide leading-tight">
              {copy.title}
            </h2>
            <p className="text-xs sm:text-sm text-rose-200/80 max-w-2xl leading-relaxed">
              {copy.subtitle}
            </p>
          </div>
        </div>

        {isPaywallEnabled && !isPassUnlocked && !isCreatorUnlimited && (
          <div className="text-right shrink-0 font-cinzel text-xs text-amber-200/90 border border-amber-500/35 bg-amber-950/25 px-3 py-2 rounded-xl">
            <span className="font-mono tabular-nums font-bold">
              {remainingFree} / {freeLimit}
            </span>{" "}
            <span>{copy.quotaLabel}</span>
          </div>
        )}
      </div>

      {/* Mode Switcher & Input Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Segmented Control */}
        <div
          role="radiogroup"
          aria-label={copy.title}
          className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5 rounded-2xl bg-black/55 border border-rose-900/60"
        >
          {modeOptions.map((opt) => {
            const active = mode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setMode(opt.id)}
                className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-cinzel font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${
                  active
                    ? "bg-gradient-to-r from-rose-700/90 via-fuchsia-800/85 to-amber-700/80 text-white border border-rose-300/60 shadow-md"
                    : "text-rose-200/75 hover:text-rose-100 hover:bg-rose-950/35 border border-transparent"
                }`}
              >
                {opt.icon}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Dual Person Coordinate Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Person A */}
          <div className="p-4 rounded-2xl bg-black/40 border border-rose-900/50 space-y-3">
            <div className="flex items-center gap-2 text-xs font-cinzel font-bold uppercase tracking-wider text-rose-300">
              <User className="w-3.5 h-3.5" />
              <span>{copy.personALabel}</span>
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] uppercase tracking-wider font-cinzel text-rose-200/80">
                {copy.nameLabel}
              </label>
              <input
                type="text"
                value={nameA}
                onChange={(e) => setNameA(e.target.value)}
                placeholder={copy.namePlaceholderA}
                maxLength={80}
                required
                className="w-full min-h-[42px] px-3.5 py-2 bg-black/65 border border-rose-800/60 rounded-xl text-rose-50 placeholder-rose-400/45 text-sm focus:outline-none focus:border-amber-400 transition"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] uppercase tracking-wider font-cinzel text-rose-200/80">
                {copy.birthDateLabel}
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-rose-400/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  value={birthDateA}
                  onChange={(e) => setBirthDateA(e.target.value)}
                  required
                  className="w-full min-h-[42px] pl-9 pr-3.5 py-2 bg-black/65 border border-rose-800/60 rounded-xl text-rose-50 font-mono text-sm focus:outline-none focus:border-amber-400 transition"
                />
              </div>
            </div>
          </div>

          {/* Person B */}
          <div className="p-4 rounded-2xl bg-black/40 border border-amber-900/50 space-y-3">
            <div className="flex items-center gap-2 text-xs font-cinzel font-bold uppercase tracking-wider text-amber-300">
              <User className="w-3.5 h-3.5" />
              <span>{copy.personBLabel}</span>
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] uppercase tracking-wider font-cinzel text-amber-200/80">
                {copy.nameLabel}
              </label>
              <input
                type="text"
                value={nameB}
                onChange={(e) => setNameB(e.target.value)}
                placeholder={copy.namePlaceholderB}
                maxLength={80}
                required
                className="w-full min-h-[42px] px-3.5 py-2 bg-black/65 border border-amber-800/60 rounded-xl text-amber-50 placeholder-amber-400/45 text-sm focus:outline-none focus:border-amber-400 transition"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] uppercase tracking-wider font-cinzel text-amber-200/80">
                {copy.birthDateLabel}
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-amber-400/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  value={birthDateB}
                  onChange={(e) => setBirthDateB(e.target.value)}
                  required
                  className="w-full min-h-[42px] pl-9 pr-3.5 py-2 bg-black/65 border border-amber-800/60 rounded-xl text-amber-50 font-mono text-sm focus:outline-none focus:border-amber-400 transition"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Optional Context */}
        <div className="space-y-1.5">
          <label className="block text-xs uppercase tracking-wider font-cinzel text-rose-200/85">
            {copy.contextLabel}
          </label>
          <input
            type="text"
            value={contextNote}
            onChange={(e) => setContextNote(e.target.value)}
            placeholder={copy.contextPlaceholder}
            maxLength={280}
            className="w-full min-h-[42px] px-4 py-2.5 bg-black/60 border border-rose-900/60 rounded-xl text-rose-50 placeholder-rose-400/45 text-sm focus:outline-none focus:border-amber-400 transition"
          />
        </div>

        {formError && (
          <p className="text-xs text-amber-300 font-gothic px-1">{formError}</p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {!canConsult && (
            <button
              type="button"
              onClick={onOpenPaywall}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-500/20 border border-amber-500/50 text-amber-200 hover:bg-amber-500/30 text-xs uppercase font-cinzel font-semibold flex items-center gap-2 cursor-pointer transition"
            >
              <Lock className="w-4 h-4" />
              <span>{copy.unlockBtn}</span>
            </button>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="ml-auto min-h-[44px] px-6 py-3 rounded-xl bg-gradient-to-r from-rose-700 via-fuchsia-700 to-amber-600 hover:from-rose-600 hover:to-amber-500 text-white font-cinzel font-bold text-xs sm:text-sm tracking-wider uppercase border border-rose-300/45 shadow-[0_0_25px_rgba(244,63,94,0.35)] transition flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>{copy.calculatingBtn}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-200" />
                <span>{copy.submitBtn}</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Empty State Prompt vs Results */}
      {!profile || !reading ? (
        <div className="p-6 rounded-2xl bg-black/40 border border-rose-900/40 text-center space-y-2">
          <HeartHandshake className="w-8 h-8 text-rose-400/70 mx-auto" />
          <h3 className="font-cinzel font-bold text-sm sm:text-base text-rose-100">
            {copy.emptyTitle}
          </h3>
          <p className="text-xs sm:text-sm text-rose-200/70 max-w-xl mx-auto leading-relaxed">
            {copy.emptyDesc}
          </p>
        </div>
      ) : (
        <div className="space-y-4 animate-fade-in">
          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSpeakToggle}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-rose-950/75 hover:bg-rose-900/80 text-rose-100 border border-rose-600/50 text-xs font-cinzel font-semibold flex items-center gap-1.5 cursor-pointer transition"
              >
                {isSpeaking ? (
                  <Square className="w-3.5 h-3.5 text-amber-300" />
                ) : (
                  <Volume2 className="w-4 h-4 text-amber-300" />
                )}
                <span>{isSpeaking ? copy.stopSpeakBtn : copy.speakBtn}</span>
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-black/60 hover:bg-rose-950/60 text-rose-100 border border-rose-800/60 text-xs font-cinzel flex items-center gap-1.5 cursor-pointer transition"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Share2 className="w-4 h-4 text-rose-300" />
                )}
                <span>{copied ? copy.copiedBtn : copy.copyBtn}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadImage}
                disabled={isDownloading}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-black/60 hover:bg-rose-950/60 text-amber-200 border border-amber-700/50 text-xs font-cinzel flex items-center gap-1.5 cursor-pointer transition disabled:opacity-50"
              >
                <Download className="w-4 h-4 text-amber-300" />
                <span>{copy.downloadBtn}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-black/50 hover:bg-rose-950/45 text-rose-300 hover:text-rose-100 border border-rose-900/60 text-xs font-cinzel flex items-center gap-1.5 cursor-pointer transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{copy.resetBtn}</span>
            </button>
          </div>

          {/* Exportable Synastry Card */}
          <div
            id="compatibility-parchment-card"
            className="p-5 sm:p-7 rounded-2xl bg-[#0d0715] border border-rose-500/45 shadow-2xl space-y-6"
          >
            {/* Synastry Pair Header */}
            <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-4 pb-5 border-b border-rose-900/50">
              <div className="space-y-1 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-2">
                  <span className="text-xl text-rose-300" aria-hidden="true">
                    {profile.personA.zodiac.symbol}
                  </span>
                  <span className="font-cinzel font-bold text-base sm:text-lg text-rose-50">
                    {profile.personA.name}
                  </span>
                </div>
                <p className="text-xs text-rose-200/80">
                  {language === "en" ? profile.personA.zodiac.nameEn : profile.personA.zodiac.nameEs} ·{" "}
                  {getElementLabel(profile.personA.zodiac.element, language)} ({profile.personA.zodiac.modality})
                </p>
                <p className="text-[11px] font-mono tabular-nums text-amber-200/85">
                  {copy.lifePathLabel} {profile.personA.lifePathNumber} · {copy.expressionLabel}{" "}
                  {profile.personA.expressionNumber}
                </p>
              </div>

              <div className="flex flex-col items-center justify-center px-3 py-2 rounded-xl bg-black/55 border border-amber-500/35 text-center">
                <span className="text-[10px] font-cinzel uppercase tracking-widest text-amber-300/80">
                  {copy.aspectLabel}
                </span>
                <span className="font-cinzel font-bold text-xs sm:text-sm text-amber-100 mt-0.5">
                  {language === "en" ? profile.aspect.nameEn : profile.aspect.nameEs}
                </span>
              </div>

              <div className="space-y-1 text-center md:text-right">
                <div className="flex items-center justify-center md:justify-end gap-2">
                  <span className="font-cinzel font-bold text-base sm:text-lg text-amber-50">
                    {profile.personB.name}
                  </span>
                  <span className="text-xl text-amber-300" aria-hidden="true">
                    {profile.personB.zodiac.symbol}
                  </span>
                </div>
                <p className="text-xs text-amber-200/80">
                  {language === "en" ? profile.personB.zodiac.nameEn : profile.personB.zodiac.nameEs} ·{" "}
                  {getElementLabel(profile.personB.zodiac.element, language)} ({profile.personB.zodiac.modality})
                </p>
                <p className="text-[11px] font-mono tabular-nums text-rose-200/85">
                  {copy.lifePathLabel} {profile.personB.lifePathNumber} · {copy.expressionLabel}{" "}
                  {profile.personB.expressionNumber}
                </p>
              </div>
            </div>

            {/* Score Ring + 3 Sub-Score Bars */}
            <div className="flex flex-col sm:flex-row items-center gap-6 pb-5 border-b border-rose-900/50">
              <ScoreRing score={profile.scores.overall} label={copy.overallLabel} />

              <div className="flex-1 w-full space-y-3.5">
                <HarmonyMeter
                  label={copy.emotionalMeter}
                  value={profile.scores.emotionalAffinity}
                  barClass="bg-gradient-to-r from-rose-500 to-fuchsia-400"
                />
                <HarmonyMeter
                  label={copy.businessMeter}
                  value={profile.scores.businessSynergy}
                  barClass="bg-gradient-to-r from-amber-500 to-emerald-400"
                />
                <HarmonyMeter
                  label={copy.communicationMeter}
                  value={profile.scores.communicationFlow}
                  barClass="bg-gradient-to-r from-indigo-400 to-cyan-400"
                />
              </div>
            </div>

            {/* Verdict Headline */}
            <div className="space-y-2">
              <span className="text-[11px] font-cinzel uppercase tracking-[0.18em] text-amber-300">
                {copy.verdictTitle}
              </span>
              <h3 className="font-cinzel font-bold text-lg sm:text-xl text-rose-50 leading-snug">
                {reading.headline}
              </h3>
              <p className="text-sm text-rose-100/90 leading-relaxed">{reading.overallVerdict}</p>
            </div>

            {/* Love & Business Dynamics (prioritize selected mode first) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-rose-900/40">
              {profile.mode === "business" ? (
                <>
                  <div className="space-y-1.5 pt-2">
                    <div className="flex items-center gap-2 text-xs font-cinzel font-bold uppercase tracking-wider text-amber-300">
                      <Briefcase className="w-4 h-4" />
                      <span>{copy.businessTitle}</span>
                    </div>
                    <p className="text-sm text-rose-100/85 leading-relaxed">
                      {reading.businessDynamics}
                    </p>
                  </div>
                  <div className="space-y-1.5 pt-2">
                    <div className="flex items-center gap-2 text-xs font-cinzel font-bold uppercase tracking-wider text-rose-300">
                      <Heart className="w-4 h-4" />
                      <span>{copy.loveTitle}</span>
                    </div>
                    <p className="text-sm text-rose-100/85 leading-relaxed">
                      {reading.loveDynamics}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-1.5 pt-2">
                    <div className="flex items-center gap-2 text-xs font-cinzel font-bold uppercase tracking-wider text-rose-300">
                      <Heart className="w-4 h-4" />
                      <span>{copy.loveTitle}</span>
                    </div>
                    <p className="text-sm text-rose-100/85 leading-relaxed">
                      {reading.loveDynamics}
                    </p>
                  </div>
                  <div className="space-y-1.5 pt-2">
                    <div className="flex items-center gap-2 text-xs font-cinzel font-bold uppercase tracking-wider text-amber-300">
                      <Briefcase className="w-4 h-4" />
                      <span>{copy.businessTitle}</span>
                    </div>
                    <p className="text-sm text-rose-100/85 leading-relaxed">
                      {reading.businessDynamics}
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Strengths & Challenges */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-rose-900/40">
              <div className="space-y-2">
                <h4 className="font-cinzel font-bold text-xs uppercase tracking-wider text-emerald-300">
                  {copy.strengthsTitle}
                </h4>
                <ul className="space-y-1.5 text-sm text-rose-100/85">
                  {reading.strengths.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <ArrowRight className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-cinzel font-bold text-xs uppercase tracking-wider text-amber-300">
                  {copy.challengesTitle}
                </h4>
                <ul className="space-y-1.5 text-sm text-rose-100/85">
                  {reading.challenges.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <ArrowRight className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Shared Practical Advice & Ouija CTA */}
            <div className="pt-4 border-t border-rose-900/45 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-cinzel uppercase tracking-[0.2em] text-amber-300">
                  {copy.adviceTitle}
                </span>
                <p className="text-sm text-amber-100/95 italic leading-relaxed">
                  "{reading.sharedAdvice}"
                </p>
              </div>

              {onSendToOuija && (
                <button
                  type="button"
                  onClick={() => {
                    const query =
                      language === "en"
                        ? `What deeper spiritual guidance do the energies reveal for the ${
                            mode === "business" ? "business partnership" : mode === "love" ? "romantic bond" : "love and business connection"
                          } between ${profile.personA.name} and ${profile.personB.name}?`
                        : `¿Qué orientación profunda revelan las energías sobre el vínculo ${
                            mode === "business" ? "societario" : mode === "love" ? "amoroso" : "amoroso y societario"
                          } entre ${profile.personA.name} y ${profile.personB.name}?`;
                    onSendToOuija(query);
                  }}
                  className="min-h-[42px] px-4 py-2.5 rounded-xl bg-rose-950/85 hover:bg-rose-900 text-amber-200 border border-rose-500/50 text-xs font-cinzel font-semibold uppercase tracking-wider flex items-center gap-2 cursor-pointer shrink-0 transition"
                >
                  <Compass className="w-4 h-4 text-amber-300" />
                  <span>{copy.askOuijaBtn}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
