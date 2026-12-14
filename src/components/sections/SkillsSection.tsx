import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  SERVICES,
  SKILL_NODES,
  TECH_NODES,
  type ServiceItem,
  type SkillNode,
  type TechNode,
} from '../../data/portfolioData';
import { cn } from '../../lib/utils';
import { ambientAudio } from '../../audio/ambientAudio';
import { setCameraFocusOffset, worldMotion } from '../../state/worldStore';
import { ObsidianBentoCard } from '../ui/ObsidianBentoCard';

const RING_R = 54;
const RING_C = 2 * Math.PI * RING_R;

const NODE_COORDS: Record<string, { x: number; y: number }> = {
  python: { x: 90, y: 18 },
  html: { x: 158, y: 68 },
  css: { x: 132, y: 148 },
  javascript: { x: 48, y: 148 },
  nodejs: { x: 22, y: 68 },
};

const SKILL_CAMERA_OFFSET: Record<string, [number, number, number]> = {
  python: [-0.45, 0.28, -0.35],
  html: [0.42, 0.14, -0.25],
  css: [0.35, -0.22, -0.2],
  javascript: [-0.35, -0.24, -0.25],
  nodejs: [-0.48, 0.12, -0.35],
};

export const SkillsSection: React.FC = () => {
  const [selectedSkill, setSelectedSkill] = useState<SkillNode>(SKILL_NODES[0]);
  const [selectedTech, setSelectedTech] = useState<TechNode>(TECH_NODES[0]);
  const [activeService, setActiveService] = useState<ServiceItem>(SERVICES[0]);

  const activeProgress = selectedSkill.progress ?? 0;
  const strokeDashoffset = useMemo(() => {
    const pct = Math.max(0, Math.min(100, activeProgress));
    return RING_C * (1 - pct / 100);
  }, [activeProgress]);

  const handleSelectSkill = (skill: SkillNode) => {
    setSelectedSkill(skill);
    worldMotion.hoveredSkillId = skill.id;
    ambientAudio.playSelect();
    setCameraFocusOffset(
      SKILL_CAMERA_OFFSET[skill.id] ?? [0, 0.15, -0.25],
      [0, 0, 0],
      2800
    );
  };

  const handleSelectTech = (tech: TechNode) => {
    setSelectedTech(tech);
    ambientAudio.playSelect();
  };

  return (
    <section
      id="section-skills"
      data-zone="2"
      aria-labelledby="skills-heading"
      className="relative px-4 py-24 sm:px-8 sm:py-32 lg:px-14 lg:py-36"
    >
      <div className="mx-auto max-w-6xl space-y-16">
        {/* Core Capabilities Header */}
        <div>
          <div
            data-rule-draw
            aria-hidden="true"
            className="h-px w-full origin-left bg-white/12"
          />

          <div className="pointer-events-auto flex flex-col justify-between gap-4 pt-10 sm:flex-row sm:items-end">
            <div>
              <div data-reveal className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
                Skills &amp; Stack
              </div>
              <div className="mt-3 overflow-hidden">
                <h2
                  id="skills-heading"
                  data-line-reveal
                  className="font-display text-3xl font-bold tracking-tight text-zinc-50 sm:text-5xl"
                >
                  Languages &amp; <span className="chrome-shimmer-text">Core Stack</span>
                </h2>
              </div>
            </div>
            <p data-reveal className="max-w-md text-xs leading-relaxed text-zinc-400 sm:text-sm">
              Select any technology below to inspect its learning focus, everyday use case,
              and related skills.
            </p>
          </div>

          {/* Interactive Dial + Index Selector inside Studio Bento */}
          <div className="pointer-events-auto mt-10 grid gap-6 lg:grid-cols-12 lg:items-stretch">
            {/* Left Index Bento Card */}
            <div data-slide-left className="lg:col-span-5">
              <ObsidianBentoCard className="h-full p-5 sm:p-6">
                <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                  Core Technologies
                </div>
                <div
                  data-stagger-group
                  className="space-y-1"
                  role="tablist"
                  aria-label="Core skill nodes"
                >
                  {SKILL_NODES.map((skill, idx) => {
                    const isSelected = selectedSkill.id === skill.id;
                    const isConnected = selectedSkill.connections.includes(skill.id);
                    return (
                      <button
                        key={skill.id}
                        id={`skill-tab-${skill.id}`}
                        data-stagger-item
                        data-active={isSelected ? 'true' : undefined}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        aria-controls="skill-panel"
                        tabIndex={isSelected ? 0 : -1}
                        onClick={() => handleSelectSkill(skill)}
                        onKeyDown={(e) => {
                          let nextIdx = -1;
                          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                            nextIdx = (idx + 1) % SKILL_NODES.length;
                          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                            nextIdx = (idx - 1 + SKILL_NODES.length) % SKILL_NODES.length;
                          } else if (e.key === 'Home') {
                            nextIdx = 0;
                          } else if (e.key === 'End') {
                            nextIdx = SKILL_NODES.length - 1;
                          }
                          if (nextIdx >= 0) {
                            e.preventDefault();
                            const targetSkill = SKILL_NODES[nextIdx];
                            handleSelectSkill(targetSkill);
                            document.getElementById(`skill-tab-${targetSkill.id}`)?.focus();
                          }
                        }}
                        onMouseEnter={() => {
                          worldMotion.hoveredSkillId = skill.id;
                          ambientAudio.playHover();
                        }}
                        onMouseLeave={() => {
                          worldMotion.hoveredSkillId = null;
                        }}
                        className={cn(
                          'row-hairline-sweep fluid-interactive group flex w-full items-center justify-between border-b border-white/10 py-3.5 text-left last:border-b-0',
                          isSelected ? 'text-white' : 'text-zinc-400 hover:translate-x-1.5 hover:text-zinc-100'
                        )}
                      >
                        <div className="flex items-center gap-4">
                          <span
                            className={cn(
                              'font-mono text-[11px] tabular-nums transition-colors',
                              isSelected
                                ? 'text-zinc-100'
                                : isConnected
                                  ? 'text-[#9bb4ff]'
                                  : 'text-zinc-600'
                            )}
                          >
                            0{idx + 1}
                          </span>
                          <div>
                            <div className="font-display text-lg font-semibold tracking-tight sm:text-xl">
                              {skill.name}
                            </div>
                            <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                              {skill.category}
                            </div>
                          </div>
                        </div>

                        <span
                          className={cn(
                            'font-mono text-[11px] uppercase tracking-[0.14em]',
                            isSelected
                              ? 'text-zinc-200'
                              : isConnected
                                ? 'text-[#9bb4ff]'
                                : 'text-zinc-600'
                          )}
                        >
                          {skill.progress !== undefined
                            ? `${skill.progress}%`
                            : isConnected
                              ? 'Related'
                              : 'Active'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </ObsidianBentoCard>
            </div>

            {/* Right Interactive Constellation & Radial Gauge inside Bento Tile */}
            <div data-scroll-scale className="lg:col-span-7">
              <div data-clip-reveal className="h-full">
                <ObsidianBentoCard
                  id="skill-panel"
                  tilt
                  role="tabpanel"
                  aria-labelledby={`skill-tab-${selectedSkill.id}`}
                  aria-label={`${selectedSkill.name} details`}
                  className="h-full p-6 sm:p-8"
                >
                  <div className="grid h-full gap-8 sm:grid-cols-12 sm:items-center">
                    {/* Custom Interactive SVG Orbital Dial */}
                    <div className="flex flex-col items-center justify-center sm:col-span-5">
                      <svg
                        viewBox="0 0 180 180"
                        className="h-44 w-44 select-none sm:h-48 sm:w-48"
                        aria-hidden="true"
                      >
                        <defs>
                          <linearGradient id="chromeArc" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#ffffff" />
                            <stop offset="52%" stopColor="#9bb4ff" />
                            <stop offset="100%" stopColor="#8e7cf6" />
                          </linearGradient>
                        </defs>

                        <circle
                          cx="90"
                          cy="90"
                          r="72"
                          fill="none"
                          stroke="rgba(255,255,255,0.09)"
                          strokeDasharray="2 4"
                          className="orbital-slow-spin"
                        />
                        <circle
                          cx="90"
                          cy="90"
                          r={RING_R}
                          fill="none"
                          stroke="rgba(255,255,255,0.09)"
                          strokeWidth="2.5"
                        />

                        {selectedSkill.progress !== undefined && (
                          <circle
                            cx="90"
                            cy="90"
                            r={RING_R}
                            fill="none"
                            stroke="url(#chromeArc)"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            strokeDasharray={RING_C}
                            strokeDashoffset={strokeDashoffset}
                            transform="rotate(-90 90 90)"
                            className="transition-[stroke-dashoffset] duration-500 ease-out"
                          />
                        )}

                        {SKILL_NODES.map((node) => {
                          const from = NODE_COORDS[selectedSkill.id];
                          const to = NODE_COORDS[node.id];
                          if (!from || !to || node.id === selectedSkill.id) return null;
                          const isLinked = selectedSkill.connections.includes(node.id);
                          return (
                            <line
                              key={node.id}
                              x1={from.x}
                              y1={from.y}
                              x2={to.x}
                              y2={to.y}
                              stroke={isLinked ? 'rgba(155, 180, 255, 0.55)' : 'rgba(255, 255, 255, 0.06)'}
                              strokeWidth={isLinked ? 1.25 : 0.75}
                              className="transition-colors duration-300"
                            />
                          );
                        })}

                        {SKILL_NODES.map((node) => {
                          const pos = NODE_COORDS[node.id];
                          if (!pos) return null;
                          const active = node.id === selectedSkill.id;
                          const linked = selectedSkill.connections.includes(node.id);
                          return (
                            <g
                              key={node.id}
                              onClick={() => handleSelectSkill(node)}
                              className="cursor-pointer"
                            >
                              {active && (
                                <circle
                                  cx={pos.x}
                                  cy={pos.y}
                                  r="9"
                                  fill="none"
                                  stroke="rgba(255,255,255,0.45)"
                                  strokeWidth="1.25"
                                  className="orbital-node-halo"
                                />
                              )}
                              <circle
                                cx={pos.x}
                                cy={pos.y}
                                r={active ? 6.5 : linked ? 4.5 : 3}
                                fill={active ? '#ffffff' : linked ? '#9bb4ff' : '#3f3f46'}
                                stroke={active ? 'rgba(255,255,255,0.4)' : 'none'}
                                strokeWidth="4"
                              />
                            </g>
                          );
                        })}

                        <text
                          x="90"
                          y="87"
                          textAnchor="middle"
                          className="fill-zinc-100 font-display text-lg font-bold"
                        >
                          {selectedSkill.progress !== undefined
                            ? `${selectedSkill.progress}%`
                            : selectedSkill.name.split(' ')[0]}
                        </text>
                        <text
                          x="90"
                          y="104"
                          textAnchor="middle"
                          className="fill-zinc-400 font-mono text-[8px] uppercase tracking-[0.2em]"
                        >
                          {selectedSkill.progress !== undefined ? 'PROGRESS' : 'SELECTED'}
                        </text>
                      </svg>

                      {selectedSkill.progress !== undefined && (
                        <div
                          role="meter"
                          aria-label={`${selectedSkill.name} learning progress`}
                          aria-valuenow={selectedSkill.progress}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          className="sr-only"
                        >
                          {selectedSkill.progress}%
                        </div>
                      )}
                    </div>

                    {/* Animated Skill Details */}
                    <div className="min-h-[210px] sm:col-span-7">
                      <div key={selectedSkill.id} className="swiss-panel-enter space-y-4">
                        <div>
                          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9bb4ff]">
                            {selectedSkill.levelLabel}
                          </div>
                          <h3 className="mt-1 font-display text-2xl font-bold text-white">
                            {selectedSkill.name}
                          </h3>
                        </div>

                        <p className="text-sm leading-relaxed text-zinc-300">
                          {selectedSkill.description}
                        </p>

                        <div className="border-t border-white/10 pt-3">
                          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                            Everyday Usage
                          </div>
                          <p className="mt-1 text-xs text-zinc-300">{selectedSkill.usage}</p>
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {selectedSkill.connections.map((connId) => {
                            const target = SKILL_NODES.find((s) => s.id === connId);
                            if (!target) return null;
                            return (
                              <button
                                key={connId}
                                type="button"
                                onClick={() => handleSelectSkill(target)}
                                className="fluid-interactive rounded-full border border-white/15 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-300 hover:-translate-y-0.5 hover:border-white/40 hover:text-white"
                              >
                                ↔ {target.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </ObsidianBentoCard>
              </div>
            </div>
          </div>
        </div>

        {/* Tooling Bento Strip */}
        <div data-reveal className="pointer-events-auto">
          <ObsidianBentoCard className="p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                  Tools &amp; Platforms
                </div>
                <h3 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
                  Workflow essentials
                </h3>
              </div>
              <div key={selectedTech.id} className="swiss-panel-enter font-mono text-xs text-zinc-400">
                {selectedTech.name} — <span className="text-zinc-500">{selectedTech.role}</span>
              </div>
            </div>

            <div data-stagger-group className="mt-6 flex flex-wrap gap-2">
              {TECH_NODES.map((tech) => {
                const active = selectedTech.id === tech.id;
                return (
                  <button
                    key={tech.id}
                    data-stagger-item
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectTech(tech)}
                    onMouseEnter={() => ambientAudio.playHover()}
                    className={cn(
                      'fluid-interactive relative min-h-10 rounded-full border px-4 py-2 font-mono text-xs uppercase tracking-[0.14em]',
                      active
                        ? 'border-transparent font-semibold text-[#030305]'
                        : 'border-white/12 bg-white/[0.02] text-zinc-300 hover:-translate-y-0.5 hover:border-white/35 hover:text-white'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="tech-pill-active"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-zinc-100"
                      />
                    )}
                    <span className="relative z-10">{tech.name}</span>
                  </button>
                );
              })}
            </div>

            <p
              key={selectedTech.id}
              className="swiss-panel-enter mt-4 max-w-2xl text-sm leading-relaxed text-zinc-400"
            >
              {selectedTech.description}
            </p>
          </ObsidianBentoCard>
        </div>

        {/* What I Build — 3 Studio Bento Cards */}
        <div className="pointer-events-auto">
          <div data-reveal className="mb-5 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
            What I Build
          </div>
          <div data-stagger-group className="grid gap-5 md:grid-cols-3">
            {SERVICES.map((service) => {
              const isSelected = activeService.id === service.id;
              return (
                <div key={service.id} data-stagger-item>
                  <ObsidianBentoCard
                    tilt
                    active={isSelected}
                    className="h-full p-0"
                  >
                    <div className="relative flex h-full w-full flex-col justify-between p-6 text-left">
                      {isSelected && (
                        <motion.span
                          layoutId="service-active-line"
                          transition={{ type: 'spring', stiffness: 340, damping: 30 }}
                          aria-hidden="true"
                          className="absolute top-0 right-6 left-6 h-0.5 bg-zinc-100"
                        />
                      )}
                      <div>
                        <div className="flex items-center justify-between font-mono text-[11px] text-zinc-500">
                          <span>{service.index}</span>
                          <span>{service.stackNote}</span>
                        </div>
                        <button
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => {
                            setActiveService(service);
                            ambientAudio.playSelect();
                          }}
                          onMouseEnter={() => ambientAudio.playHover()}
                          className="mt-3 block w-full text-left font-display text-xl font-semibold text-zinc-100 transition-colors hover:text-white focus:outline-none focus-visible:underline"
                        >
                          {service.title}
                        </button>
                        <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                          {service.summary}
                        </p>
                      </div>

                      <ul className="mt-5 space-y-1.5 border-t border-white/10 pt-4 text-xs text-zinc-300">
                        {service.deliverables.map((item, idxItem) => (
                          <li key={idxItem} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-zinc-400" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </ObsidianBentoCard>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
