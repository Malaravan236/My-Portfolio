import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

import internconnectImg from "./assets/internconnect.png";
import globalglimpseImg from "./assets/globalglimpse.png";

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

function useMouseSpotlight() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 120, damping: 20, mass: 0.2 });
  const sy = useSpring(y, { stiffness: 120, damping: 20, mass: 0.2 });

  useEffect(() => {
    const onMove = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [x, y]);

  return { sx, sy };
}

function MagneticButton({ children, className = "", onClick }) {
  const ref = useRef(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 240, damping: 18, mass: 0.3 });
  const smy = useSpring(my, { stiffness: 240, damping: 18, mass: 0.3 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const move = (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      mx.set(clamp(dx * 0.18, -14, 14));
      my.set(clamp(dy * 0.18, -14, 14));
    };

    const leave = () => {
      mx.set(0);
      my.set(0);
    };

    el.addEventListener("mousemove", move);
    el.addEventListener("mouseleave", leave);
    return () => {
      el.removeEventListener("mousemove", move);
      el.removeEventListener("mouseleave", leave);
    };
  }, [mx, my]);

  return (
    <motion.button
      ref={ref}
      onClick={onClick}
      style={{ x: smx, y: smy }}
      className={
        "relative group inline-flex items-center gap-2 rounded-2xl px-5 py-3 font-medium " +
        "bg-white/6 border border-white/10 hover:border-white/20 backdrop-blur " +
        "transition shadow-[0_0_0_1px_rgba(255,255,255,.04)] " +
        className
      }
    >
      <span
        className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition duration-300"
        style={{
          background:
            "radial-gradient(120px 60px at 30% 20%, rgba(255,255,255,.20), transparent 60%)",
        }}
      />
      <span className="relative">{children}</span>
      <span className="relative text-white/60 group-hover:text-white/90 transition">
        ↗
      </span>
    </motion.button>
  );
}

function RevealText({ children, delay = 0 }) {
  return (
    <motion.span
      initial={{ y: 18, opacity: 0, filter: "blur(8px)" }}
      whileInView={{ y: 0, opacity: 1, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay }}
      className="inline-block"
    >
      {children}
    </motion.span>
  );
}

function ProjectCard({ title, desc, tech, link, index, img, accent = "violet" }) {
  const glow =
    accent === "cyan"
      ? "rgba(34,211,238,.22)"
      : accent === "emerald"
      ? "rgba(16,185,129,.20)"
      : "rgba(124,58,237,.22)";

  const ring =
    accent === "cyan"
      ? "group-hover:border-cyan-300/30"
      : accent === "emerald"
      ? "group-hover:border-emerald-300/30"
      : "group-hover:border-violet-300/30";

  return (
    <motion.a
      href={link}
      target="_blank"
      rel="noreferrer"
      initial={{ y: 18, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{
        duration: 0.7,
        delay: index * 0.08,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={
        "group relative block overflow-hidden rounded-3xl border border-white/10 " +
        "bg-white/[0.035] p-5 backdrop-blur transition " +
        ring
      }
      style={{
        boxShadow: `0 0 0 1px rgba(255,255,255,.04), 0 0 60px ${glow}`,
      }}
    >
      {/* Neon layers */}
      <div
        className="absolute inset-0 opacity-60"
        style={{
          background:
            "linear-gradient(to bottom, rgba(255,255,255,.06), transparent 30%)," +
            "radial-gradient(500px 220px at 20% 10%, rgba(124,58,237,.18), transparent 60%)," +
            "radial-gradient(500px 220px at 80% 40%, rgba(34,211,238,.12), transparent 60%)",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.10]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.18) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />

      {/* Image */}
      {img && (
        <div className="relative mb-4 overflow-hidden rounded-2xl border border-white/10 bg-black/30">
          <img
            src={img}
            alt={title}
            className="h-44 w-full object-cover opacity-90 group-hover:opacity-100 transition"
          />
          <div
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition duration-500"
            style={{
              background:
                "radial-gradient(320px 160px at 30% 20%, rgba(255,255,255,.16), transparent 60%)",
            }}
          />
        </div>
      )}

      {/* Content */}
      <div className="relative">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
          <span className="text-white/50 group-hover:text-white/90 transition">
            View →
          </span>
        </div>

        <p className="mt-2 text-white/70 leading-relaxed">{desc}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {tech.map((t) => (
            <span
              key={t}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-white/70"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </motion.a>
  );
}

export default function App() {
  const { sx, sy } = useMouseSpotlight();
  const [time, setTime] = useState("");

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const projects = useMemo(
    () => [
      {
        title: "Internship Management System (InternConnect)",
        desc: "Internship listings + apply flow + application tracking + admin management. Built with Django + MySQL.",
        tech: ["React", "Django", "MySQL", "JWT"],
        img: internconnectImg,
        link: "#",
        accent: "violet",
      },
      {
        title: "News Aggregator (GlobalGlimpse)",
        desc: "News feed + country news + weather + categories. Clean UI + fast content browsing.",
        tech: ["React", "REST API", "Filters", "UI/UX"],
        img: globalglimpseImg,
        link: "#",
        accent: "cyan",
      },
      {
        title: "Diabetes Retinopathy Detection",
        desc: "Deep learning model to detect diabetic retinopathy from retinal images with optimization-based tuning.",
        tech: ["Python", "Deep Learning", "Model Tuning"],
        img: null,
        link: "#",
        accent: "emerald",
      },
    ],
    []
  );

  return (
    <div className="grain min-h-screen text-white">
      {/* Spotlight cursor */}
      <motion.div
        className="pointer-events-none fixed inset-0"
        style={{
          background: `radial-gradient(520px 380px at ${sx}px ${sy}px, rgba(99,102,241,0.20), transparent 60%)`,
        }}
      />

      {/* Top Nav */}
      <div className="sticky top-0 z-50 backdrop-blur border-b border-white/10 bg-black/30">
        <div className="mx-auto max-w-6xl px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-2xl bg-white/8 border border-white/10 grid place-items-center">
              ✦
            </div>
            <div className="leading-tight">
              <div className="font-semibold tracking-tight">Malaravan R</div>
              <div className="text-xs text-white/60">Neon Portfolio • {time}</div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6 text-white/70">
            <a className="hover:text-white transition" href="#work">Work</a>
            <a className="hover:text-white transition" href="#skills">Skills</a>
            <a className="hover:text-white transition" href="#contact">Contact</a>
          </div>

          <MagneticButton
            className="text-sm"
            onClick={() =>
              document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })
            }
          >
            Hire Me
          </MagneticButton>
        </div>
      </div>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-5 pt-16 pb-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="relative overflow-hidden rounded-[2.25rem] border border-white/10 bg-white/[0.04]"
        >
          <div
            className="absolute inset-0 opacity-80"
            style={{
              background:
                "radial-gradient(900px 500px at 20% 10%, rgba(124,58,237,.28), transparent 60%)," +
                "radial-gradient(700px 420px at 80% 40%, rgba(34,211,238,.18), transparent 55%)," +
                "radial-gradient(500px 420px at 60% 90%, rgba(16,185,129,.10), transparent 60%)",
            }}
          />

          <div className="relative p-8 md:p-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-4 py-2 text-sm text-white/70">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Available for internships / fresher roles
            </div>

            <h1 className="mt-6 text-4xl md:text-6xl font-semibold tracking-tight leading-[1.05]">
              <RevealText>Neon</RevealText>{" "}
              <span className="text-white/70">
                <RevealText delay={0.08}>Craft</RevealText>
              </span>{" "}
              <RevealText delay={0.12}>Full Stack</RevealText>{" "}
              <span className="text-white/70">
                <RevealText delay={0.16}>Apps</RevealText>
              </span>{" "}
              <RevealText delay={0.20}>with</RevealText>{" "}
              <span className="text-white/70">
                <RevealText delay={0.24}>motion</RevealText>
              </span>
              .
            </h1>

            <p className="mt-5 max-w-2xl text-white/70 leading-relaxed">
              I’m <span className="text-white/90">Malaravan R</span> — Full Stack Developer,
              strong in <span className="text-white/90">Python, Java, DBMS</span>.
              I build modern products with smooth UI + solid backend logic.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <MagneticButton
                className="w-full sm:w-auto"
                onClick={() =>
                  document.getElementById("work")?.scrollIntoView({ behavior: "smooth" })
                }
              >
                See My Work
              </MagneticButton>
              <MagneticButton
                className="w-full sm:w-auto"
                onClick={() => window.open("https://github.com/Malaravan236", "_blank")}
              >
                GitHub
              </MagneticButton>
            </div>

            <motion.div
              className="mt-10 grid gap-3 md:grid-cols-3"
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-10%" }}
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.08 } },
              }}
            >
              {[
                { k: "1", t: "Neon UI Motion", d: "Micro-interactions + cyber glow." },
                { k: "2", t: "Backend + DBMS", d: "Django APIs, MySQL design & auth." },
                { k: "3", t: "Placement Ready", d: "Projects built like real tasks." },
              ].map((x) => (
                <motion.div
                  key={x.k}
                  variants={{
                    hidden: { y: 18, opacity: 0 },
                    show: { y: 0, opacity: 1 },
                  }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  className="rounded-3xl border border-white/10 bg-black/20 p-5"
                >
                  <div className="text-white/60 text-sm">0{x.k}</div>
                  <div className="mt-1 font-semibold">{x.t}</div>
                  <div className="mt-2 text-white/70 text-sm">{x.d}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Work */}
      <section id="work" className="mx-auto max-w-6xl px-5 py-12">
        <div className="flex items-end justify-between gap-6">
          <div>
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">
              Selected Work
            </h2>
            <p className="mt-2 text-white/70 max-w-xl">
              Your project screenshots with neon hover glow.
            </p>
          </div>
          <div className="hidden md:block text-white/60 text-sm">
            Hover cards for glow ✨
          </div>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {projects.map((p, i) => (
            <ProjectCard key={p.title} {...p} index={i} />
          ))}
        </div>
      </section>

      {/* Skills */}
      <section id="skills" className="mx-auto max-w-6xl px-5 py-12">
        <div className="rounded-[2.25rem] border border-white/10 bg-white/[0.04] p-8 md:p-10">
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">
            Skills
          </h2>
          <p className="mt-2 text-white/70 max-w-2xl">
            Python • Java • Full Stack • DBMS
          </p>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              ["Programming", ["Python", "Java"]],
              ["Full Stack", ["React", "Django", "HTML/CSS/JS", "REST APIs"]],
              ["Database", ["DBMS", "MySQL", "MongoDB"]],
            ].map(([head, items]) => (
              <div
                key={head}
                className="rounded-3xl border border-white/10 bg-black/20 p-6"
              >
                <div className="font-semibold">{head}</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {items.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-white/5 border border-white/10 px-3 py-1 text-sm text-white/70"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="mx-auto max-w-6xl px-5 pb-20 pt-6">
        <div className="rounded-[2.25rem] border border-white/10 bg-white/[0.04] p-8 md:p-12">
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">
            Contact
          </h2>
          <p className="mt-2 text-white/70 max-w-2xl">
            Want a demo link or GitHub links added to each project? Send me your URLs.
          </p>

          <div className="mt-7 flex flex-col sm:flex-row gap-3">
            <MagneticButton onClick={() => (window.location.href = "mailto:malaravan236@gmail.com")}>
              Email Me
            </MagneticButton>
            <MagneticButton onClick={() => window.open("https://www.linkedin.com/in/malaravan-r-b70480304/", "_blank")}>
              LinkedIn
            </MagneticButton>
            <MagneticButton onClick={() => window.open("https://github.com/Malaravan236", "_blank")}>
              GitHub
            </MagneticButton>
          </div>

          <div className="mt-10 text-white/50 text-sm">
            © {new Date().getFullYear()} Malaravan R • Neon Cyber Portfolio
          </div>
        </div>
      </section>
    </div>
  );
}
