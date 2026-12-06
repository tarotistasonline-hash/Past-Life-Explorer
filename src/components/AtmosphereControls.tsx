import React, { useState, useEffect } from "react";
import {
  Volume2,
  VolumeX,
  Moon,
  HelpCircle,
  X,
  Eye,
  Sparkles,
  Shield,
  Maximize2,
  Minimize2,
  Music,
  Mail,
  Trash2,
  SlidersHorizontal,
  Smartphone,
  Check
} from "lucide-react";
import { audio } from "../lib/audio";
import { VisitsStats } from "../types";
import { useLanguage } from "../context/LanguageContext";
import { LanguageSelector } from "./LanguageSelector";
import { MoonPhaseWidget } from "./MoonPhaseWidget";
import { isAdminSession, setAdminSession, isAuthorizedAdmin, subscribeAdminAuth } from "../lib/adminTracking";
import { triggerHaptic, HAPTIC_PATTERNS } from "../lib/haptics";
import { clearAllGrimorio } from "../lib/grimorioStorage";
import { AdminConfigModal } from "./AdminConfigModal";
import { AdminUnlockModal } from "./AdminUnlockModal";
import { FeedbackModal } from "./FeedbackModal";
import { PWAInstallButton } from "./PWAInstallButton";
import { CountryVisitsCard } from "./CountryVisitsCard";

interface AtmosphereControlsProps {
  fogOn: boolean;
  setFogOn: (on: boolean) => void;
  onOpenKabbalah?: () => void;
  onOpenPaywall?: () => void;
  visitsStats: VisitsStats | null;
}

export const AtmosphereControls: React.FC<AtmosphereControlsProps> = ({
  fogOn,
  setFogOn,
  onOpenKabbalah,
  onOpenPaywall,
  visitsStats,
}) => {
  const { t, language } = useLanguage();
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isDroneActive, setIsDroneActive] = useState<boolean>(() => audio.getIsDroneRunning());
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showVisitsModal, setShowVisitsModal] = useState(false);
  const [showAdminConfigModal, setShowAdminConfigModal] = useState(false);
  const [showAdminUnlockModal, setShowAdminUnlockModal] = useState(false);
  const [isAdminAuthorized, setIsAdminAuthorized] = useState<boolean>(() => isAuthorizedAdmin());
  const [isCreatorMode, setIsCreatorMode] = useState<boolean>(() => isAdminSession());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSpeakingVoice, setIsSpeakingVoice] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showClearHistoryModal, setShowClearHistoryModal] = useState(false);
  const [historyClearedBanner, setHistoryClearedBanner] = useState(false);
  const [showXmasModal, setShowXmasModal] = useState(false);

  const openXmasModal = () => {
    triggerHaptic(HAPTIC_PATTERNS.click);
    if (isAudioMuted) {
      setIsAudioMuted(false);
      audio.setMuted(false);
    }
    setShowXmasModal(true);
    audio.playChristmasBlessing(language);
  };

  const closeXmasModal = () => {
    audio.stopChristmasExperience();
    setShowXmasModal(false);
  };

  useEffect(() => {
    return () => {
      audio.stopChristmasExperience();
    };
  }, []);

  useEffect(() => {
    const handleDroneChange = (e: any) => {
      if (e?.detail?.isDroneRunning !== undefined) {
        setIsDroneActive(e.detail.isDroneRunning);
      }
    };
    window.addEventListener("ouija-drone-change", handleDroneChange);
    return () => window.removeEventListener("ouija-drone-change", handleDroneChange);
  }, []);

  useEffect(() => {
    const handleVoiceState = (e: any) => {
      if (e?.detail?.isSpeaking !== undefined) {
        setIsSpeakingVoice(e.detail.isSpeaking);
      }
    };
    window.addEventListener("ouija_voice_state", handleVoiceState);
    return () => window.removeEventListener("ouija_voice_state", handleVoiceState);
  }, []);

  const toggleWelcomeVoice = () => {
    triggerHaptic(HAPTIC_PATTERNS.click);
    if (isSpeakingVoice) {
      audio.stopSpeech();
      setIsSpeakingVoice(false);
    } else {
      audio.initContext();
      audio.playWelcomeSpeech(language, true);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    triggerHaptic(HAPTIC_PATTERNS.click);
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
  };

  useEffect(() => {
    const handleAuthChange = () => {
      const ok = isAuthorizedAdmin();
      setIsAdminAuthorized(ok);
      setIsCreatorMode(ok && isAdminSession());
    };
    const unsubscribeFirebase = subscribeAdminAuth((ok) => {
      setIsAdminAuthorized(ok);
      setIsCreatorMode(ok && isAdminSession());
    });
    window.addEventListener("ouija-admin-auth-change", handleAuthChange);
    return () => {
      unsubscribeFirebase();
      window.removeEventListener("ouija-admin-auth-change", handleAuthChange);
    };
  }, []);

  useEffect(() => {
    const handleCreatorModeChange = (e: any) => {
      if (e?.detail?.isAdmin !== undefined) {
        setIsCreatorMode(e.detail.isAdmin);
      } else {
        setIsCreatorMode(isAdminSession());
      }
    };

    window.addEventListener("ouija-creator-mode-change", handleCreatorModeChange);
    return () => window.removeEventListener("ouija-creator-mode-change", handleCreatorModeChange);
  }, []);

  const handleToggleCreatorMode = () => {
    const nextVal = !isCreatorMode;
    setIsCreatorMode(nextVal);
    setAdminSession(nextVal);
  };

  const handleLogoClick = () => {
    triggerHaptic(HAPTIC_PATTERNS.click);
    if (isAdminAuthorized) {
      setShowAdminConfigModal(true);
    } else {
      setShowAdminUnlockModal(true);
    }
  };

  const toggleSound = () => {
    const nextState = !isAudioMuted;
    setIsAudioMuted(nextState);
    audio.setMuted(nextState);
  };

  const toggleDrone = () => {
    const active = audio.toggleDrone();
    setIsDroneActive(active);
  };

  const locale = language === "en" ? "en-US" : language === "pt" ? "pt-BR" : language === "fr" ? "fr-FR" : language === "it" ? "it-IT" : language === "de" ? "de-DE" : "es-AR";

  const totalVisitsVal = visitsStats?.totalVisits ?? 0;
  const formattedVisits = totalVisitsVal.toLocaleString(locale);
  const onlineVisitorsVal = visitsStats?.onlineVisitors ?? 0;
  const formattedOnline = onlineVisitorsVal.toLocaleString(locale);

  return (
    <>
      {/* Top Header Bar: Clean, Single-row & Uncluttered for Mobile and Desktop */}
      <header className="w-full max-w-4xl flex items-center justify-between gap-2 px-3 sm:px-4 py-2.5 bg-[#0c0816]/90 border border-purple-900/50 rounded-2xl backdrop-blur-md mb-3 shadow-2xl text-purple-200">
        {/* Title / Logo */}
        <div className="flex items-center space-x-2.5 sm:space-x-3 shrink-0">
          <button 
            type="button"
            onClick={handleLogoClick}
            title="Tabla Ouija - Registros Akáshicos"
            className="w-8 h-8 rounded-full bg-purple-950/90 border border-purple-500/60 flex items-center justify-center shadow-[0_0_12px_rgba(168,85,247,0.3)] shrink-0 cursor-pointer hover:border-amber-400 transition animate-mystic-float"
          >
            <span className="text-xs font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-200 via-amber-200 to-purple-200 animate-spectral-shimmer font-cinzel">RA</span>
          </button>
          <div className="leading-tight">
            <h1 className="font-decorative font-bold text-xs sm:text-sm md:text-base text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-purple-100 to-fuchsia-300 animate-spectral-shimmer tracking-wide drop-shadow-[0_0_12px_rgba(192,132,252,0.28)]">
              {t("appTitle")}
            </h1>
            <p className="text-[9px] sm:text-[10px] text-purple-300/85 font-gothic font-medium hidden sm:block tracking-widest uppercase animate-rune-breath">
              {t("appSubtitle")}
            </p>
          </div>
        </div>

        {/* Essential Primary Controls: Visits Badge + Xmas + Language + Settings Button */}
        <div className="flex items-center gap-1.5 sm:gap-2 text-xs font-gothic">
          {/* Visitor Counter Badge */}
          <button
            type="button"
            onClick={() => {
              triggerHaptic(HAPTIC_PATTERNS.click);
              setShowVisitsModal(true);
            }}
            title={t("realVisitsTitle")}
            className="flex items-center space-x-1.5 px-2 sm:px-2.5 py-1.5 rounded-xl bg-purple-950/70 hover:bg-purple-900/70 border border-purple-600/40 hover:border-purple-400/60 text-purple-200 text-xs font-gothic shadow-[0_0_10px_rgba(147,51,247,0.2)] transition cursor-pointer select-none shrink-0"
          >
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <Eye className="w-3.5 h-3.5 text-purple-300 shrink-0" />
            <span className="font-cinzel font-semibold text-purple-100">{formattedVisits}</span>
            <span className="hidden md:inline text-[11px] text-purple-300/80">{t("realVisits")}</span>
            <span className="text-purple-500/70 hidden sm:inline">·</span>
            <span className="font-cinzel font-bold text-emerald-300 hidden sm:inline">{formattedOnline}</span>
          </button>

          {/* Christmas Tree Festive Widget with Vigilant Glowing Lights */}
          <button
            type="button"
            onClick={openXmasModal}
            title="Arbolito Místico de Navidad con Bendición Sonora y Luces Vigilantes"
            className="flex items-center space-x-1 px-2 sm:px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-950/90 via-red-950/80 to-emerald-950/90 border border-emerald-500/60 hover:border-amber-400 text-amber-200 text-xs font-gothic shadow-[0_0_12px_rgba(16,185,129,0.35)] transition cursor-pointer shrink-0"
          >
            <span className="text-sm select-none">🎄</span>
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
          </button>

          {/* Compact Language Selector Dropdown */}
          <LanguageSelector compact />

          {/* Unified Settings / Menu Button */}
          <button
            type="button"
            onClick={() => {
              triggerHaptic(HAPTIC_PATTERNS.click);
              setShowSettingsModal(true);
            }}
            title="Ajustes de Sonido, Bruma, Ayuda y Herramientas"
            className={`flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border font-cinzel font-semibold text-xs transition cursor-pointer shadow-[0_0_12px_rgba(168,85,247,0.25)] shrink-0 ${
              showSettingsModal
                ? "bg-purple-800 text-white border-purple-300"
                : isDroneActive || isSpeakingVoice || fogOn
                ? "bg-purple-950/90 hover:bg-purple-900 border-amber-500/60 text-amber-200"
                : "bg-purple-950/70 hover:bg-purple-900/80 border-purple-700/60 text-purple-200"
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-purple-300" />
            <span className="hidden sm:inline">Ajustes</span>
            {(isDroneActive || isSpeakingVoice || fogOn) && (
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            )}
          </button>
        </div>
      </header>

      {/* Unified Settings & Atmosphere Modal */}
      {showSettingsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in"
          onClick={() => setShowSettingsModal(false)}
        >
          <div
            className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#0d081a] border border-purple-500/50 rounded-3xl p-4 sm:p-6 text-purple-100 shadow-[0_0_60px_rgba(168,85,247,0.35)] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-purple-900/60 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 rounded-xl bg-purple-950/80 border border-purple-600/50 text-purple-300 shadow-[0_0_10px_rgba(168,85,247,0.3)]">
                  <SlidersHorizontal className="w-5 h-5 text-purple-300" />
                </div>
                <div>
                  <h2 className="font-cinzel font-bold text-base sm:text-lg text-purple-100">
                    Ajustes y Atmósfera Mística
                  </h2>
                  <p className="text-[11px] font-gothic text-purple-300/80">
                    Personaliza sonido, visuales, herramientas y memoria
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="p-1.5 rounded-full bg-purple-950/80 text-purple-300 hover:text-white hover:bg-purple-900 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Section 1: Sonido y Atmósfera */}
            <div className="space-y-2">
              <span className="text-[10px] font-cinzel font-bold uppercase tracking-wider text-purple-400 block px-1">
                Sonido y Atmósfera Astral
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {/* Drone Music */}
                <button
                  type="button"
                  onClick={toggleDrone}
                  className={`p-3 rounded-2xl border text-left transition flex items-center justify-between gap-2.5 cursor-pointer ${
                    isDroneActive
                      ? "bg-purple-950/80 border-purple-400 text-purple-100 shadow-[0_0_15px_rgba(168,85,247,0.3)]"
                      : "bg-[#140b24]/60 border-purple-900/50 text-purple-300/70 hover:bg-purple-950/40"
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <div className={`p-2 rounded-xl ${isDroneActive ? "bg-purple-800 text-amber-300" : "bg-purple-950/50 text-purple-400"}`}>
                      <Music className={`w-4 h-4 ${isDroneActive ? "animate-pulse" : ""}`} />
                    </div>
                    <div>
                      <span className="text-xs font-cinzel font-semibold block text-purple-100">Música Etérea</span>
                      <span className="text-[10px] font-gothic opacity-80 block">Frecuencia theta</span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-cinzel font-bold px-2 py-0.5 rounded-lg border ${
                    isDroneActive
                      ? "bg-purple-900/80 border-purple-400 text-amber-200"
                      : "bg-black/30 border-purple-900/60 text-purple-400"
                  }`}>
                    {isDroneActive ? "Activa" : "Pausada"}
                  </span>
                </button>

                {/* Welcome Voice */}
                <button
                  type="button"
                  onClick={toggleWelcomeVoice}
                  className={`p-3 rounded-2xl border text-left transition flex items-center justify-between gap-2.5 cursor-pointer ${
                    isSpeakingVoice
                      ? "bg-amber-950/60 border-amber-400 text-amber-100 shadow-[0_0_15px_rgba(245,158,11,0.3)] animate-pulse"
                      : "bg-[#140b24]/60 border-purple-900/50 text-purple-300/70 hover:bg-purple-950/40"
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <div className={`p-2 rounded-xl ${isSpeakingVoice ? "bg-amber-900/80 text-amber-200" : "bg-purple-950/50 text-purple-400"}`}>
                      <Volume2 className={`w-4 h-4 ${isSpeakingVoice ? "animate-bounce" : ""}`} />
                    </div>
                    <div>
                      <span className="text-xs font-cinzel font-semibold block text-purple-100">Voz de Bienvenida</span>
                      <span className="text-[10px] font-gothic opacity-80 block">Voz solemne masculina</span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-cinzel font-bold px-2 py-0.5 rounded-lg border ${
                    isSpeakingVoice
                      ? "bg-amber-900/80 border-amber-400 text-amber-200"
                      : "bg-black/30 border-purple-900/60 text-purple-400"
                  }`}>
                    {isSpeakingVoice ? "Hablando" : "Escuchar"}
                  </span>
                </button>

                {/* Sound FX */}
                <button
                  type="button"
                  onClick={toggleSound}
                  className={`p-3 rounded-2xl border text-left transition flex items-center justify-between gap-2.5 cursor-pointer ${
                    !isAudioMuted
                      ? "bg-purple-950/80 border-purple-400 text-purple-100 shadow-[0_0_15px_rgba(168,85,247,0.25)]"
                      : "bg-[#140b24]/60 border-purple-900/50 text-purple-300/70 hover:bg-purple-950/40"
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <div className={`p-2 rounded-xl ${!isAudioMuted ? "bg-purple-800 text-purple-200" : "bg-neutral-900 text-neutral-500"}`}>
                      {!isAudioMuted ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                    </div>
                    <div>
                      <span className="text-xs font-cinzel font-semibold block text-purple-100">Efectos de Audio</span>
                      <span className="text-[10px] font-gothic opacity-80 block">Campanas y resonancia</span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-cinzel font-bold px-2 py-0.5 rounded-lg border ${
                    !isAudioMuted
                      ? "bg-purple-900/80 border-purple-400 text-purple-200"
                      : "bg-neutral-900 border-neutral-700 text-neutral-400"
                  }`}>
                    {!isAudioMuted ? "Activos" : "Mute"}
                  </span>
                </button>

                {/* Mystic Fog */}
                <button
                  type="button"
                  onClick={() => setFogOn(!fogOn)}
                  className={`p-3 rounded-2xl border text-left transition flex items-center justify-between gap-2.5 cursor-pointer ${
                    fogOn
                      ? "bg-purple-950/80 border-purple-400 text-purple-100 shadow-[0_0_15px_rgba(168,85,247,0.25)]"
                      : "bg-[#140b24]/60 border-purple-900/50 text-purple-300/70 hover:bg-purple-950/40"
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <div className={`p-2 rounded-xl ${fogOn ? "bg-purple-800 text-purple-200" : "bg-neutral-900 text-neutral-500"}`}>
                      <Moon className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-cinzel font-semibold block text-purple-100">Bruma Mística</span>
                      <span className="text-[10px] font-gothic opacity-80 block">Niebla astral animada</span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-cinzel font-bold px-2 py-0.5 rounded-lg border ${
                    fogOn
                      ? "bg-purple-900/80 border-purple-400 text-purple-200"
                      : "bg-black/30 border-purple-900/60 text-purple-400"
                  }`}>
                    {fogOn ? "Visible" : "Oculta"}
                  </span>
                </button>

                {/* Fullscreen Mode */}
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className={`p-3 rounded-2xl border text-left transition flex items-center justify-between gap-2.5 cursor-pointer sm:col-span-2 ${
                    isFullscreen
                      ? "bg-amber-950/60 border-amber-400 text-amber-100"
                      : "bg-[#140b24]/60 border-purple-900/50 text-purple-300/70 hover:bg-purple-950/40"
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <div className="p-2 rounded-xl bg-purple-950/60 text-purple-300">
                      {isFullscreen ? <Minimize2 className="w-4 h-4 text-amber-300" /> : <Maximize2 className="w-4 h-4 text-purple-300" />}
                    </div>
                    <div>
                      <span className="text-xs font-cinzel font-semibold block text-purple-100">Modo Ritual (Pantalla Completa)</span>
                      <span className="text-[10px] font-gothic opacity-80 block">Inmersión total sin distracciones de pantalla</span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-cinzel font-bold px-2.5 py-0.5 rounded-lg border ${
                    isFullscreen
                      ? "bg-amber-900/80 border-amber-400 text-amber-200"
                      : "bg-black/30 border-purple-900/60 text-purple-300"
                  }`}>
                    {isFullscreen ? "Salir" : "Activar"}
                  </span>
                </button>
              </div>
            </div>

            {/* Section 2: Cosmología y Herramientas */}
            <div className="space-y-2 pt-1 border-t border-purple-900/50">
              <span className="text-[10px] font-cinzel font-bold uppercase tracking-wider text-purple-400 block px-1">
                Cosmología y Herramientas
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {/* Real-time Moon Phase */}
                <div className="p-3 rounded-2xl bg-[#140b24]/70 border border-purple-900/50 flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2.5">
                    <div className="p-2 rounded-xl bg-indigo-950/70 text-indigo-300 border border-indigo-700/50">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-cinzel font-semibold block text-indigo-100">Fase Lunar</span>
                      <span className="text-[10px] font-gothic text-indigo-300/80 block">Influencia sobre el oráculo</span>
                    </div>
                  </div>
                  <MoonPhaseWidget />
                </div>

                {/* Install Mobile PWA App */}
                <div className="p-3 rounded-2xl bg-[#140b24]/70 border border-purple-900/50 flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2.5">
                    <div className="p-2 rounded-xl bg-purple-950/70 text-purple-300 border border-purple-700/50">
                      <Smartphone className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-cinzel font-semibold block text-purple-100">Instalar App</span>
                      <span className="text-[10px] font-gothic text-purple-300/80 block">Acceso directo en celular</span>
                    </div>
                  </div>
                  <PWAInstallButton onOpenPaywall={onOpenPaywall} />
                </div>

                {/* Guide Button */}
                <button
                  type="button"
                  onClick={() => {
                    setShowSettingsModal(false);
                    setShowGuide(true);
                  }}
                  className="p-3 rounded-2xl bg-[#140b24]/70 hover:bg-purple-950/60 border border-purple-900/50 text-left flex items-center justify-between gap-2 cursor-pointer transition sm:col-span-2"
                >
                  <div className="flex items-center space-x-2.5">
                    <div className="p-2 rounded-xl bg-purple-950/70 text-purple-300 border border-purple-700/50">
                      <HelpCircle className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-cinzel font-semibold block text-purple-100">Guía de Uso del Portal</span>
                      <span className="text-[10px] font-gothic text-purple-300/80 block">Aprende a formular preguntas y canalizar los mensajes</span>
                    </div>
                  </div>
                  <span className="text-[11px] font-cinzel font-semibold text-purple-300 px-2 py-0.5 rounded-lg bg-purple-950/80 border border-purple-800">
                    Abrir Guía →
                  </span>
                </button>
              </div>
            </div>

            {/* Section 3: Memoria y Sugerencias */}
            <div className="space-y-2 pt-1 border-t border-purple-900/50">
              <span className="text-[10px] font-cinzel font-bold uppercase tracking-wider text-purple-400 block px-1">
                Soporte y Memoria Local
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {/* Feedback Mailbox */}
                <button
                  type="button"
                  onClick={() => {
                    setShowSettingsModal(false);
                    setShowFeedbackModal(true);
                  }}
                  className="p-3 rounded-2xl bg-[#140b24]/70 hover:bg-amber-950/40 border border-amber-600/40 text-left flex items-center justify-between gap-2 cursor-pointer transition"
                >
                  <div className="flex items-center space-x-2.5">
                    <div className="p-2 rounded-xl bg-amber-950/70 text-amber-300 border border-amber-600/50">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-cinzel font-semibold block text-amber-100">Buzón del Oráculo</span>
                      <span className="text-[10px] font-gothic text-amber-300/80 block">Opiniones y sugerencias</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-cinzel font-semibold text-amber-300">Escribir</span>
                </button>

                {/* Clear Local History */}
                <button
                  type="button"
                  onClick={() => {
                    setShowSettingsModal(false);
                    setHistoryClearedBanner(false);
                    setShowClearHistoryModal(true);
                  }}
                  className="p-3 rounded-2xl bg-[#140b24]/70 hover:bg-red-950/40 border border-red-800/40 text-left flex items-center justify-between gap-2 cursor-pointer transition"
                >
                  <div className="flex items-center space-x-2.5">
                    <div className="p-2 rounded-xl bg-red-950/70 text-red-300 border border-red-700/50">
                      <Trash2 className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-cinzel font-semibold block text-red-100">Limpiar Historial</span>
                      <span className="text-[10px] font-gothic text-red-300/80 block">Borrar lecturas guardadas</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-cinzel font-semibold text-red-300">Borrar</span>
                </button>
              </div>
            </div>

            {/* Section 4: Portal Record & Creator Mode */}
            <div className="pt-2 border-t border-purple-900/50 flex flex-wrap items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setShowSettingsModal(false);
                  setShowVisitsModal(true);
                }}
                className="text-xs font-cinzel text-purple-300/90 hover:text-white flex items-center space-x-1.5 transition cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 text-purple-400" />
                <span>Ver Estadísticas de Tráfico y Visitas ({formattedVisits})</span>
              </button>

              {(isCreatorMode || isAdminAuthorized) && (
                <button
                  type="button"
                  onClick={() => {
                    setShowSettingsModal(false);
                    setShowAdminConfigModal(true);
                  }}
                  className="text-xs font-cinzel text-amber-300 hover:text-amber-100 flex items-center space-x-1.5 transition cursor-pointer"
                >
                  <Shield className="w-3.5 h-3.5 text-amber-400" />
                  <span>Panel del Creador</span>
                </button>
              )}
            </div>

            {/* Close Button */}
            <button
              type="button"
              onClick={() => setShowSettingsModal(false)}
              className="w-full py-2.5 bg-gradient-to-r from-purple-700 to-indigo-600 hover:from-purple-600 hover:to-indigo-500 text-white font-cinzel font-semibold text-xs rounded-2xl transition cursor-pointer mt-2"
            >
              Listo / Volver al Oráculo
            </button>
          </div>
        </div>
      )}

      {/* Guide Modal */}
      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-lg bg-[#0e0a18] border border-purple-500/40 rounded-2xl p-6 text-purple-100 shadow-2xl space-y-4">
            <button
              onClick={() => setShowGuide(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-purple-950 text-purple-300 hover:bg-purple-900 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2 text-purple-200 font-cinzel font-semibold text-lg border-b border-purple-900/50 pb-2">
              <span>{t("guideTitle")}</span>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-purple-200/90 leading-relaxed font-gothic">
              <p>
                <strong>{t("guideStep1Title")}</strong> {t("guideStep1Desc")}
              </p>
              <p>
                <strong>{t("guideStep2Title")}</strong> {t("guideStep2Desc")}
              </p>
              <p>
                <strong>{t("guideStep3Title")}</strong> {t("guideStep3Desc")}
              </p>
              <p>
                <strong>{t("guideStep4Title")}</strong> {t("guideStep4Desc")}
              </p>
            </div>

            <button
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 bg-gradient-to-r from-purple-700 to-indigo-600 hover:from-purple-600 hover:to-indigo-500 text-white font-cinzel font-semibold text-xs rounded-xl transition cursor-pointer"
            >
              {t("enterPortalBtn")}
            </button>
          </div>
        </div>
      )}

      {/* Live Real-Time Visitor Counter Modal */}
      {showVisitsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in overflow-y-auto">
          <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto bg-[#0e0a18] border border-purple-500/40 rounded-2xl p-6 text-purple-100 shadow-2xl space-y-4">
            <button
              onClick={() => setShowVisitsModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-purple-950 text-purple-300 hover:bg-purple-900 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2 text-purple-200 font-cinzel font-semibold text-lg border-b border-purple-900/50 pb-2">
              <Eye className="w-5 h-5 text-emerald-400" />
              <span>{t("visitsModalTitle")}</span>
            </div>

            <div className="p-3 rounded-xl bg-emerald-950/35 border border-emerald-500/40 flex items-center justify-between gap-3">
              <div className="flex items-center space-x-2.5">
                <span className="relative flex h-2.5 w-2.5 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
                <div>
                  <span className="text-xs font-cinzel font-bold text-emerald-200 block">
                    {t("onlineVisitorsTitle")}
                  </span>
                  <span className="text-[10px] font-gothic text-emerald-300/80">
                    {t("onlineExcludingCreator")}
                  </span>
                </div>
              </div>
              <span className="text-2xl font-cinzel font-bold text-emerald-300">
                {formattedOnline}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-purple-950/50 border border-purple-700/40 text-center">
                <span className="text-[10px] uppercase tracking-wider text-purple-300/80 block font-gothic">
                  {t("totalRealVisits")}
                </span>
                <span className="text-2xl font-cinzel font-bold text-purple-100 mt-1 block">
                  {formattedVisits}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-purple-950/50 border border-purple-700/40 text-center">
                <span className="text-[10px] uppercase tracking-wider text-purple-300/80 block font-gothic">
                  {t("visitsToday")}
                </span>
                <span className="text-2xl font-cinzel font-bold text-amber-300 mt-1 block">
                  {(visitsStats?.todayVisits ?? 0).toLocaleString(locale)}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-purple-950/50 border border-purple-700/40 text-center">
                <span className="text-[10px] uppercase tracking-wider text-purple-300/80 block font-gothic">
                  {t("channeledConsultations")}
                </span>
                <span className="text-2xl font-cinzel font-bold text-indigo-200 mt-1 block">
                  {(visitsStats?.totalConsultations ?? 0).toLocaleString(locale)}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-purple-950/50 border border-purple-700/40 text-center">
                <span className="text-[10px] uppercase tracking-wider text-purple-300/80 block font-gothic">
                  {t("portalOfficialRecord")}
                </span>
                <span className="text-2xl font-cinzel font-bold text-emerald-300 mt-1 block">
                  {(visitsStats?.uniqueVisitorsCount ?? 0).toLocaleString(locale)}
                </span>
              </div>
            </div>

            <p className="text-xs text-purple-200/80 leading-relaxed font-gothic">
              {t("portalRecordDesc")}
            </p>

            {(isCreatorMode || isAdminAuthorized) ? (
              <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/40 text-xs text-amber-200 font-gothic space-y-2.5">
                <div className="flex items-center space-x-2 font-semibold">
                  <Shield className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>
                    {isCreatorMode
                      ? `${t("creatorModeActive")} • Consultas ilimitadas activas`
                      : "Acceso de Creador activo • Consultas ilimitadas activas"}
                  </span>
                </div>

                {/* Real Unlock Clicks Summary (visible only to creator) */}
                <div className="p-2.5 rounded-lg bg-black/45 border border-amber-500/30 space-y-1.5">
                  <span className="text-[10px] uppercase tracking-wider font-cinzel font-bold text-amber-300 block">
                    Embudo de Desbloqueo (Clics Reales)
                  </span>
                  <div className="grid grid-cols-3 gap-1.5 text-center">
                    <div className="p-1.5 rounded bg-purple-950/60 border border-purple-700/40">
                      <span className="text-[9px] text-purple-300 block leading-tight">Vieron Precio</span>
                      <span className="text-sm font-cinzel font-bold text-amber-200">
                        {(visitsStats?.unlockStats?.paywallOpens ?? 0).toLocaleString(locale)}
                      </span>
                    </div>
                    <div className="p-1.5 rounded bg-purple-950/60 border border-amber-600/40">
                      <span className="text-[9px] text-amber-200 block leading-tight">Mercado Pago</span>
                      <span className="text-sm font-cinzel font-bold text-amber-300">
                        {(visitsStats?.unlockStats?.mpClicks ?? 0).toLocaleString(locale)}
                      </span>
                    </div>
                    <div className="p-1.5 rounded bg-purple-950/60 border border-sky-600/40">
                      <span className="text-[9px] text-sky-200 block leading-tight">PayPal</span>
                      <span className="text-sm font-cinzel font-bold text-sky-300">
                        {(visitsStats?.unlockStats?.paypalClicks ?? 0).toLocaleString(locale)}
                      </span>
                    </div>
                  </div>
                </div>

                <CountryVisitsCard
                  countries={visitsStats?.countryVisits}
                  locale={locale}
                  compact
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleToggleCreatorMode}
                    className="w-full py-1.5 px-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-100 font-cinzel text-[11px] font-semibold transition cursor-pointer"
                  >
                    {t("toggleCreatorModeBtn")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowVisitsModal(false);
                      if (isAdminAuthorized) {
                        setShowAdminConfigModal(true);
                      } else {
                        setShowAdminUnlockModal(true);
                      }
                    }}
                    className="w-full py-1.5 px-2 rounded-lg bg-purple-900/70 hover:bg-purple-800 border border-purple-500/50 text-purple-100 font-cinzel text-[11px] font-semibold transition cursor-pointer"
                  >
                    Panel del Creador
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(HAPTIC_PATTERNS.click);
                  setShowVisitsModal(false);
                  setShowAdminUnlockModal(true);
                }}
                className="w-full py-2 px-3 rounded-xl bg-amber-950/35 hover:bg-amber-900/50 border border-amber-500/35 text-amber-200 text-xs font-cinzel font-semibold flex items-center justify-center space-x-2 transition cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5 text-amber-400" />
                <span>¿Eres el creador? Activar acceso ilimitado</span>
              </button>
            )}

            <button
              onClick={() => setShowVisitsModal(false)}
              className="w-full py-2.5 bg-gradient-to-r from-purple-700 to-indigo-600 hover:from-purple-600 hover:to-indigo-500 text-white font-cinzel font-semibold text-xs rounded-xl transition cursor-pointer"
            >
              {t("closeRecord")}
            </button>
          </div>
        </div>
      )}

      {/* Exclusive Admin Configuration Modal (ONLY for tarotistasonline@gmail.com) */}
      <AdminConfigModal
        isOpen={showAdminConfigModal}
        onClose={() => setShowAdminConfigModal(false)}
        visitsStats={visitsStats}
        isCreatorMode={isCreatorMode}
        onToggleCreatorMode={handleToggleCreatorMode}
      />

      {/* Admin Unlock Modal (Access with email/PIN) */}
      <AdminUnlockModal
        isOpen={showAdminUnlockModal}
        onClose={() => setShowAdminUnlockModal(false)}
        onSuccess={() => {
          setShowAdminUnlockModal(false);
          setShowAdminConfigModal(true);
        }}
      />

      {/* Feedback / Suggestions Mailbox Modal */}
      <FeedbackModal
        isOpen={showFeedbackModal}
        onClose={() => setShowFeedbackModal(false)}
      />

      {/* Clear All Local History Confirmation Modal */}
      {showClearHistoryModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in"
          onClick={() => setShowClearHistoryModal(false)}
        >
          <div
            className="relative w-full max-w-md bg-[#0e0919] border border-red-500/45 rounded-3xl p-6 text-purple-100 shadow-[0_0_50px_rgba(239,68,68,0.2)] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowClearHistoryModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-purple-950/80 hover:bg-purple-900 text-purple-300 hover:text-white transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center space-x-3 border-b border-purple-900/60 pb-3">
              <div className="p-2.5 rounded-2xl bg-red-950/60 border border-red-500/40 text-red-300">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-cinzel font-bold text-base text-red-200">
                  Limpiar Historial Local
                </h3>
                <p className="text-[11px] font-gothic text-purple-300/80">
                  Borra las lecturas y mensajes guardados en este dispositivo
                </p>
              </div>
            </div>

            {historyClearedBanner ? (
              <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-500/50 text-emerald-200 text-xs font-cinzel font-semibold text-center">
                ✓ Historial limpiado correctamente. El portal quedó listo para nuevas consultas.
              </div>
            ) : (
              <>
                <p className="text-xs font-gothic text-purple-200/90 leading-relaxed">
                  Esta acción eliminará el <strong>Codex de Vidas Pasadas</strong>, la última lectura de <strong>Misión de Vida (Cábala)</strong>, la última <strong>Carta Natal guardada</strong>, las respuestas visibles en el tablero y los <strong>mensajes guardados del Buzón</strong>. Tu pase desbloqueado y el contador global del portal no se alteran.
                </p>
                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowClearHistoryModal(false)}
                    className="px-4 py-2 rounded-xl bg-purple-950 hover:bg-purple-900 border border-purple-700/60 text-purple-200 font-cinzel font-semibold text-xs cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(HAPTIC_PATTERNS.click);
                      audio.stopSpeech();
                      clearAllGrimorio();
                      try {
                        localStorage.removeItem("ouija_past_lives_codex");
                        localStorage.removeItem("ouija_natal_chart_saved_v1");
                        localStorage.removeItem("ouija_kabbalah_mission_v1");
                        localStorage.removeItem("ouija_user_feedback_list");
                      } catch {
                        // ignore
                      }
                      window.dispatchEvent(new CustomEvent("ouija-history-cleared"));
                      setHistoryClearedBanner(true);
                      setTimeout(() => {
                        setHistoryClearedBanner(false);
                        setShowClearHistoryModal(false);
                      }, 1400);
                    }}
                    className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-cinzel font-bold text-xs cursor-pointer flex items-center gap-1.5 shadow"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Confirmar Limpieza</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Christmas Tree Blessing Overlay (Voice + Music Only, No Written Message) */}
      {showXmasModal && (
        <div
          onClick={closeXmasModal}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs p-8 bg-gradient-to-b from-emerald-950/95 via-[#0c0816] to-purple-950/95 border-2 border-emerald-500/60 rounded-3xl shadow-[0_0_45px_rgba(16,185,129,0.45)] relative flex flex-col items-center justify-center space-y-5"
          >
            <button
              type="button"
              onClick={closeXmasModal}
              aria-label="Cerrar"
              className="absolute top-3.5 right-3.5 p-2 rounded-xl bg-purple-900/60 hover:bg-purple-800 text-purple-200 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-emerald-900/60 border-2 border-emerald-400 text-5xl shadow-[0_0_30px_rgba(16,185,129,0.75)] animate-pulse">
              🎄
            </div>
            <div className="flex justify-center gap-3">
              <span className="w-3 h-3 rounded-full bg-red-500 animate-ping"></span>
              <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="w-3 h-3 rounded-full bg-amber-300 animate-ping"></span>
              <span className="w-3 h-3 rounded-full bg-red-400 animate-pulse"></span>
              <span className="w-3 h-3 rounded-full bg-emerald-300 animate-ping"></span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
