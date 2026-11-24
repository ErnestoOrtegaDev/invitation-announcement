"use client";

import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  Baby,
  ChevronDown,
  CalendarDays,
  Clock3,
  Gift,
  Heart,
  MapPin,
  Ruler,
  Shirt,
  Sparkles,
  Star,
  TreePine,
  Volume2,
  VolumeX,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

type RsvpState = "idle" | "sending" | "success" | "error";
type InvitationStage = "closed" | "letter-exiting" | "opened";

const eventDate = new Date("2026-12-22T15:00:00-06:00").getTime();
const pad = (value: number) => String(value).padStart(2, "0");

gsap.registerPlugin(useGSAP);

function useCountdown() {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return useMemo(() => {
    const diff = now === null ? 0 : Math.max(0, eventDate - now);
    return {
      dias: Math.floor(diff / 86_400_000),
      horas: Math.floor((diff / 3_600_000) % 24),
      min: Math.floor((diff / 60_000) % 60),
      seg: Math.floor((diff / 1_000) % 60),
    };
  }, [now]);
}

function FloatingMotifs() {
  const motifs = [Heart, Sparkles, Star, Heart, Sparkles, Heart, Star, Sparkles, Heart, Star, Sparkles, Heart];
  return (
    <div className="floating-motifs" aria-hidden="true">
      {motifs.map((Motif, index) => <Motif key={index} className={`motif motif-${index + 1}`} strokeWidth={1.7} />)}
    </div>
  );
}

export default function InvitationPage() {
  const [stage, setStage] = useState<InvitationStage>("closed");
  const [isAnimating, setIsAnimating] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [rsvp, setRsvp] = useState<RsvpState>("idle");
  const countdown = useCountdown();
  const envelopeRef = useRef<HTMLButtonElement>(null);
  const letterRef = useRef<HTMLSpanElement>(null);
  const flapRef = useRef<HTMLSpanElement>(null);
  const openFlapRef = useRef<HTMLSpanElement>(null);
  const sealRef = useRef<HTMLSpanElement>(null);
  const noteRef = useRef<HTMLParagraphElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useGSAP(() => () => timelineRef.current?.kill(), []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    let frame = 0;
    const updateVolume = () => {
      const fadeSeconds = Math.min(2, (Number.isFinite(audio.duration) ? audio.duration : 4) / 2);
      const fadeIn = Math.min(1, audio.currentTime / fadeSeconds);
      const fadeOut = Number.isFinite(audio.duration) ? Math.min(1, Math.max(0, (audio.duration - audio.currentTime) / fadeSeconds)) : 1;
      audio.volume = 0.3 * Math.max(0, Math.min(fadeIn, fadeOut));
      frame = window.requestAnimationFrame(updateVolume);
    };
    audio.volume = 0;
    frame = window.requestAnimationFrame(updateVolume);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    const lockScroll = stage !== "opened";
    document.documentElement.style.overflowY = lockScroll ? "hidden" : "auto";
    document.body.style.overflowY = lockScroll ? "hidden" : "auto";
    return () => {
      document.documentElement.style.overflowY = "";
      document.body.style.overflowY = "";
    };
  }, [stage]);

  useEffect(() => {
    if (stage !== "opened") return;
    const handleScroll = () => { if (window.scrollY > 40) setHasScrolled(true); };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [stage]);

  function openEnvelope() {
    if (isAnimating || stage === "opened" || stage === "letter-exiting") return;
    const envelope = envelopeRef.current;
    const letter = letterRef.current;
    const flap = flapRef.current;
    const openFlap = openFlapRef.current;
    const seal = sealRef.current;
    const note = noteRef.current;
    if (!envelope || !letter || !flap || !openFlap || !seal || !note) return;

    void audioRef.current?.play().catch(() => setMusicPlaying(false));
    setIsAnimating(true);
    window.scrollTo(0, 0);

    setStage("letter-exiting");
    const letterHint = letter.querySelector("em");
    const timeline = gsap.timeline({
      defaults: { overwrite: "auto" },
      onComplete: () => {
        setStage("opened");
        setIsAnimating(false);
        window.scrollTo(0, 0);
      },
    });
    timelineRef.current = timeline;
    timeline
      .set(letter, { autoAlpha: 1, yPercent: 0, zIndex: 3 })
      .set(openFlap, { autoAlpha: 1, scaleY: 0, transformOrigin: "50% 61%" })
      .to(note, { autoAlpha: 0, duration: 0.12, ease: "power1.out" }, 0)
      .to(letterHint, { autoAlpha: 0, duration: 0.1 }, 0)
      .to(seal, { autoAlpha: 0, duration: 0.16, ease: "power1.out" }, 0)
      .to(flap, { scaleY: 0, transformOrigin: "50% 0%", duration: 0.25, ease: "power2.in" }, 0)
      .set(flap, { autoAlpha: 0 }, 0.25)
      .to(openFlap, { scaleY: 1, duration: 0.3, ease: "power2.out" }, 0.25)
      .to(letter, { yPercent: -68, duration: 1.2, ease: "power2.out" }, 0.65)
      .to(envelope, { scale: 5.5, autoAlpha: 0, duration: 0.72, ease: "power2.in" }, 2.37);
  }

  async function sendRsvp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    setRsvp("sending");
    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!response.ok) throw new Error("No se pudo enviar");
      form.reset();
      setRsvp("success");
    } catch {
      setRsvp("error");
    }
  }

  return (
    <main className={`invitation-flow stage-${stage}`}>
      <audio ref={audioRef} src="/musica_loop.mp3" loop preload="metadata" onPlay={() => setMusicPlaying(true)} onPause={() => setMusicPlaying(false)} />
      <section className="envelope-screen" aria-label="Abrir invitación">
        <FloatingMotifs />
        <button ref={envelopeRef} className="envelope" onClick={openEnvelope} aria-expanded={stage !== "closed"} disabled={isAnimating || stage === "opened" || stage === "letter-exiting"}>
          <span className="envelope-shadow" />
          <span className="envelope-back" />
          <span className="envelope-inner-flap" />
          <span ref={openFlapRef} className="envelope-open-flap" aria-hidden="true" />
          <span ref={letterRef} className="envelope-letter" aria-hidden={stage === "closed"} style={{ visibility: stage === "closed" ? "hidden" : "visible" }}>
            <span className="letter-kicker">Una sorpresa para ti</span>
            <strong>¿Niño o niña?</strong>
            <em>toca para abrir</em>
          </span>
          <span className="envelope-front" />
          <span ref={flapRef} className="envelope-flap" />
          <span ref={sealRef} className="seal"><Heart fill="currentColor" strokeWidth={0} size={15} /></span>
        </button>
        <p ref={noteRef} className="tap-note">Toca el sobre para descubrir los detalles</p>
      </section>

      <section id="invitacion" className="invitation" aria-hidden={stage !== "opened"}>
        <div className="corner corner-one" /><div className="corner corner-two" />
        <p className="eyebrow">Te invitamos a nuestra</p>
        <h1>Revelación<br /><span>de Género</span></h1>
        <p className="lead">Acompáñanos a descubrir<br />si nuestro bebé será niño o niña</p>
        <p className="parent-names">Eduardo Mier Elizalde <span>&amp;</span> Stephanie Domínguez Jiménez</p>

        <div className="bears-wrap">
          <Image src="/images/osos-revelacion-cutout.png" alt="Ositos con globos rosa y azul" className="bears" width={1536} height={1024} priority />
        </div>

        <div className="details-grid" aria-label="Datos del evento">
          <article><CalendarDays /><small>Fecha</small><strong>El 22 de diciembre</strong></article>
          <article><Clock3 /><small>Hora</small><strong>A partir de las 3</strong></article>
          <article><MapPin /><small>Lugar</small><strong>Reserva Icandria</strong></article>
        </div>

        <a className="location-button" href="https://maps.app.goo.gl/j65AmVrcHFZ4QtiB7" target="_blank" rel="noreferrer"><MapPin size={18} /> Ver ubicación</a>

        <div className="countdown" aria-label="Cuenta regresiva">
          <p>Faltan</p>
          <div>
            <b>{pad(countdown.dias)}<small>días</small></b><b>{pad(countdown.horas)}<small>horas</small></b><b>{pad(countdown.min)}<small>min</small></b><b>{pad(countdown.seg)}<small>seg</small></b>
          </div>
        </div>

        <div className="arrival-note"><TreePine aria-hidden="true" /><p><b>Al llegar, deja tu huellita</b><br />Crearemos un arbolito de huellas entre todos.</p></div>

        <div className="extra-info">
          <article><Gift aria-hidden="true" /><b>Regalo</b><span>Sobre con dinero</span></article>
          <article><Shirt aria-hidden="true" /><b>Código de vestimenta</b><span>Beige o café</span><span className="dress-palette" aria-hidden="true"><span className="dress-swatch dress-swatch-beige" /><span className="dress-swatch dress-swatch-coffee" /></span></article>
        </div>

        <section className="baby-update" aria-labelledby="baby-update-title">
          <div className="baby-update-heading"><Baby aria-hidden="true" /><div><p className="eyebrow">Nuestro pequeño milagro</p><h2 id="baby-update-title">Así va creciendo</h2></div></div>
          <div className="timeline" aria-label="Línea del tiempo de crecimiento: semana 16 actual">
            <span className="timeline-line" /><span className="timeline-stop">4</span><span className="timeline-stop">10</span><span className="timeline-stop active">16</span><span className="timeline-stop">40</span>
          </div>
          <div className="growth-now"><span className="avocado" aria-hidden="true" /><div><b>16 SDG · como un aguacate</b><p><Ruler size={14} /> Aproximadamente 11 cm</p></div></div>
        </section>

        <section className="ultrasound-card" aria-labelledby="ultrasound-title">
          <div><p className="eyebrow">Una mirada a nuestro amor</p><h2 id="ultrasound-title">Nuestra ecografía</h2><p>Tan pequeñito y ya tan amado.</p></div>
          <Image src="/images/ecografia_real.jpeg" alt="Ecografía del bebé" width={916} height={716} className="ultrasound-image" />
        </section>

        <section className="rsvp-card" aria-labelledby="rsvp-title">
          <p className="eyebrow">Nos encantará verte</p>
          <h2 id="rsvp-title">Confirmar asistencia</h2>
          <form onSubmit={sendRsvp}>
            <label>Tu nombre<input name="name" placeholder="Escribe tu nombre completo" required maxLength={80} /></label>
            <label>¿Podrás acompañarnos?<select name="attendance" required defaultValue=""><option value="" disabled>Selecciona una opción</option><option value="confirmed">Sí, ahí estaré</option><option value="declined">No podré asistir</option></select></label>
            <label>Número de asistentes<input type="number" name="guests" min="1" max="10" defaultValue="1" required /></label>
            <button className="rsvp-button" disabled={rsvp === "sending"}>{rsvp === "sending" ? "Enviando…" : "Confirmar asistencia"}</button>
          </form>
          {rsvp === "success" && <p className="form-message success">¡Gracias! Tu confirmación quedó registrada.</p>}
          {rsvp === "error" && <p className="form-message error">No se pudo enviar. Intenta nuevamente.</p>}
        </section>

        <p className="closing">Con mucho cariño, te esperamos <Heart fill="currentColor" strokeWidth={0} size={14} /></p>
      </section>
      {stage === "opened" && !hasScrolled && <div className="scroll-hint">Desliza hacia abajo <ChevronDown size={18} aria-hidden="true" /></div>}
      {stage === "opened" && <button type="button" className="music-toggle" onClick={() => { const audio = audioRef.current; if (!audio) return; if (audio.paused) void audio.play().catch(() => setMusicPlaying(false)); else audio.pause(); }} aria-label={musicPlaying ? "Pausar música" : "Reproducir música"} title={musicPlaying ? "Pausar música" : "Reproducir música"}>{musicPlaying ? <Volume2 size={19} /> : <VolumeX size={19} />}</button>}
    </main>
  );
}
