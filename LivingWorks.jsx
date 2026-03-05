import { useState, useEffect } from "react";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Cormorant+Garamond:wght@300;400;600&family=Space+Mono:wght@400;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --soil: #1a1208;
    --bark: #2d1f0e;
    --moss: #3d5c2a;
    --leaf: #5a8a3c;
    --fern: #7fb05a;
    --gold: #c8a84b;
    --cream: #f0e8d0;
    --ember: #c45a1a;
  }

  html { scroll-behavior: smooth; }

  body {
    background: var(--soil);
    color: var(--cream);
    font-family: 'Cormorant Garamond', serif;
    overflow-x: hidden;
  }

  .spiral-bg {
    position: fixed;
    top: 0; left: 0;
    width: 100vw; height: 100vh;
    pointer-events: none;
    z-index: 0;
    opacity: 0.05;
  }

  /* NAV */
  nav {
    position: fixed;
    top: 0; left: 0; right: 0;
    z-index: 100;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.5rem 4rem;
    background: linear-gradient(to bottom, rgba(26,18,8,0.97), transparent);
  }
  .nav-logo {
    font-family: 'Playfair Display', serif;
    font-size: 1.4rem;
    letter-spacing: 0.15em;
    color: var(--gold);
    text-transform: uppercase;
  }
  .nav-links { display: flex; gap: 2.5rem; list-style: none; }
  .nav-links a {
    font-family: 'Space Mono', monospace;
    font-size: 0.7rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--cream);
    text-decoration: none;
    opacity: 0.7;
    transition: opacity 0.3s, color 0.3s;
  }
  .nav-links a:hover { opacity: 1; color: var(--gold); }

  /* HERO */
  .hero {
    position: relative;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 8rem 2rem 4rem;
    z-index: 1;
  }
  .hero-eyebrow {
    font-family: 'Space Mono', monospace;
    font-size: 0.65rem;
    letter-spacing: 0.4em;
    text-transform: uppercase;
    color: var(--fern);
    margin-bottom: 2rem;
    opacity: 0;
    animation: fadeUp 1s ease 0.3s forwards;
  }
  .hero-title {
    font-family: 'Playfair Display', serif;
    font-size: clamp(3.5rem, 8vw, 8rem);
    line-height: 1.05;
    color: var(--cream);
    max-width: 900px;
    opacity: 0;
    animation: fadeUp 1.1s ease 0.5s forwards;
  }
  .hero-title em { font-style: italic; color: var(--gold); }
  .hero-subtitle {
    margin-top: 2rem;
    font-size: clamp(1.1rem, 2vw, 1.4rem);
    font-weight: 300;
    color: var(--cream);
    opacity: 0;
    max-width: 620px;
    line-height: 1.7;
    animation: fadeUp 1.1s ease 0.8s forwards;
  }
  .hero-cta {
    margin-top: 3.5rem;
    display: flex;
    gap: 1.5rem;
    opacity: 0;
    animation: fadeUp 1.1s ease 1s forwards;
  }

  /* BUTTONS */
  .btn-primary {
    padding: 1rem 2.5rem;
    background: var(--moss);
    color: var(--cream);
    border: 1px solid var(--leaf);
    font-family: 'Space Mono', monospace;
    font-size: 0.7rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    cursor: pointer;
    transition: all 0.4s;
    text-decoration: none;
    display: inline-block;
  }
  .btn-primary:hover { background: var(--leaf); transform: translateY(-2px); box-shadow: 0 8px 32px rgba(90,138,60,0.3); }
  .btn-secondary {
    padding: 1rem 2.5rem;
    background: transparent;
    color: var(--gold);
    border: 1px solid var(--gold);
    font-family: 'Space Mono', monospace;
    font-size: 0.7rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    cursor: pointer;
    transition: all 0.4s;
    text-decoration: none;
    display: inline-block;
  }
  .btn-secondary:hover { background: rgba(200,168,75,0.1); transform: translateY(-2px); }

  /* DIVIDER */
  .divider {
    width: 100%; height: 1px;
    background: linear-gradient(to right, transparent, var(--moss), transparent);
    margin: 0 auto;
    max-width: 600px;
    position: relative; z-index: 1;
  }

  /* SECTIONS */
  section {
    position: relative;
    z-index: 1;
    padding: 8rem 4rem;
    max-width: 1200px;
    margin: 0 auto;
  }
  .section-tag {
    font-family: 'Space Mono', monospace;
    font-size: 0.6rem;
    letter-spacing: 0.4em;
    text-transform: uppercase;
    color: var(--fern);
    margin-bottom: 1.5rem;
  }
  .section-title {
    font-family: 'Playfair Display', serif;
    font-size: clamp(2rem, 4vw, 3.5rem);
    line-height: 1.2;
    color: var(--cream);
    margin-bottom: 2rem;
  }
  .section-title em { color: var(--gold); font-style: italic; }
  .section-body {
    font-size: 1.15rem;
    line-height: 1.9;
    font-weight: 300;
    color: rgba(240,232,208,0.8);
    max-width: 680px;
  }

  /* CONTRAST GRID */
  .contrast-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0;
    margin: 4rem auto;
    max-width: 1200px;
    border: 1px solid rgba(200,168,75,0.2);
    position: relative; z-index: 1;
  }
  .contrast-col { padding: 4rem; position: relative; }
  .contrast-col.dead { background: rgba(45,31,14,0.5); border-right: 1px solid rgba(200,168,75,0.15); }
  .contrast-col.living { background: rgba(61,92,42,0.15); }
  .contrast-label {
    font-family: 'Space Mono', monospace;
    font-size: 0.65rem;
    letter-spacing: 0.3em;
    text-transform: uppercase;
    margin-bottom: 2rem;
  }
  .contrast-col.dead .contrast-label { color: #8a6a4a; }
  .contrast-col.living .contrast-label { color: var(--fern); }
  .contrast-heading {
    font-family: 'Playfair Display', serif;
    font-size: 1.8rem;
    margin-bottom: 2rem;
  }
  .contrast-col.dead .contrast-heading { color: #8a6a4a; }
  .contrast-col.living .contrast-heading { color: var(--gold); }
  .contrast-list { list-style: none; display: flex; flex-direction: column; gap: 1rem; }
  .contrast-list li { font-size: 1rem; line-height: 1.6; font-weight: 300; padding-left: 1.5rem; position: relative; }
  .contrast-col.dead .contrast-list li { color: rgba(138,106,74,0.8); }
  .contrast-col.dead .contrast-list li::before { content: '—'; position: absolute; left: 0; color: #8a6a4a; }
  .contrast-col.living .contrast-list li { color: rgba(240,232,208,0.85); }
  .contrast-col.living .contrast-list li::before { content: '◈'; position: absolute; left: 0; color: var(--fern); font-size: 0.75rem; top: 3px; }

  /* MANIFESTO QUOTE */
  .manifesto-quote {
    position: relative;
    padding: 7rem 4rem;
    text-align: center;
    z-index: 1;
    overflow: hidden;
  }
  .manifesto-quote::before {
    content: '';
    position: absolute; inset: 0;
    background: radial-gradient(ellipse at center, rgba(61,92,42,0.2) 0%, transparent 70%);
  }
  .quote-mark {
    font-family: 'Playfair Display', serif;
    font-size: 8rem;
    color: var(--moss);
    line-height: 0.5;
    margin-bottom: 1rem;
    display: block;
  }
  .quote-text {
    font-family: 'Playfair Display', serif;
    font-size: clamp(1.5rem, 3vw, 2.5rem);
    font-style: italic;
    line-height: 1.5;
    color: var(--cream);
    max-width: 800px;
    margin: 0 auto 2rem;
    position: relative;
  }
  .quote-attr {
    font-family: 'Space Mono', monospace;
    font-size: 0.65rem;
    letter-spacing: 0.3em;
    text-transform: uppercase;
    color: var(--gold);
  }

  /* PILLARS */
  .pillars {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 2px;
    margin: 4rem 0;
  }
  .pillar {
    padding: 3rem 2.5rem;
    background: rgba(45,31,14,0.3);
    border: 1px solid rgba(200,168,75,0.1);
    transition: all 0.4s;
    cursor: default;
  }
  .pillar:hover { background: rgba(61,92,42,0.15); border-color: rgba(90,138,60,0.4); transform: translateY(-4px); }
  .pillar-num { font-family: 'Space Mono', monospace; font-size: 0.6rem; letter-spacing: 0.3em; color: var(--fern); margin-bottom: 1.5rem; }
  .pillar-title { font-family: 'Playfair Display', serif; font-size: 1.4rem; color: var(--gold); margin-bottom: 1rem; line-height: 1.3; }
  .pillar-text { font-size: 0.95rem; line-height: 1.8; font-weight: 300; color: rgba(240,232,208,0.7); }

  /* FULL-WIDTH BAND */
  .band {
    position: relative; z-index: 1;
    padding: 6rem 4rem;
    background: rgba(45,31,14,0.4);
    border-top: 1px solid rgba(200,168,75,0.1);
    border-bottom: 1px solid rgba(200,168,75,0.1);
  }
  .band-inner { max-width: 1200px; margin: 0 auto; }

  /* PROBLEM STATEMENT */
  .problem-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 5rem;
    align-items: start;
    margin-top: 3rem;
  }
  .problem-stat {
    border-left: 2px solid var(--ember);
    padding-left: 2rem;
    margin-bottom: 2.5rem;
  }
  .problem-stat-num {
    font-family: 'Playfair Display', serif;
    font-size: 3.5rem;
    color: var(--ember);
    line-height: 1;
    margin-bottom: 0.5rem;
  }
  .problem-stat-label {
    font-family: 'Space Mono', monospace;
    font-size: 0.65rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: rgba(240,232,208,0.6);
    margin-bottom: 0.75rem;
  }
  .problem-stat-desc { font-size: 1rem; line-height: 1.7; font-weight: 300; color: rgba(240,232,208,0.7); }

  /* PLATFORM FEATURES */
  .platform-features {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
    margin-top: 4rem;
  }
  .feature-card {
    padding: 2.5rem;
    border: 1px solid rgba(90,138,60,0.2);
    background: rgba(61,92,42,0.08);
    transition: all 0.4s;
  }
  .feature-card:hover { border-color: rgba(90,138,60,0.5); background: rgba(61,92,42,0.15); }
  .feature-icon { font-size: 2rem; margin-bottom: 1.5rem; display: block; }
  .feature-title { font-family: 'Playfair Display', serif; font-size: 1.3rem; color: var(--gold); margin-bottom: 1rem; }
  .feature-text { font-size: 0.95rem; line-height: 1.8; font-weight: 300; color: rgba(240,232,208,0.7); }

  /* PROCESS STEPS */
  .process-steps {
    display: flex;
    flex-direction: column;
    gap: 0;
    margin-top: 4rem;
    position: relative;
  }
  .process-steps::before {
    content: '';
    position: absolute;
    left: 2.25rem;
    top: 0; bottom: 0;
    width: 1px;
    background: linear-gradient(to bottom, var(--moss), transparent);
  }
  .process-step {
    display: flex;
    gap: 3rem;
    padding: 2.5rem 0;
    border-bottom: 1px solid rgba(200,168,75,0.08);
  }
  .process-step:last-child { border-bottom: none; }
  .step-num {
    width: 4.5rem;
    height: 4.5rem;
    border: 1px solid var(--moss);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Space Mono', monospace;
    font-size: 0.7rem;
    color: var(--fern);
    flex-shrink: 0;
    background: var(--soil);
    position: relative;
    z-index: 1;
  }
  .step-content { padding-top: 0.75rem; }
  .step-title { font-family: 'Playfair Display', serif; font-size: 1.4rem; color: var(--cream); margin-bottom: 0.75rem; }
  .step-text { font-size: 1rem; line-height: 1.8; font-weight: 300; color: rgba(240,232,208,0.7); }

  /* TESTIMONIAL / PRINCIPLE CARDS */
  .principle-cards {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1.5rem;
    margin-top: 4rem;
  }
  .principle-card {
    padding: 2.5rem 2rem;
    background: rgba(26,18,8,0.6);
    border: 1px solid rgba(200,168,75,0.12);
    position: relative;
    overflow: hidden;
  }
  .principle-card::after {
    content: '';
    position: absolute;
    bottom: 0; left: 0; right: 0;
    height: 2px;
    background: linear-gradient(to right, var(--moss), var(--gold));
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 0.4s;
  }
  .principle-card:hover::after { transform: scaleX(1); }
  .principle-card-icon { font-size: 1.5rem; margin-bottom: 1.25rem; display: block; }
  .principle-card-quote {
    font-family: 'Playfair Display', serif;
    font-size: 1.05rem;
    font-style: italic;
    line-height: 1.7;
    color: rgba(240,232,208,0.9);
    margin-bottom: 1.5rem;
  }
  .principle-card-source {
    font-family: 'Space Mono', monospace;
    font-size: 0.55rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--fern);
  }

  /* DISCIPLINES */
  .disciplines { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 3rem; }
  .discipline-tag {
    padding: 0.5rem 1.2rem;
    border: 1px solid rgba(90,138,60,0.4);
    font-family: 'Space Mono', monospace;
    font-size: 0.6rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--fern);
    transition: all 0.3s;
    cursor: default;
  }
  .discipline-tag:hover { background: rgba(61,92,42,0.3); border-color: var(--leaf); color: var(--cream); }

  /* ROADMAP */
  .roadmap {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 2px;
    margin-top: 4rem;
  }
  .roadmap-phase {
    padding: 3rem 2rem;
    background: rgba(45,31,14,0.3);
    border: 1px solid rgba(200,168,75,0.08);
    position: relative;
  }
  .roadmap-phase.active {
    background: rgba(61,92,42,0.15);
    border-color: rgba(90,138,60,0.3);
  }
  .phase-label {
    font-family: 'Space Mono', monospace;
    font-size: 0.6rem;
    letter-spacing: 0.3em;
    text-transform: uppercase;
    color: var(--fern);
    margin-bottom: 1rem;
  }
  .phase-title {
    font-family: 'Playfair Display', serif;
    font-size: 1.3rem;
    color: var(--gold);
    margin-bottom: 1.5rem;
    line-height: 1.3;
  }
  .phase-items { list-style: none; display: flex; flex-direction: column; gap: 0.75rem; }
  .phase-items li {
    font-size: 0.9rem;
    line-height: 1.6;
    font-weight: 300;
    color: rgba(240,232,208,0.65);
    padding-left: 1.25rem;
    position: relative;
  }
  .phase-items li::before { content: '→'; position: absolute; left: 0; color: var(--moss); }

  /* CTA SECTION */
  .cta-section {
    text-align: center;
    padding: 8rem 4rem;
    position: relative;
    z-index: 1;
  }
  .cta-section::before {
    content: '';
    position: absolute; inset: 0;
    background: linear-gradient(to bottom, transparent, rgba(45,31,14,0.4), transparent);
    z-index: -1;
  }

  /* FOOTER */
  footer {
    border-top: 1px solid rgba(200,168,75,0.15);
    padding: 3rem 4rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    position: relative;
    z-index: 1;
  }
  .footer-logo { font-family: 'Playfair Display', serif; font-size: 1.1rem; color: var(--gold); letter-spacing: 0.15em; }
  .footer-copy { font-family: 'Space Mono', monospace; font-size: 0.6rem; letter-spacing: 0.15em; color: rgba(240,232,208,0.3); }

  /* ANIMATIONS */
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(30px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes spiralPulse {
    0%, 100% { opacity: 0.04; }
    50%       { opacity: 0.08; }
  }
  .spiral-bg svg { animation: spiralPulse 8s ease-in-out infinite; }

  .fade-in { opacity: 0; transform: translateY(40px); transition: opacity 0.8s ease, transform 0.8s ease; }
  .fade-in.visible { opacity: 1; transform: translateY(0); }

  @media (max-width: 900px) {
    nav { padding: 1.5rem 2rem; }
    .nav-links { display: none; }
    section { padding: 5rem 1.5rem; }
    .band { padding: 4rem 1.5rem; }
    .contrast-grid, .problem-grid, .platform-features, .principle-cards, .roadmap { grid-template-columns: 1fr; }
    .pillars { grid-template-columns: 1fr; }
    .contrast-col.dead { border-right: none; border-bottom: 1px solid rgba(200,168,75,0.15); }
    footer { flex-direction: column; gap: 1rem; text-align: center; }
    .process-steps::before { display: none; }
    .cta-section { padding: 5rem 1.5rem; }
  }
`;

function SpiralBg() {
  return (
    <div className="spiral-bg">
      <svg viewBox="0 0 1440 900" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        {[...Array(6)].map((_, i) => (
          <path key={i}
            d={`M ${720 + i*30} ${450 + i*20} Q ${900 + i*40} ${300 - i*30}, ${1100 + i*50} ${450 + i*20} Q ${900 + i*40} ${650 + i*40}, ${600 - i*30} ${500 + i*30} Q ${400 - i*40} ${300 - i*30}, ${580 - i*20} ${200 - i*40} Q ${800 - i*10} ${100 - i*50}, ${1050 + i*30} ${200 - i*40}`}
            fill="none" stroke="#7fb05a"
            strokeWidth={i === 0 ? "1.5" : "1"}
            opacity={1 - i * 0.12}
          />
        ))}
        {[400, 250, 160, 100, 60].map((size, i) => (
          <rect key={`r${i}`} x={720 - size/2} y={450 - size/2}
            width={size} height={size}
            fill="none" stroke="#c8a84b"
            strokeWidth="0.5" opacity={0.3 - i * 0.04}
          />
        ))}
      </svg>
    </div>
  );
}

function useScrollFadeIn() {
  useEffect(() => {
    const els = document.querySelectorAll(".fade-in");
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("visible"); }),
      { threshold: 0.12 }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);
}

const pillars = [
  { num: "01", title: "Symbiotic Design", text: "Design environments, not objects. Define conditions and relationships — then let form emerge from what life already knows how to build." },
  { num: "02", title: "Regenerative Systems", text: "Every structure should grow, adapt, and repair itself over time. Anything that does not grow is decaying. Build systems that renew." },
  { num: "03", title: "Decentralized Making", text: "No centralized factories. No fragile monoculture supply chains. Local growth, adaptive production, regionally unique forms — beauty from place." },
  { num: "04", title: "Spiral Over Block", text: "Fibonacci patterns over rigid grids. Decentralization over central command. Relationship over hierarchy. The spiral is the shape of freedom." },
  { num: "05", title: "Stewardship", text: "Humanity was never meant to rule nature. We were meant to shepherd it — to guide without domination, and to serve the health of the whole." },
  { num: "06", title: "Living Cognition", text: "Architecture shapes thought. Dead spaces produce dead thinking. When structures live, communities self-organize and power dissolves into participation." },
];

const problems = [
  { num: "52%", label: "Agricultural soil degraded globally", desc: "Modern monoculture has stripped living complexity from the land that feeds civilization. Dead soil is the foundation of a dying food system." },
  { num: "68%", label: "Species lost since 1970", desc: "The collapse of biodiversity is not a side effect of industrial design — it is its logical conclusion. Control demands uniformity. Uniformity kills life." },
  { num: "40%", label: "Buildings use global energy output", desc: "Dead structures built from dead materials require constant energy to maintain. Living architecture regenerates. Dead architecture only consumes." },
  { num: "3×", label: "More fragile supply chains post-pandemic", desc: "Centralized production is brittle by design. A single shock collapses the entire chain. Decentralized, local living systems are self-healing by nature." },
];

const features = [
  { icon: "🌿", title: "Condition-Based Design", text: "Instead of drawing shapes, you define energy flows, nutrient cycles, growth constraints, and environmental context. The system simulates what wants to emerge — not what you force into being." },
  { icon: "🔬", title: "Bio-Inspired Materials", text: "Access a library of living and bio-inspired materials — mycelium composites, grown wood, bacterial cellulose — with real performance data and ecological profiles." },
  { icon: "🌀", title: "Emergence Simulation", text: "Watch your system grow over simulated time. See how structures adapt to stress, how communities self-organize, and how beauty emerges from place rather than being imposed on it." },
  { icon: "🕸", title: "Decentralized Networks", text: "Design manufacturing and supply as living networks. No single point of failure. Regional nodes that adapt, self-repair, and grow according to local conditions." },
];

const processSteps = [
  { num: "I", title: "Define the Conditions", text: "You do not begin by drawing. You begin by listening. What are the climate conditions? The nutrient flows? The structural stresses? The human needs? LivingWorks translates these inputs into a living parameter set." },
  { num: "II", title: "Invite Emergence", text: "The system runs forward in simulated time, growing possible forms from your conditions. You observe, not command. You ask: what does life want to build here? Then you shape the invitation." },
  { num: "III", title: "Cultivate the Form", text: "Refinement is gardening, not engineering. You adjust conditions, prune constraints, and let the most resilient, beautiful forms rise. Every iteration deepens your understanding of the living grammar beneath." },
  { num: "IV", title: "Grow the Real Thing", text: "Output is not a blueprint — it is a growth protocol. Instructions for living systems: seed mixes, mycelial networks, bamboo scaffold sequences, bio-mineral deposition. The structure grows itself." },
];

const principles = [
  { icon: "🌱", quote: "The industrial age was a necessary death. We could not have learned how life works without first dissecting it. But dissection is not the goal of medicine.", source: "LivingWorks Manifesto — On the Necessary Death" },
  { icon: "🌊", quote: "DNA is not a blueprint. It is a grammar. Ecosystems are not machines. They are conversations. If we understand this code, we do not control life — we collaborate with it.", source: "LivingWorks Manifesto — Nature Has a Code" },
  { icon: "🌀", quote: "You do not command life. You listen to it. You do not force outcomes. You invite emergence. Anything that is not growing is decaying.", source: "LivingWorks Manifesto — The Living Age" },
  { icon: "🕊", quote: "The thorns must remember their purpose. In any living system, no part is above another. Every part is equal in worth but distinct in function.", source: "LivingWorks Manifesto — On Systems and Kings" },
  { icon: "🔥", quote: "The green flame does not kill life. It kills what is already dead. It purifies. It renews. It returns decay back into growth.", source: "LivingWorks Manifesto — The Green Flame" },
  { icon: "🌍", quote: "Humanity was never meant to be a pest upon the Earth. We became one only when we forgot who we were. We were meant to be guides. Listeners. Stewards.", source: "LivingWorks Manifesto — The Restoration" },
];

const disciplines = [
  "Architecture", "Bioinformatics", "Civil Engineering", "AI & Machine Learning",
  "Linguistics", "Economics", "Philosophy", "Political Science",
  "Computer Science", "Daoism", "Systems Ecology", "Myth & Media",
  "Spontaneous Order", "Regenerative Agriculture",
];

const roadmap = [
  {
    label: "Phase I — Now",
    title: "Research & Framework",
    active: true,
    items: [
      "Assemble multidisciplinary founding team",
      "Map nature's design grammar across scales",
      "Prototype bio-material performance database",
      "Establish ecological modeling partnerships",
    ],
  },
  {
    label: "Phase II — Year 1–2",
    title: "Platform Alpha",
    active: false,
    items: [
      "LivingWorks CAD alpha — condition-based design",
      "Emergence simulation engine (ML-powered)",
      "Pilot living architecture projects",
      "Decentralized biomanufacturing pilot nodes",
    ],
  },
  {
    label: "Phase III — Year 3+",
    title: "Ecosystem Deployment",
    active: false,
    items: [
      "Full platform release to design community",
      "Regional living manufacturing networks",
      "Open-source living design pattern library",
      "Policy & education partnerships worldwide",
    ],
  },
];

export default function LivingWorks() {
  useScrollFadeIn();

  return (
    <>
      <style>{styles}</style>
      <SpiralBg />

      {/* NAV */}
      <nav>
        <div className="nav-logo">LivingWorks</div>
        <ul className="nav-links">
          <li><a href="#vision">Vision</a></li>
          <li><a href="#problem">The Problem</a></li>
          <li><a href="#approach">Principles</a></li>
          <li><a href="#platform">Platform</a></li>
          <li><a href="#team">Team</a></li>
          <li><a href="#contact">Join</a></li>
        </ul>
      </nav>

      {/* HERO */}
      <div className="hero">
        <p className="hero-eyebrow">The Living Age Has Begun</p>
        <h1 className="hero-title">
          Design like a <em>gardener,</em><br />not a general.
        </h1>
        <p className="hero-subtitle">
          LivingWorks is a life-based design system — the equivalent of CAD, but for living systems instead of dead objects. We don't build things. We cultivate them.
        </p>
        <div className="hero-cta">
          <a href="#vision" className="btn-primary">Explore the Vision</a>
          <a href="#platform" className="btn-secondary">The Platform</a>
        </div>
      </div>

      <div className="divider" />

      {/* VISION */}
      <section id="vision">
        <div className="fade-in">
          <p className="section-tag">§ 01 — The Industrial Error</p>
          <h2 className="section-title">We built a world<br />efficient on paper,<br /><em>catastrophic in reality.</em></h2>
          <p className="section-body" style={{ marginBottom: "1.5rem" }}>
            Industrial engineering designs systems that must first kill what is living — trees become lumber, soil becomes substrate, ecosystems become resources. Only once life is stripped away can control be imposed. The result is visible everywhere: dead soil, collapsing ecosystems, brittle supply chains, soulless cities.
          </p>
          <p className="section-body">
            This is not a failure of technology. It is a failure of design philosophy. The worldview inherited from an age of domination — hierarchy over harmony, command over relationship — treats nature as chaos to be conquered and life as a problem to be solved.
          </p>
        </div>
      </section>

      {/* CONTRAST GRID */}
      <div className="contrast-grid fade-in">
        <div className="contrast-col dead">
          <p className="contrast-label">The Block Age — Industrial Design</p>
          <h3 className="contrast-heading">The Engineer</h3>
          <ul className="contrast-list">
            <li>Kill the ecosystem, then remove variability</li>
            <li>Impose form and control through force</li>
            <li>Monoculture — uniformity as the goal</li>
            <li>Centralized factories and fragile supply chains</li>
            <li>Dead materials that nature seeks to burn</li>
            <li>Architecture that produces empire minds</li>
            <li>Growth measured in extraction, not health</li>
          </ul>
        </div>
        <div className="contrast-col living">
          <p className="contrast-label">The Spiral Age — Life-Based Design</p>
          <h3 className="contrast-heading">The Steward</h3>
          <ul className="contrast-list">
            <li>Shape conditions, invite emergence</li>
            <li>Listen to life — collaborate, not command</li>
            <li>Biodiversity — abundance through relationship</li>
            <li>Local growth, adaptive, self-repairing</li>
            <li>Living structures that grow and renew</li>
            <li>Architecture that produces living cognition</li>
            <li>Growth measured in resilience and beauty</li>
          </ul>
        </div>
      </div>

      {/* MANIFESTO QUOTE 1 */}
      <div className="manifesto-quote fade-in">
        <span className="quote-mark">"</span>
        <p className="quote-text">
          Life is not a resource. Life is a language. And the Steward of Life is learning to speak it.
        </p>
        <p className="quote-attr">LivingWorks Manifesto</p>
      </div>

      {/* THE PROBLEM — STATS */}
      <div className="band fade-in" id="problem">
        <div className="band-inner">
          <p className="section-tag">§ 02 — The Collapse We Designed</p>
          <h2 className="section-title" style={{ marginBottom: 0 }}>Dead design<br />has <em>measurable consequences.</em></h2>
          <div className="problem-grid">
            <div>
              {problems.slice(0, 2).map((p) => (
                <div className="problem-stat" key={p.num}>
                  <div className="problem-stat-num">{p.num}</div>
                  <div className="problem-stat-label">{p.label}</div>
                  <div className="problem-stat-desc">{p.desc}</div>
                </div>
              ))}
            </div>
            <div>
              {problems.slice(2).map((p) => (
                <div className="problem-stat" key={p.num}>
                  <div className="problem-stat-num">{p.num}</div>
                  <div className="problem-stat-label">{p.label}</div>
                  <div className="problem-stat-desc">{p.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* PRINCIPLES */}
      <section id="approach">
        <div className="fade-in">
          <p className="section-tag">§ 03 — Six Principles of Living Design</p>
          <h2 className="section-title">The Foundations of<br /><em>the Living Age</em></h2>
          <p className="section-body">
            These are not guidelines. They are the grammar of life itself — extracted from 3.8 billion years of biological R&D and translated into a design framework for the age ahead.
          </p>
        </div>
        <div className="pillars fade-in">
          {pillars.map((p) => (
            <div className="pillar" key={p.num}>
              <p className="pillar-num">{p.num}</p>
              <h3 className="pillar-title">{p.title}</h3>
              <p className="pillar-text">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* MANIFESTO PRINCIPLES CARDS */}
      <div className="band fade-in">
        <div className="band-inner">
          <p className="section-tag" style={{ marginBottom: "1rem" }}>§ 03b — From the Manifesto</p>
          <h2 className="section-title">Words that <em>guided the work</em></h2>
          <div className="principle-cards">
            {principles.map((p, i) => (
              <div className="principle-card" key={i}>
                <span className="principle-card-icon">{p.icon}</span>
                <p className="principle-card-quote">"{p.quote}"</p>
                <p className="principle-card-source">{p.source}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PLATFORM */}
      <section id="platform">
        <div className="fade-in">
          <p className="section-tag">§ 04 — LivingWorks CAD</p>
          <h2 className="section-title">You don't draw a house.<br />You design an <em>ecosystem</em><br />that grows shelter.</h2>
          <p className="section-body" style={{ marginBottom: "1.5rem" }}>
            LivingWorks CAD is the world's first life-based design platform — the equivalent of SolidWorks, but for living systems instead of dead objects. You don't specify shapes. You specify conditions.
          </p>
          <p className="section-body">
            The system simulates emergence, not assembly. Design becomes: <em style={{ color: "var(--gold)", fontStyle: "italic" }}>"If these conditions exist — what wants to grow here?"</em>
          </p>
          <div className="platform-features">
            {features.map((f) => (
              <div className="feature-card" key={f.title}>
                <span className="feature-icon">{f.icon}</span>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-text">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS — PROCESS */}
      <div className="band fade-in">
        <div className="band-inner">
          <p className="section-tag">§ 05 — How It Works</p>
          <h2 className="section-title">From <em>conditions</em> to <em>growth</em></h2>
          <div className="process-steps">
            {processSteps.map((s) => (
              <div className="process-step" key={s.num}>
                <div className="step-num">{s.num}</div>
                <div className="step-content">
                  <h3 className="step-title">{s.title}</h3>
                  <p className="step-text">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* MANIFESTO QUOTE 2 */}
      <div className="manifesto-quote fade-in">
        <span className="quote-mark">"</span>
        <p className="quote-text">
          The ancient Amazonian civilizations understood something modern society forgot: abundance emerges from biodiversity. Stability comes from relationship. Growth follows spirals, not grids.
        </p>
        <p className="quote-attr">LivingWorks Manifesto — The Lie That Broke the World</p>
      </div>

      {/* TEAM / DISCIPLINES */}
      <section id="team">
        <div className="fade-in">
          <p className="section-tag">§ 06 — Ecosystem Research</p>
          <h2 className="section-title">No single discipline<br />can understand <em>life alone.</em></h2>
          <p className="section-body">
            To decode nature's language, we need many translators working together. Every field is a cell, not a ruler. This is not empire research — it is ecosystem research. We are assembling one team from many disciplines, because that is how living systems actually work.
          </p>
          <div className="disciplines">
            {disciplines.map((d) => (
              <span className="discipline-tag" key={d}>{d}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ROADMAP */}
      <div className="band fade-in">
        <div className="band-inner">
          <p className="section-tag">§ 07 — The Path Forward</p>
          <h2 className="section-title">Building <em>the living platform</em></h2>
          <div className="roadmap">
            {roadmap.map((phase) => (
              <div className={`roadmap-phase${phase.active ? " active" : ""}`} key={phase.label}>
                <p className="phase-label">{phase.label}</p>
                <h3 className="phase-title">{phase.title}</h3>
                <ul className="phase-items">
                  {phase.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FINAL CTA */}
      <div className="cta-section fade-in" id="contact">
        <p className="section-tag" style={{ marginBottom: "1.5rem" }}>§ 08 — Join the Living Age</p>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2rem, 4vw, 3rem)", color: "var(--cream)", marginBottom: "1.5rem", lineHeight: 1.3 }}>
          The spiral returns.<br /><em style={{ color: "var(--gold)" }}>Life speaks again.</em>
        </h2>
        <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.15rem", fontWeight: 300, color: "rgba(240,232,208,0.7)", maxWidth: 560, margin: "0 auto 1.5rem", lineHeight: 1.9 }}>
          We are assembling a multidisciplinary team of stewards. Researchers, designers, engineers, ecologists, linguists, philosophers — those who are ready to design <em>with</em> life, not against it.
        </p>
        <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.05rem", fontWeight: 300, color: "rgba(240,232,208,0.5)", maxWidth: 480, margin: "0 auto 3.5rem", lineHeight: 1.8 }}>
          Not above nature. Within it.
        </p>
        <div style={{ display: "flex", gap: "1.5rem", justifyContent: "center", flexWrap: "wrap" }}>
          <a href="mailto:hello@livingworks.io" className="btn-primary">Begin the Conversation</a>
          <a href="#vision" className="btn-secondary">Read the Manifesto</a>
        </div>
      </div>

      {/* FOOTER */}
      <footer>
        <div className="footer-logo">LivingWorks</div>
        <p className="footer-copy">Not above nature — within it.</p>
        <p className="footer-copy">© 2025 LivingWorks</p>
      </footer>
    </>
  );
}
