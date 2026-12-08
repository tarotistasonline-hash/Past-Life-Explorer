import React, { useState, useEffect, useRef } from "react";
import { BoardMode } from "../types";
import { BOARD_COORDS, getCoordForChar } from "../lib/constants";
import { audio } from "../lib/audio";
import { useLanguage } from "../context/LanguageContext";
import { triggerHaptic, HAPTIC_PATTERNS } from "../lib/haptics";
import { Compass, Eye } from "lucide-react";

interface OuijaBoardProps {
  mode: BoardMode;
  spelledWord: string;
  onSpellingComplete?: () => void;
  activeChar: string;
  setActiveChar: (char: string) => void;
}

export const OuijaBoard: React.FC<OuijaBoardProps> = ({
  mode,
  spelledWord,
  onSpellingComplete,
  activeChar,
  setActiveChar,
}) => {
  const { t } = useLanguage();
  const boardRef = useRef<HTMLDivElement>(null);
  const [planchettePos, setPlanchettePos] = useState<{ x: number; y: number }>({ x: 50, y: 56 });
  const [isSpelling, setIsSpelling] = useState(false);
  const [spelledCharsSoFar, setSpelledCharsSoFar] = useState<string[]>([]);

  // Handle automated spelling when spelledWord changes and mode is SPELLING
  useEffect(() => {
    if (mode === "SPELLING" && spelledWord && !isSpelling) {
      startSpellingSequence(spelledWord);
    } else if (mode === "IDLE") {
      setPlanchettePos({ x: 50, y: 56 });
      setActiveChar("");
      setSpelledCharsSoFar([]);
    }
  }, [mode, spelledWord]);

  const startSpellingSequence = async (word: string) => {
    setIsSpelling(true);
    setSpelledCharsSoFar([]);

    // Initial home pos
    setPlanchettePos({ x: 50, y: 56 });
    setActiveChar("•");
    await new Promise((r) => setTimeout(r, 600));

    const chars = word.trim().split("");
    const history: string[] = [];

    for (let i = 0; i < chars.length; i++) {
      const char = chars[i];
      const coord = getCoordForChar(char);

      // Move planchette to coordinate
      setPlanchettePos({ x: coord.x, y: coord.y });
      setActiveChar(coord.char);
      audio.playWoodSlide();
      triggerHaptic(HAPTIC_PATTERNS.planchetteLetter);

      if (char !== " ") {
        history.push(char);
        setSpelledCharsSoFar([...history]);
        audio.playChime(520 + Math.random() * 200);
      }

      // Dwell time on letter
      await new Promise((r) => setTimeout(r, 900));
    }

    // Move to Goodbye or Home at the end
    await new Promise((r) => setTimeout(r, 400));
    const finalCoord = BOARD_COORDS["ADIOS"];
    setPlanchettePos({ x: finalCoord.x, y: finalCoord.y });
    setActiveChar(finalCoord.char);
    audio.playChime(432);
    audio.playMysticSwell();
    triggerHaptic(HAPTIC_PATTERNS.planchetteWordEnd);

    await new Promise((r) => setTimeout(r, 800));
    setIsSpelling(false);

    if (onSpellingComplete) {
      onSpellingComplete();
    }
  };

  return (
    <div className="w-full flex flex-col items-center select-none">
      {/* Engraved Antique Brass & Ebony Transcript Plaque */}
      <div
        className="w-full max-w-2xl mb-3 px-4 py-2.5 rounded-xl border border-amber-700/50 backdrop-blur-md flex items-center justify-between shadow-[0_10px_30px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(251,191,36,0.18)]"
        style={{
          background:
            "linear-gradient(180deg, rgba(28,15,9,0.95) 0%, rgba(15,8,5,0.96) 100%)",
        }}
      >
        <div className="flex items-center gap-2 text-amber-300/90 text-xs sm:text-sm font-serif">
          <Eye className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="tracking-wide">{t("channeledSymbols")}</span>
        </div>

        <div className="flex items-center space-x-1 font-cinzel tracking-[0.2em] text-amber-100 text-sm sm:text-base font-bold min-h-[24px] px-2">
          {spelledCharsSoFar.length > 0 ? (
            spelledCharsSoFar.map((c, i) => (
              <span
                key={i}
                className="text-amber-200 drop-shadow-[0_0_10px_rgba(245,158,11,0.85)] animate-word-emerge inline-block"
              >
                {c}
              </span>
            ))
          ) : (
            <span className="text-amber-200/65 italic text-xs font-serif font-normal tracking-normal animate-rune-breath">
              {isSpelling ? t("invokingSpirits") : t("makeYourConsultation")}
            </span>
          )}
        </div>

        <div className="text-xs text-amber-400/80 font-cinzel tracking-widest hidden sm:block min-w-[44px] text-right">
          {activeChar ? `[ ${activeChar} ]` : "✦"}
        </div>
      </div>

      {/* Outer Sculpted Mahogany Bevel Frame with Pearlescent Rim */}
      <div
        className="relative w-full max-w-4xl p-1.5 sm:p-2.5 rounded-[22px] border border-amber-600/55"
        style={{
          background:
            "linear-gradient(145deg, #4b2817 0%, #2b150b 32%, #190c06 68%, #3c1f11 100%)",
          boxShadow:
            "0 28px 70px rgba(0,0,0,0.95), 0 0 48px rgba(180,83,9,0.22), inset 0 1px 1px rgba(251,191,36,0.32), inset 0 -2px 6px rgba(0,0,0,0.9)",
        }}
      >
        {/* Subtle Iridescent Mother-of-Pearl Outer Halo */}
        <div
          aria-hidden="true"
          className="absolute -inset-[1px] rounded-[23px] pointer-events-none animate-ouija-nacre"
          style={{
            background:
              "linear-gradient(125deg, rgba(251,191,36,0.35), rgba(217,70,239,0.22), rgba(56,189,248,0.18), rgba(245,158,11,0.35))",
            mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
            padding: "1.5px",
          }}
        />

        {/* Main Victorian Ouija Board Surface */}
        <div
          ref={boardRef}
          className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden border border-amber-500/35"
          style={{
            background:
              "radial-gradient(ellipse at 50% 44%, #351c11 0%, #22110a 52%, #130804 86%, #0b0402 100%)",
            boxShadow:
              "inset 0 0 65px rgba(0,0,0,0.9), inset 0 0 18px rgba(217,119,6,0.14)",
          }}
        >
          {/* Ambient Candlelight Warmth Wash */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(circle at 50% 28%, rgba(245,158,11,0.11) 0%, rgba(168,85,247,0.06) 44%, transparent 74%)",
            }}
          />

          {/* Living Prismatic Lacquer Sheen Sweep */}
          <div
            aria-hidden="true"
            className="absolute -inset-y-1/2 left-0 w-1/2 pointer-events-none mix-blend-screen animate-ouija-sheen"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(251,191,36,0.08) 28%, rgba(232,121,249,0.11) 48%, rgba(125,211,252,0.09) 62%, rgba(253,230,138,0.08) 76%, transparent 100%)",
            }}
          />

          {/* Full-Board Woodgrain Texture, Celestial Dial & Victorian Gilded Filigree SVG */}
          <svg
            viewBox="0 0 1000 625"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <defs>
              {/* Natural Aged Mahogany Woodgrain */}
              <filter id="mahoganyGrain" x="0%" y="0%" width="100%" height="100%">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.012 0.14"
                  numOctaves={3}
                  seed={7}
                  result="noise"
                />
                <feColorMatrix
                  type="matrix"
                  values="0.18 0 0 0 0.08  0.09 0 0 0 0.03  0.03 0 0 0 0.01  0 0 0 0.22 0"
                />
              </filter>

              <linearGradient id="brassGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fde68a" stopOpacity="0.85" />
                <stop offset="45%" stopColor="#d97706" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#92400e" stopOpacity="0.75" />
              </linearGradient>

              <linearGradient id="brassSoft" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#b45309" stopOpacity="0.15" />
                <stop offset="25%" stopColor="#f59e0b" stopOpacity="0.55" />
                <stop offset="50%" stopColor="#fde68a" stopOpacity="0.78" />
                <stop offset="75%" stopColor="#f59e0b" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#b45309" stopOpacity="0.15" />
              </linearGradient>

              <radialGradient id="astrolabeGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.14" />
                <stop offset="65%" stopColor="#b45309" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Subtle Organic Mahogany Fibers */}
            <rect width="1000" height="625" filter="url(#mahoganyGrain)" opacity="0.55" />

            {/* Subtle Central Celestial Astrolabe Watermark (gently turning) */}
            <g transform="translate(500 355)">
              <circle r="195" fill="url(#astrolabeGlow)" />
              <g className="animate-astrolabe-spin">
                <circle r="170" fill="none" stroke="url(#brassGold)" strokeWidth="0.9" strokeOpacity="0.18" strokeDasharray="3 6" />
                <circle r="136" fill="none" stroke="url(#brassGold)" strokeWidth="0.8" strokeOpacity="0.15" />
                <circle r="96" fill="none" stroke="url(#brassGold)" strokeWidth="0.7" strokeOpacity="0.13" strokeDasharray="2 5" />
                {/* 8-Pointed Sacred Star */}
                <path
                  d="M 0 -92 L 16 -22 L 85 -22 L 28 16 L 52 82 L 0 40 L -52 82 L -28 16 L -85 -22 L -16 -22 Z"
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="0.85"
                  strokeOpacity="0.14"
                />
                <path
                  d="M 0 -136 L 0 136 M -136 0 L 136 0 M -96 -96 L 96 96 M 96 -96 L -96 96"
                  stroke="#f59e0b"
                  strokeWidth="0.6"
                  strokeOpacity="0.11"
                />
              </g>
            </g>

            {/* Outer Double Brass Inlay Border */}
            <rect
              x="16"
              y="16"
              width="968"
              height="593"
              rx="18"
              fill="none"
              stroke="url(#brassGold)"
              strokeWidth="2"
              strokeOpacity="0.65"
            />
            <rect
              x="26"
              y="26"
              width="948"
              height="573"
              rx="13"
              fill="none"
              stroke="url(#brassGold)"
              strokeWidth="0.9"
              strokeOpacity="0.4"
              strokeDasharray="6 4"
            />

            {/* Ornate Victorian Corner Filigree (Top-Left, mirrored to all 4 corners) */}
            {[
              "translate(24,24)",
              "translate(976,24) scale(-1,1)",
              "translate(24,601) scale(1,-1)",
              "translate(976,601) scale(-1,-1)",
            ].map((transform, i) => (
              <g key={i} transform={transform} fill="none" stroke="url(#brassGold)" strokeLinecap="round">
                <path d="M 4 68 L 4 14 Q 4 4 14 4 L 68 4" strokeWidth="2.4" strokeOpacity="0.85" />
                <path d="M 14 54 C 14 26, 26 14, 54 14" strokeWidth="1.3" strokeOpacity="0.7" />
                <path d="M 10 38 C 22 36, 36 22, 38 10" strokeWidth="1.1" strokeOpacity="0.65" />
                <path d="M 22 72 C 26 52, 36 38, 56 32" strokeWidth="0.9" strokeOpacity="0.45" />
                <path d="M 72 22 C 52 26, 38 36, 32 56" strokeWidth="0.9" strokeOpacity="0.45" />
                <circle cx="15" cy="15" r="3.5" fill="#fbbf24" fillOpacity="0.7" stroke="none" />
                <circle cx="68" cy="4" r="2" fill="#fde68a" fillOpacity="0.7" stroke="none" />
                <circle cx="4" cy="68" r="2" fill="#fde68a" fillOpacity="0.7" stroke="none" />
              </g>
            ))}

            {/* Top Center Celestial Arch Cartouche */}
            <path
              d="M 330 26 Q 500 72 670 26"
              fill="none"
              stroke="url(#brassSoft)"
              strokeWidth="1.2"
            />

            {/* Crescent Moon & Star Engraving flanking SÍ (left) */}
            <g transform="translate(104 108)" opacity="0.58">
              <circle cx="0" cy="0" r="22" fill="none" stroke="#f59e0b" strokeWidth="0.8" strokeDasharray="2 3" />
              <path
                d="M 4 -12 A 12 12 0 1 0 4 12 A 9 9 0 1 1 4 -12 Z"
                fill="#fbbf24"
                fillOpacity="0.55"
              />
              <circle cx="8" cy="-3" r="1.6" fill="#fde68a" />
            </g>

            {/* Radiant Sun Engraving flanking NO (right) */}
            <g transform="translate(896 108)" opacity="0.58">
              <circle cx="0" cy="0" r="22" fill="none" stroke="#f59e0b" strokeWidth="0.8" strokeDasharray="2 3" />
              <circle cx="0" cy="0" r="7.5" fill="none" stroke="#fbbf24" strokeWidth="1.4" />
              <circle cx="0" cy="0" r="3" fill="#fde68a" fillOpacity="0.65" />
              {Array.from({ length: 12 }).map((_, rIdx) => {
                const angle = (rIdx * 30 * Math.PI) / 180;
                const x1 = Math.cos(angle) * 10;
                const y1 = Math.sin(angle) * 10;
                const x2 = Math.cos(angle) * (rIdx % 2 === 0 ? 18 : 14);
                const y2 = Math.sin(angle) * (rIdx % 2 === 0 ? 18 : 14);
                return (
                  <line
                    key={rIdx}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#fbbf24"
                    strokeWidth="1.1"
                  />
                );
              })}
            </g>

            {/* Decorative Medallions around SÍ and NO */}
            <ellipse cx="215" cy="108" rx="56" ry="28" fill="none" stroke="url(#brassSoft)" strokeWidth="1" />
            <ellipse cx="785" cy="108" rx="56" ry="28" fill="none" stroke="url(#brassSoft)" strokeWidth="1" />

            {/* Sweeping Gilt Arch Inlay beneath Top Row (A - M) */}
            <path
              d="M 125 312 Q 500 156 875 312"
              fill="none"
              stroke="url(#brassSoft)"
              strokeWidth="1.2"
            />
            <path
              d="M 138 318 Q 500 166 862 318"
              fill="none"
              stroke="url(#brassSoft)"
              strokeWidth="0.6"
              strokeDasharray="3 5"
            />

            {/* Sweeping Gilt Arch Inlay beneath Bottom Row (N - Z) */}
            <path
              d="M 140 412 Q 500 280 860 412"
              fill="none"
              stroke="url(#brassSoft)"
              strokeWidth="1.2"
            />

            {/* Numeral Row Dividing Band (below 1 - 0) */}
            <line x1="170" y1="490" x2="830" y2="490" stroke="url(#brassSoft)" strokeWidth="1" />
            <circle cx="500" cy="490" r="3" fill="#fbbf24" fillOpacity="0.65" />
            <circle cx="170" cy="490" r="2" fill="#d97706" fillOpacity="0.55" />
            <circle cx="830" cy="490" r="2" fill="#d97706" fillOpacity="0.55" />

            {/* ADIÓS / GOODBYE Cartouche Frame */}
            <g transform="translate(500 546)">
              <path
                d="M -112 0 L -88 -20 L 88 -20 L 112 0 L 88 20 L -88 20 Z"
                fill="rgba(18,8,4,0.55)"
                stroke="url(#brassGold)"
                strokeWidth="1.1"
                strokeOpacity="0.65"
              />
              <circle cx="-122" cy="0" r="2.2" fill="#fde68a" fillOpacity="0.7" />
              <circle cx="122" cy="0" r="2.2" fill="#fde68a" fillOpacity="0.7" />
            </g>
          </svg>

          {/* Board Top Center Emblem: Moon / Astrolabe Compass / Sun */}
          <div className="absolute top-2.5 sm:top-4 left-1/2 -translate-x-1/2 flex items-center gap-4 sm:gap-7 pointer-events-none z-10">
            <div className="text-center font-cinzel text-[9px] sm:text-xs tracking-[0.22em] text-amber-300/90 font-bold uppercase [text-shadow:0_2px_6px_rgba(0,0,0,0.95)] animate-rune-breath">
              ☽ {t("moon")}
            </div>
            <div
              className="relative flex items-center justify-center w-8 h-8 sm:w-11 sm:h-11 rounded-full border border-amber-500/60 shadow-[0_0_20px_rgba(217,119,6,0.35),inset_0_0_10px_rgba(0,0,0,0.85)] animate-mystic-float"
              style={{
                background: "radial-gradient(circle, rgba(120,53,15,0.45) 0%, rgba(17,8,4,0.9) 100%)",
              }}
            >
              <Compass
                className="w-4 h-4 sm:w-6 sm:h-6 text-amber-300 animate-spin"
                style={{ animationDuration: "28s" }}
              />
            </div>
            <div
              className="text-center font-cinzel text-[9px] sm:text-xs tracking-[0.22em] text-amber-300/90 font-bold uppercase [text-shadow:0_2px_6px_rgba(0,0,0,0.95)] animate-rune-breath"
              style={{ animationDelay: "1.8s" }}
            >
              {t("sun")} ☼
            </div>
          </div>

          {/* YES (SÍ) & NO Emblems */}
          <div className="absolute top-[17.5%] left-[21.5%] -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none z-10">
            {activeChar === "SÍ" && (
              <div className="absolute inset-0 -m-4 rounded-full bg-amber-400/25 blur-md pointer-events-none" />
            )}
            <div
              className={`relative font-cinzel text-base sm:text-2xl font-black tracking-wider transition-all duration-300 ${
                activeChar === "SÍ"
                  ? "text-amber-100 scale-115 [text-shadow:0_0_18px_rgba(251,191,36,0.95)]"
                  : "text-[#e9c87b] [text-shadow:0_2px_5px_rgba(0,0,0,0.95)] animate-rune-breath"
              }`}
            >
              {t("yes")}
            </div>
            <div className="text-[8px] sm:text-[10px] text-amber-500/75 font-cinzel tracking-[0.22em]">
              YES
            </div>
          </div>

          <div className="absolute top-[17.5%] left-[78.5%] -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none z-10">
            {activeChar === "NO" && (
              <div className="absolute inset-0 -m-4 rounded-full bg-amber-400/25 blur-md pointer-events-none" />
            )}
            <div
              className={`relative font-cinzel text-base sm:text-2xl font-black tracking-wider transition-all duration-300 ${
                activeChar === "NO"
                  ? "text-amber-100 scale-115 [text-shadow:0_0_18px_rgba(251,191,36,0.95)]"
                  : "text-[#e9c87b] [text-shadow:0_2px_5px_rgba(0,0,0,0.95)] animate-rune-breath"
              }`}
              style={activeChar === "NO" ? undefined : { animationDelay: "1.2s" }}
            >
              {t("no")}
            </div>
            <div className="text-[8px] sm:text-[10px] text-amber-500/75 font-cinzel tracking-[0.22em]">
              NO
            </div>
          </div>

          {/* Arched Alphabet & Numerals Grid */}
          {Object.entries(BOARD_COORDS).map(([key, coord], idx) => {
            if (["SI", "YES", "NO", "ADIOS", "GOODBYE", "HOME"].includes(key)) return null;
            const isActive = activeChar === coord.char;

            return (
              <div
                key={key}
                className={`absolute -translate-x-1/2 -translate-y-1/2 font-cinzel font-black text-base sm:text-2xl transition-all duration-200 pointer-events-none ${
                  isActive
                    ? "text-[#fff4cc] scale-125 z-20 [text-shadow:0_0_18px_rgba(251,191,36,1),0_0_32px_rgba(245,158,11,0.85)]"
                    : "text-[#e8c67a] [text-shadow:0_2px_5px_rgba(0,0,0,0.95),0_0_10px_rgba(217,119,6,0.18)] animate-rune-breath"
                }`}
                style={{
                  left: `${coord.x}%`,
                  top: `${coord.y}%`,
                  animationDelay: isActive ? undefined : `${(idx % 9) * 0.35}s`,
                }}
              >
                {isActive && (
                  <span className="absolute inset-0 -m-2.5 rounded-full bg-amber-400/30 blur-md pointer-events-none" />
                )}
                <span className="relative">{coord.char}</span>
              </div>
            );
          })}

          {/* ADIÓS (GOODBYE) Medallion */}
          <div className="absolute top-[87.2%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none z-10">
            {activeChar === "ADIÓS" && (
              <div className="absolute inset-0 -m-3 rounded-full bg-amber-400/25 blur-md pointer-events-none" />
            )}
            <div
              className={`relative font-cinzel text-sm sm:text-xl font-black tracking-[0.25em] transition-all duration-300 ${
                activeChar === "ADIÓS"
                  ? "text-amber-100 scale-115 [text-shadow:0_0_18px_rgba(251,191,36,0.95)]"
                  : "text-[#e6c070] [text-shadow:0_2px_5px_rgba(0,0,0,0.95)] animate-rune-breath"
              }`}
              style={activeChar === "ADIÓS" ? undefined : { animationDelay: "2.1s" }}
            >
              {t("goodbye")}
            </div>
            <div className="text-[7px] sm:text-[9px] text-amber-500/75 font-cinzel tracking-[0.28em]">
              GOODBYE
            </div>
          </div>

          {/* Artisanal Victorian Teardrop Planchette */}
          <div
            className={`absolute z-30 -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all ${
              isSpelling ? "duration-700 ease-in-out" : "duration-300 ease-out"
            }`}
            style={{
              left: `${planchettePos.x}%`,
              top: `${planchettePos.y}%`,
            }}
          >
            <div
              className={`relative w-20 h-28 sm:w-28 sm:h-36 flex items-center justify-center filter drop-shadow-[0_18px_24px_rgba(0,0,0,0.95)] ${
                !isSpelling ? "animate-planchette-idle" : ""
              }`}
            >
              <svg
                viewBox="0 0 120 154"
                aria-hidden="true"
                className="w-full h-full overflow-visible"
              >
                <defs>
                  <linearGradient id="planchetteWood" x1="15%" y1="0%" x2="85%" y2="100%">
                    <stop offset="0%" stopColor="#5a2e18" />
                    <stop offset="42%" stopColor="#35190c" />
                    <stop offset="100%" stopColor="#190a04" />
                  </linearGradient>
                  <linearGradient id="planchetteBrass" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fde68a" />
                    <stop offset="50%" stopColor="#d97706" />
                    <stop offset="100%" stopColor="#92400e" />
                  </linearGradient>
                </defs>

                {/* Carved Mahogany Body */}
                <path
                  d="M 60 6 C 88 42 108 82 102 122 C 97 141 78 148 60 148 C 42 148 23 141 18 122 C 12 82 32 42 60 6 Z"
                  fill="url(#planchetteWood)"
                  stroke="url(#planchetteBrass)"
                  strokeWidth="2.5"
                />

                {/* Recessed Brass Inlay Filigree */}
                <path
                  d="M 60 15 C 82 46 98 81 93 118 C 89 133 74 139 60 139 C 46 139 31 133 27 118 C 22 81 38 46 60 15 Z"
                  fill="none"
                  stroke="url(#planchetteBrass)"
                  strokeWidth="1"
                  strokeOpacity="0.72"
                />

                {/* Pointer Finial & Crescent Ornament near Apex */}
                <circle cx="60" cy="28" r="2.6" fill="#fde68a" fillOpacity="0.85" />
                <path
                  d="M 55 42 A 6 6 0 1 0 65 42 A 4.8 4.8 0 1 1 55 42 Z"
                  fill="#fbbf24"
                  fillOpacity="0.75"
                />

                {/* Brass Corner Stud Rivets */}
                <circle cx="31" cy="120" r="2.4" fill="url(#planchetteBrass)" />
                <circle cx="89" cy="120" r="2.4" fill="url(#planchetteBrass)" />
                <circle cx="60" cy="134" r="2" fill="url(#planchetteBrass)" />
              </svg>

              {/* Bevelled Opal-Crystal Lens Sight Window */}
              <div
                className={`absolute top-[52%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 sm:w-12 sm:h-12 rounded-full border-2 flex items-center justify-center transition-all duration-300 overflow-hidden ${
                  isSpelling
                    ? "border-amber-300 shadow-[0_0_22px_rgba(251,191,36,0.85),inset_0_0_12px_rgba(251,191,36,0.35)]"
                    : "border-amber-500/85 shadow-[0_0_14px_rgba(217,119,6,0.35),inset_0_0_12px_rgba(0,0,0,0.85)]"
                }`}
                style={{
                  background:
                    "radial-gradient(circle at 35% 30%, rgba(254,243,199,0.24) 0%, rgba(217,70,239,0.10) 48%, rgba(56,189,248,0.08) 72%, rgba(0,0,0,0.25) 100%)",
                }}
              >
                {/* Specular Glass Glint */}
                <div className="absolute top-1 left-1.5 w-2.5 h-1.5 sm:w-3.5 sm:h-2 rounded-full bg-amber-100/40 -rotate-25 pointer-events-none" />
                {/* Fine Brass Crosshair Sight */}
                <div className="absolute inset-x-1.5 h-px bg-amber-400/35 pointer-events-none" />
                <div className="absolute inset-y-1.5 w-px bg-amber-400/35 pointer-events-none" />
                {/* Center Focal Bead */}
                <div
                  className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full transition-all duration-300 ${
                    isSpelling
                      ? "bg-amber-200 shadow-[0_0_10px_rgba(253,224,71,1)]"
                      : "bg-amber-400/75 shadow-[0_0_6px_rgba(245,158,11,0.75)]"
                  }`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
