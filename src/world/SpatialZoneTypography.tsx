import React from 'react';
import * as THREE from 'three';
import { Text } from '@react-three/drei';
import {
  BRAND_PROFILE,
  JOURNEY_STEPS,
  PROJECTS,
  SERVICES,
  SKILL_NODES,
  TECH_NODES,
  type ProjectItem,
  type SocialChannel,
} from '../data/portfolioData';
import { getSocialById, VIRTUAL_H, VIRTUAL_W } from './spatialTextCanvas';
import type { AboutSpatialTab, SkillsSpatialTab } from '../state/worldStore';

export const CARD_W = 2.08;
export const CARD_H = 1.3;

const PX_TO_CARD = CARD_W / VIRTUAL_W;

export const toCardX = (vx: number): number => (vx / VIRTUAL_W - 0.5) * CARD_W;
export const toCardY = (vy: number): number => (0.5 - vy / VIRTUAL_H) * CARD_H;
export const toCardSize = (px: number): number => px * PX_TO_CARD;

export const FONT_PATHS = {
  display: '/fonts/space-grotesk-700.woff',
  sans: '/fonts/plus-jakarta-sans-400.woff',
  sansSemi: '/fonts/plus-jakarta-sans-600.woff',
  mono: '/fonts/jetbrains-mono-600.woff',
} as const;

export interface TroikaTextMesh extends THREE.Mesh {
  fillOpacity: number;
  outlineOpacity: number;
  strokeOpacity: number;
  sync: (cb?: () => void) => void;
}

export interface TextEntry {
  mesh: TroikaTextMesh;
  baseFill: number;
  baseOutline: number;
}

export type RegisterZoneTextFn = (
  zoneIdx: number,
  key: string,
  baseFill?: number,
  baseOutline?: number
) => (el: unknown) => void;

interface ZoneTypographyProps {
  zoneIdx: number;
  baseMat: THREE.MeshBasicMaterial;
  registerText: RegisterZoneTextFn;
  midRef: (el: THREE.Group | null) => void;
  heroRef: (el: THREE.Group | null) => void;
}

interface HomeTypographyProps extends ZoneTypographyProps {}

export const HomeZoneTypography: React.FC<HomeTypographyProps> = ({
  zoneIdx,
  baseMat,
  registerText,
  midRef,
  heroRef,
}) => (
  <>
    <group ref={midRef} position={[0, 0, 0.032]}>
      <Text
        ref={registerText(zoneIdx, 'home-eyebrow', 0.98)}
        material={baseMat}
        font={FONT_PATHS.mono}
        fontSize={toCardSize(36)}
        color="#b4c6ff"
        letterSpacing={0.04}
        anchorX="left"
        anchorY="top"
        sdfGlyphSize={64}
        position={[toCardX(96), toCardY(82), 0]}
      >
        {`01 / 06  ·  ${BRAND_PROFILE.name.toUpperCase()}`}
      </Text>
      <Text
        ref={registerText(zoneIdx, 'home-coords', 0.78)}
        material={baseMat}
        font={FONT_PATHS.mono}
        fontSize={toCardSize(28)}
        color="#cbd5e1"
        letterSpacing={0.05}
        anchorX="right"
        anchorY="top"
        sdfGlyphSize={64}
        position={[toCardX(1660), toCardY(36), 0]}
      >
        28.61°N  77.20°E
      </Text>
      <Text
        ref={registerText(zoneIdx, 'home-loc', 0.92)}
        material={baseMat}
        font={FONT_PATHS.mono}
        fontSize={toCardSize(33)}
        color="#cbd5e1"
        letterSpacing={0.04}
        anchorX="left"
        anchorY="top"
        sdfGlyphSize={64}
        position={[toCardX(96), toCardY(142), 0]}
      >
        {BRAND_PROFILE.location.toUpperCase()}
      </Text>
      <Text
        ref={registerText(zoneIdx, 'home-tagline', 0.97)}
        material={baseMat}
        font={FONT_PATHS.sans}
        fontSize={toCardSize(52)}
        lineHeight={1.34}
        maxWidth={toCardSize(1560)}
        color="#f1f5f9"
        anchorX="left"
        anchorY="top"
        sdfGlyphSize={64}
        position={[toCardX(96), toCardY(544), 0]}
      >
        {BRAND_PROFILE.tagline}
      </Text>
      <Text
        ref={registerText(zoneIdx, 'home-tags', 0.96)}
        material={baseMat}
        font={FONT_PATHS.mono}
        fontSize={toCardSize(34)}
        maxWidth={toCardSize(1680)}
        letterSpacing={0.04}
        color="#e4e4e7"
        anchorX="left"
        anchorY="top"
        sdfGlyphSize={64}
        position={[toCardX(96), toCardY(1002), 0]}
      >
        {`[ 0${PROJECTS.length} OPEN BUILDS ]    [ ANDROID-FIRST RIG ]    [ NODE.JS & WEB ]`}
      </Text>
      <Text
        ref={registerText(zoneIdx, 'home-scroll', 0.96)}
        material={baseMat}
        font={FONT_PATHS.mono}
        fontSize={toCardSize(31)}
        letterSpacing={0.05}
        color="#b4c6ff"
        anchorX="right"
        anchorY="top"
        sdfGlyphSize={64}
        position={[toCardX(1816), toCardY(1122), 0]}
      >
        SCROLL TO EXPLORE  ↓
      </Text>
    </group>

    <group ref={heroRef} position={[0, 0, 0.072]}>
      <Text
        ref={registerText(zoneIdx, 'home-hero', 1.0, 0.36)}
        material={baseMat}
        font={FONT_PATHS.display}
        fontSize={toCardSize(162)}
        letterSpacing={0.022}
        color="#ffffff"
        outlineWidth={0.0028}
        outlineColor="#9bb4ff"
        outlineOpacity={0.36}
        anchorX="left"
        anchorY="top"
        sdfGlyphSize={128}
        position={[toCardX(92), toCardY(228), 0]}
      >
        NOVA SLAYER
      </Text>
      <Text
        ref={registerText(zoneIdx, 'home-role', 0.98)}
        material={baseMat}
        font={FONT_PATHS.sansSemi}
        fontSize={toCardSize(64)}
        color="#fafafa"
        anchorX="left"
        anchorY="top"
        sdfGlyphSize={64}
        position={[toCardX(96), toCardY(438), 0]}
      >
        {BRAND_PROFILE.title}
      </Text>
    </group>
  </>
);

interface AboutTypographyProps extends ZoneTypographyProps {
  aboutTab: AboutSpatialTab;
}

export const AboutZoneTypography: React.FC<AboutTypographyProps> = ({
  zoneIdx,
  baseMat,
  registerText,
  midRef,
  heroRef,
  aboutTab,
}) => {
  const isBio = aboutTab !== 'profile';
  return (
    <>
      <group ref={midRef} position={[0, 0, 0.032]}>
        <Text
          ref={registerText(zoneIdx, 'about-eyebrow', 0.98)}
          material={baseMat}
          font={FONT_PATHS.mono}
          fontSize={toCardSize(36)}
          color={isBio ? '#b4c6ff' : '#c4b5fd'}
          letterSpacing={0.04}
          anchorX="left"
          anchorY="top"
          sdfGlyphSize={64}
          position={[toCardX(96), toCardY(84), 0]}
        >
          {isBio ? '02 / 06  ·  ABOUT & WORKFLOW' : '02 / 06  ·  DEVELOPER DOSSIER'}
        </Text>
        <Text
          ref={registerText(zoneIdx, 'about-mode', 0.85)}
          material={baseMat}
          font={FONT_PATHS.mono}
          fontSize={toCardSize(28)}
          color="#e2e8f0"
          letterSpacing={0.04}
          anchorX="right"
          anchorY="top"
          sdfGlyphSize={64}
          position={[toCardX(1600), toCardY(90), 0]}
        >
          {isBio ? 'VIEW: [ 01 BIO ]  ·  02 PROFILE' : 'VIEW: 01 BIO  ·  [ 02 PROFILE ]'}
        </Text>

        {isBio ? (
          <>
            <Text
              ref={registerText(zoneIdx, 'about-p1', 0.98)}
              material={baseMat}
              font={FONT_PATHS.sans}
              fontSize={toCardSize(46)}
              lineHeight={1.28}
              maxWidth={toCardSize(1660)}
              color="#f4f4f5"
              anchorX="left"
              anchorY="top"
              sdfGlyphSize={64}
              position={[toCardX(96), toCardY(396), 0]}
            >
              {BRAND_PROFILE.aboutParagraphs[0]}
            </Text>
            <Text
              ref={registerText(zoneIdx, 'about-p2', 0.94)}
              material={baseMat}
              font={FONT_PATHS.sans}
              fontSize={toCardSize(42)}
              lineHeight={1.28}
              maxWidth={toCardSize(1660)}
              color="#cbd5e1"
              anchorX="left"
              anchorY="top"
              sdfGlyphSize={64}
              position={[toCardX(96), toCardY(646), 0]}
            >
              {BRAND_PROFILE.aboutParagraphs[1]}
            </Text>
            <Text
              ref={registerText(zoneIdx, 'about-tags', 0.96)}
              material={baseMat}
              font={FONT_PATHS.mono}
              fontSize={toCardSize(31)}
              maxWidth={toCardSize(1680)}
              letterSpacing={0.04}
              color="#b4c6ff"
              anchorX="left"
              anchorY="top"
              sdfGlyphSize={64}
              position={[toCardX(96), toCardY(1024), 0]}
            >
              [ ANDROID RIG ]   [ DISCORD AUTOMATION ]   [ OFFLINE WEB TOOLS ]   [ GAMING ]
            </Text>
          </>
        ) : (
          BRAND_PROFILE.aboutTraits.map((trait, idx) => {
            const vy = 316 + idx * 126;
            return (
              <React.Fragment key={trait.label}>
                <Text
                  ref={registerText(zoneIdx, `about-k-${idx}`, 0.92)}
                  material={baseMat}
                  font={FONT_PATHS.mono}
                  fontSize={toCardSize(33)}
                  letterSpacing={0.04}
                  color="#94a3b8"
                  anchorX="left"
                  anchorY="top"
                  sdfGlyphSize={64}
                  position={[toCardX(96), toCardY(vy), 0]}
                >
                  {trait.label.toUpperCase()}
                </Text>
                <Text
                  ref={registerText(zoneIdx, `about-v-${idx}`, 0.98)}
                  material={baseMat}
                  font={FONT_PATHS.sansSemi}
                  fontSize={toCardSize(46)}
                  color="#ffffff"
                  anchorX="left"
                  anchorY="top"
                  sdfGlyphSize={64}
                  position={[toCardX(560), toCardY(vy - 6), 0]}
                >
                  {trait.value}
                </Text>
              </React.Fragment>
            );
          })
        )}
      </group>

      <group ref={heroRef} position={[0, 0, 0.072]}>
        {isBio ? (
          <>
            <Text
              ref={registerText(zoneIdx, 'about-h1', 1.0)}
              material={baseMat}
              font={FONT_PATHS.display}
              fontSize={toCardSize(82)}
              color="#fafafa"
              anchorX="left"
              anchorY="top"
              sdfGlyphSize={128}
              position={[toCardX(96), toCardY(176), 0]}
            >
              Building directly from
            </Text>
            <Text
              ref={registerText(zoneIdx, 'about-h2', 1.0, 0.32)}
              material={baseMat}
              font={FONT_PATHS.display}
              fontSize={toCardSize(82)}
              color="#9bb4ff"
              outlineWidth={0.002}
              outlineColor="#638cff"
              outlineOpacity={0.32}
              anchorX="left"
              anchorY="top"
              sdfGlyphSize={128}
              position={[toCardX(96), toCardY(272), 0]}
            >
              an Android phone.
            </Text>
          </>
        ) : (
          <Text
            ref={registerText(zoneIdx, 'about-prof-h', 1.0, 0.28)}
            material={baseMat}
            font={FONT_PATHS.display}
            fontSize={toCardSize(78)}
            color="#fafafa"
            outlineWidth={0.0018}
            outlineColor="#8e7cf6"
            outlineOpacity={0.28}
            anchorX="left"
            anchorY="top"
            sdfGlyphSize={128}
            position={[toCardX(96), toCardY(168), 0]}
          >
            Profile Specification
          </Text>
        )}
      </group>
    </>
  );
};

interface SkillsTypographyProps extends ZoneTypographyProps {
  skillsTab: SkillsSpatialTab;
  selectedSkillIndex: number;
  selectedTechIndex: number;
  selectedServiceIndex: number;
}

export const SkillsZoneTypography: React.FC<SkillsTypographyProps> = ({
  zoneIdx,
  baseMat,
  registerText,
  midRef,
  heroRef,
  skillsTab,
  selectedSkillIndex,
  selectedTechIndex,
  selectedServiceIndex,
}) => {
  const skill = SKILL_NODES[selectedSkillIndex] ?? SKILL_NODES[0];
  const tech = TECH_NODES[selectedTechIndex] ?? TECH_NODES[0];
  const service = SERVICES[selectedServiceIndex] ?? SERVICES[0];

  const linkedText = skill.connections
    .map((id) => SKILL_NODES.find((s) => s.id === id)?.name)
    .filter(Boolean)
    .map((n) => `[ ↔ ${String(n).toUpperCase()} ]`)
    .join('   ');

  return (
    <>
      <group ref={midRef} position={[0, 0, 0.032]}>
        {skillsTab === 'skills' && (
          <>
            <Text
              ref={registerText(zoneIdx, 'sk-eyebrow', 0.98)}
              material={baseMat}
              font={FONT_PATHS.mono}
              fontSize={toCardSize(36)}
              color="#b4c6ff"
              letterSpacing={0.04}
              anchorX="left"
              anchorY="top"
              sdfGlyphSize={64}
              position={[toCardX(96), toCardY(84), 0]}
            >
              {`03 / 06  ·  SKILLS  ·  ${skill.category.toUpperCase()}`}
            </Text>
            <Text
              ref={registerText(zoneIdx, 'sk-level', 0.98)}
              material={baseMat}
              font={FONT_PATHS.mono}
              fontSize={toCardSize(38)}
              color="#b4c6ff"
              letterSpacing={0.04}
              anchorX="left"
              anchorY="top"
              sdfGlyphSize={64}
              position={[toCardX(96), toCardY(290), 0]}
            >
              {skill.levelLabel.toUpperCase()}
            </Text>
            <Text
              ref={registerText(zoneIdx, 'sk-desc', 0.98)}
              material={baseMat}
              font={FONT_PATHS.sans}
              fontSize={toCardSize(46)}
              lineHeight={1.3}
              maxWidth={toCardSize(1210)}
              color="#f4f4f5"
              anchorX="left"
              anchorY="top"
              sdfGlyphSize={64}
              position={[toCardX(96), toCardY(skill.progress !== undefined ? 430 : 386), 0]}
            >
              {skill.description}
            </Text>
            <Text
              ref={registerText(zoneIdx, 'sk-use-lbl', 0.92)}
              material={baseMat}
              font={FONT_PATHS.mono}
              fontSize={toCardSize(32)}
              letterSpacing={0.045}
              color="#94a3b8"
              anchorX="left"
              anchorY="top"
              sdfGlyphSize={64}
              position={[toCardX(96), toCardY(666), 0]}
            >
              EVERYDAY USAGE
            </Text>
            <Text
              ref={registerText(zoneIdx, 'sk-use', 0.96)}
              material={baseMat}
              font={FONT_PATHS.sans}
              fontSize={toCardSize(42)}
              lineHeight={1.3}
              maxWidth={toCardSize(1210)}
              color="#e2e8f0"
              anchorX="left"
              anchorY="top"
              sdfGlyphSize={64}
              position={[toCardX(96), toCardY(718), 0]}
            >
              {skill.usage}
            </Text>
            <Text
              ref={registerText(zoneIdx, 'sk-links', 0.96)}
              material={baseMat}
              font={FONT_PATHS.mono}
              fontSize={toCardSize(32)}
              letterSpacing={0.04}
              color={skill.color}
              anchorX="left"
              anchorY="top"
              sdfGlyphSize={64}
              position={[toCardX(96), toCardY(1024), 0]}
            >
              {linkedText}
            </Text>
            <Text
              ref={registerText(zoneIdx, 'sk-gauge-sub', 0.96)}
              material={baseMat}
              font={FONT_PATHS.mono}
              fontSize={toCardSize(29)}
              letterSpacing={0.05}
              color="#b4c6ff"
              anchorX="center"
              anchorY="middle"
              sdfGlyphSize={64}
              position={[toCardX(1640), toCardY(562), 0]}
            >
              {skill.progress !== undefined ? 'PROGRESS' : 'CONNECTED'}
            </Text>
          </>
        )}

        {skillsTab === 'stack' && (
          <>
            <Text
              ref={registerText(zoneIdx, 'st-eyebrow', 0.98)}
              material={baseMat}
              font={FONT_PATHS.mono}
              fontSize={toCardSize(36)}
              color="#b4c6ff"
              letterSpacing={0.04}
              anchorX="left"
              anchorY="top"
              sdfGlyphSize={64}
              position={[toCardX(96), toCardY(84), 0]}
            >
              03 / 06  ·  WORKFLOW ESSENTIALS
            </Text>
            <Text
              ref={registerText(zoneIdx, 'st-role', 0.98)}
              material={baseMat}
              font={FONT_PATHS.mono}
              fontSize={toCardSize(40)}
              color="#b4c6ff"
              letterSpacing={0.04}
              anchorX="left"
              anchorY="top"
              sdfGlyphSize={64}
              position={[toCardX(96), toCardY(316), 0]}
            >
              {tech.role.toUpperCase()}
            </Text>
            <Text
              ref={registerText(zoneIdx, 'st-desc', 0.98)}
              material={baseMat}
              font={FONT_PATHS.sans}
              fontSize={toCardSize(50)}
              lineHeight={1.36}
              maxWidth={toCardSize(1660)}
              color="#f4f4f5"
              anchorX="left"
              anchorY="top"
              sdfGlyphSize={64}
              position={[toCardX(96), toCardY(442), 0]}
            >
              {tech.description}
            </Text>
            <Text
              ref={registerText(zoneIdx, 'st-all', 0.94)}
              material={baseMat}
              font={FONT_PATHS.mono}
              fontSize={toCardSize(31)}
              letterSpacing={0.035}
              maxWidth={toCardSize(1720)}
              lineHeight={1.4}
              color="#cbd5e1"
              anchorX="left"
              anchorY="top"
              sdfGlyphSize={64}
              position={[toCardX(96), toCardY(1000), 0]}
            >
              {TECH_NODES.map((t) => `[ ${t.name.toUpperCase()} ]`).join('   ')}
            </Text>
          </>
        )}

        {skillsTab === 'services' && (
          <>
            <Text
              ref={registerText(zoneIdx, 'sv-eyebrow', 0.98)}
              material={baseMat}
              font={FONT_PATHS.mono}
              fontSize={toCardSize(36)}
              color="#b4c6ff"
              letterSpacing={0.04}
              anchorX="left"
              anchorY="top"
              sdfGlyphSize={64}
              position={[toCardX(96), toCardY(84), 0]}
            >
              {`03 / 06  ·  WHAT I BUILD  ·  ${service.index}`}
            </Text>
            <Text
              ref={registerText(zoneIdx, 'sv-stack', 0.97)}
              material={baseMat}
              font={FONT_PATHS.mono}
              fontSize={toCardSize(37)}
              color="#b4c6ff"
              letterSpacing={0.04}
              anchorX="left"
              anchorY="top"
              sdfGlyphSize={64}
              position={[toCardX(96), toCardY(298), 0]}
            >
              {service.stackNote.toUpperCase()}
            </Text>
            <Text
              ref={registerText(zoneIdx, 'sv-sum', 0.97)}
              material={baseMat}
              font={FONT_PATHS.sans}
              fontSize={toCardSize(46)}
              lineHeight={1.32}
              maxWidth={toCardSize(1660)}
              color="#e2e8f0"
              anchorX="left"
              anchorY="top"
              sdfGlyphSize={64}
              position={[toCardX(96), toCardY(392), 0]}
            >
              {service.summary}
            </Text>
            {service.deliverables.map((deliv, i) => (
              <Text
                key={deliv}
                ref={registerText(zoneIdx, `sv-deliv-${i}`, 0.96)}
                material={baseMat}
                font={FONT_PATHS.sans}
                fontSize={toCardSize(43)}
                lineHeight={1.3}
                maxWidth={toCardSize(1620)}
                color="#f8fafc"
                anchorX="left"
                anchorY="top"
                sdfGlyphSize={64}
                position={[toCardX(96), toCardY(570 + i * 118), 0]}
              >
                {`›  ${deliv}`}
              </Text>
            ))}
          </>
        )}
      </group>

      <group ref={heroRef} position={[0, 0, 0.072]}>
        {skillsTab === 'skills' && (
          <>
            <Text
              ref={registerText(zoneIdx, 'sk-title', 1.0, 0.3)}
              material={baseMat}
              font={FONT_PATHS.display}
              fontSize={toCardSize(100)}
              maxWidth={toCardSize(1240)}
              color="#ffffff"
              outlineWidth={0.0022}
              outlineColor={skill.color}
              outlineOpacity={0.3}
              anchorX="left"
              anchorY="top"
              sdfGlyphSize={128}
              position={[toCardX(96), toCardY(164), 0]}
            >
              {skill.name}
            </Text>
            <Text
              ref={registerText(zoneIdx, 'sk-gauge-val', 1.0, 0.25)}
              material={baseMat}
              font={FONT_PATHS.display}
              fontSize={toCardSize(68)}
              color="#ffffff"
              outlineWidth={0.0018}
              outlineColor={skill.color}
              outlineOpacity={0.25}
              anchorX="center"
              anchorY="middle"
              sdfGlyphSize={128}
              position={[toCardX(1640), toCardY(486), 0]}
            >
              {skill.progress !== undefined ? `${skill.progress}%` : skill.name.slice(0, 4).toUpperCase()}
            </Text>
          </>
        )}
        {skillsTab === 'stack' && (
          <Text
            ref={registerText(zoneIdx, 'st-title', 1.0, 0.3)}
            material={baseMat}
            font={FONT_PATHS.display}
            fontSize={toCardSize(106)}
            color="#ffffff"
            outlineWidth={0.0024}
            outlineColor={tech.color}
            outlineOpacity={0.3}
            anchorX="left"
            anchorY="top"
            sdfGlyphSize={128}
            position={[toCardX(96), toCardY(174), 0]}
          >
            {tech.name}
          </Text>
        )}
        {skillsTab === 'services' && (
          <Text
            ref={registerText(zoneIdx, 'sv-title', 1.0, 0.28)}
            material={baseMat}
            font={FONT_PATHS.display}
            fontSize={toCardSize(84)}
            maxWidth={toCardSize(1580)}
            color="#ffffff"
            outlineWidth={0.002}
            outlineColor={service.color}
            outlineOpacity={0.28}
            anchorX="left"
            anchorY="top"
            sdfGlyphSize={128}
            position={[toCardX(96), toCardY(172), 0]}
          >
            {service.title}
          </Text>
        )}
      </group>
    </>
  );
};

interface ProjectsTypographyProps extends ZoneTypographyProps {
  project: ProjectItem;
}

export const ProjectsZoneTypography: React.FC<ProjectsTypographyProps> = ({
  zoneIdx,
  baseMat,
  registerText,
  midRef,
  heroRef,
  project,
}) => (
  <>
    <group ref={midRef} position={[0, 0, 0.032]}>
      <Text
        ref={registerText(zoneIdx, 'pr-eyebrow', 0.98)}
        material={baseMat}
        font={FONT_PATHS.mono}
        fontSize={toCardSize(36)}
        color="#b4c6ff"
        letterSpacing={0.04}
        anchorX="left"
        anchorY="top"
        sdfGlyphSize={64}
        position={[toCardX(96), toCardY(84), 0]}
      >
        {`04 / 06  ·  PROJECT ${project.index}  ·  ${project.category.toUpperCase()}`}
      </Text>
      <Text
        ref={registerText(zoneIdx, 'pr-status', 0.96)}
        material={baseMat}
        font={FONT_PATHS.mono}
        fontSize={toCardSize(33)}
        letterSpacing={0.04}
        color={project.status === 'Live' ? '#b4c6ff' : '#e2e8f0'}
        anchorX="left"
        anchorY="top"
        sdfGlyphSize={64}
        position={[toCardX(96), toCardY(144), 0]}
      >
        {`● ${project.status.toUpperCase()}`}
      </Text>
      <Text
        ref={registerText(zoneIdx, 'pr-desc', 0.98)}
        material={baseMat}
        font={FONT_PATHS.sans}
        fontSize={toCardSize(49)}
        lineHeight={1.3}
        maxWidth={toCardSize(1290)}
        color="#f4f4f5"
        anchorX="left"
        anchorY="top"
        sdfGlyphSize={64}
        position={[toCardX(96), toCardY(368), 0]}
      >
        {project.description}
      </Text>
      <Text
        ref={registerText(zoneIdx, 'pr-details', 0.94)}
        material={baseMat}
        font={FONT_PATHS.sans}
        fontSize={toCardSize(43)}
        lineHeight={1.3}
        maxWidth={toCardSize(1290)}
        color="#cbd5e1"
        anchorX="left"
        anchorY="top"
        sdfGlyphSize={64}
        position={[toCardX(96), toCardY(614), 0]}
      >
        {project.details}
      </Text>
      <Text
        ref={registerText(zoneIdx, 'pr-tech', 0.96)}
        material={baseMat}
        font={FONT_PATHS.mono}
        fontSize={toCardSize(32)}
        letterSpacing={0.04}
        maxWidth={toCardSize(1710)}
        color="#e4e4e7"
        anchorX="left"
        anchorY="top"
        sdfGlyphSize={64}
        position={[toCardX(96), toCardY(996), 0]}
      >
        {project.technologies.map((t) => `[ ${t.toUpperCase()} ]`).join('   ')}
      </Text>
      <Text
        ref={registerText(zoneIdx, 'pr-cta', 0.98)}
        material={baseMat}
        font={FONT_PATHS.mono}
        fontSize={toCardSize(30)}
        letterSpacing={0.045}
        color="#b4c6ff"
        anchorX="right"
        anchorY="top"
        sdfGlyphSize={64}
        position={[toCardX(1820), toCardY(1120), 0]}
      >
        TAP CARD FOR FULL INSPECTOR  ↗
      </Text>
    </group>

    <group ref={heroRef} position={[0, 0, 0.072]}>
      <Text
        ref={registerText(zoneIdx, 'pr-name', 1.0, 0.34)}
        material={baseMat}
        font={FONT_PATHS.display}
        fontSize={toCardSize(102)}
        maxWidth={toCardSize(1340)}
        color="#ffffff"
        outlineWidth={0.0026}
        outlineColor={project.accentColor}
        outlineOpacity={0.34}
        anchorX="left"
        anchorY="top"
        sdfGlyphSize={128}
        position={[toCardX(96), toCardY(212), 0]}
      >
        {project.name}
      </Text>
    </group>
  </>
);

interface JourneyTypographyProps extends ZoneTypographyProps {
  selectedJourneyIndex: number;
}

export const JourneyZoneTypography: React.FC<JourneyTypographyProps> = ({
  zoneIdx,
  baseMat,
  registerText,
  midRef,
  heroRef,
  selectedJourneyIndex,
}) => {
  const stepIdx = THREE.MathUtils.clamp(selectedJourneyIndex, 0, JOURNEY_STEPS.length - 1);
  const step = JOURNEY_STEPS[stepIdx];
  const isLatest = stepIdx === JOURNEY_STEPS.length - 1;
  const startX = 118;
  const span = VIRTUAL_W - 150 - startX;

  return (
    <>
      <group ref={midRef} position={[0, 0, 0.032]}>
        <Text
          ref={registerText(zoneIdx, 'jr-eyebrow', 0.98)}
          material={baseMat}
          font={FONT_PATHS.mono}
          fontSize={toCardSize(36)}
          color="#b4c6ff"
          letterSpacing={0.04}
          anchorX="left"
          anchorY="top"
          sdfGlyphSize={64}
          position={[toCardX(96), toCardY(84), 0]}
        >
          {`05 / 06  ·  JOURNEY  ·  ${step.phase} OF 0${JOURNEY_STEPS.length}`}
        </Text>
        {(step.highlight || isLatest) && (
          <Text
            ref={registerText(zoneIdx, 'jr-badge', 0.96)}
            material={baseMat}
            font={FONT_PATHS.mono}
            fontSize={toCardSize(34)}
            letterSpacing={0.04}
            color={step.highlight ? '#ffffff' : '#b4c6ff'}
            anchorX="left"
            anchorY="top"
            sdfGlyphSize={64}
            position={[toCardX(96), toCardY(148), 0]}
          >
            {step.highlight ? `★ ${step.highlight.toUpperCase()}` : '● CURRENT ACTIVE STAGE'}
          </Text>
        )}
        <Text
          ref={registerText(zoneIdx, 'jr-desc', 0.98)}
          material={baseMat}
          font={FONT_PATHS.sans}
          fontSize={toCardSize(50)}
          lineHeight={1.34}
          maxWidth={toCardSize(1660)}
          color="#f4f4f5"
          anchorX="left"
          anchorY="top"
          sdfGlyphSize={64}
          position={[toCardX(96), toCardY(484), 0]}
        >
          {step.description}
        </Text>
        {JOURNEY_STEPS.map((_, i) => {
          const cx = startX + (span * i) / (JOURNEY_STEPS.length - 1);
          const active = i === stepIdx;
          return (
            <Text
              key={`jr-pip-${i}`}
              ref={registerText(zoneIdx, `jr-pip-${i}`, active ? 1.0 : 0.78)}
              material={baseMat}
              font={FONT_PATHS.mono}
              fontSize={toCardSize(32)}
              color={active ? '#ffffff' : '#94a3b8'}
              anchorX="center"
              anchorY="top"
              sdfGlyphSize={64}
              position={[toCardX(cx), toCardY(1096), 0]}
            >
              {`0${i + 1}`}
            </Text>
          );
        })}
      </group>

      <group ref={heroRef} position={[0, 0, 0.072]}>
        <Text
          ref={registerText(zoneIdx, 'jr-title', 1.0, 0.28)}
          material={baseMat}
          font={FONT_PATHS.display}
          fontSize={toCardSize(88)}
          lineHeight={1.14}
          maxWidth={toCardSize(1600)}
          color="#ffffff"
          outlineWidth={0.002}
          outlineColor="#638cff"
          outlineOpacity={0.28}
          anchorX="left"
          anchorY="top"
          sdfGlyphSize={128}
          position={[toCardX(96), toCardY(226), 0]}
        >
          {step.title}
        </Text>
      </group>
    </>
  );
};

interface ContactTypographyProps extends ZoneTypographyProps {
  selectedContactId: string;
  istTime: string;
  onCopyEmail: () => void;
}

export const ContactZoneTypography: React.FC<ContactTypographyProps> = ({
  zoneIdx,
  baseMat,
  registerText,
  midRef,
  heroRef,
  selectedContactId,
  istTime,
  onCopyEmail,
}) => {
  const social: SocialChannel = getSocialById(selectedContactId);
  return (
    <>
      <group ref={midRef} position={[0, 0, 0.032]}>
        <Text
          ref={registerText(zoneIdx, 'ct-eyebrow', 0.98)}
          material={baseMat}
          font={FONT_PATHS.mono}
          fontSize={toCardSize(36)}
          color="#b4c6ff"
          letterSpacing={0.04}
          anchorX="left"
          anchorY="top"
          sdfGlyphSize={64}
          position={[toCardX(96), toCardY(84), 0]}
        >
          {`06 / 06  ·  CONTACT  ·  NEW DELHI ${istTime.toUpperCase()} IST`}
        </Text>
        <Text
          ref={registerText(zoneIdx, 'ct-copy', 0.97)}
          material={baseMat}
          font={FONT_PATHS.sans}
          fontSize={toCardSize(49)}
          lineHeight={1.34}
          maxWidth={toCardSize(1620)}
          color="#f4f4f5"
          anchorX="left"
          anchorY="top"
          sdfGlyphSize={64}
          position={[toCardX(96), toCardY(442), 0]}
        >
          Open to custom Discord bot development, responsive websites, and collaborative web builds.
        </Text>
        <Text
          ref={registerText(zoneIdx, 'ct-email-lbl', 0.92)}
          material={baseMat}
          font={FONT_PATHS.mono}
          fontSize={toCardSize(32)}
          letterSpacing={0.05}
          color="#94a3b8"
          anchorX="left"
          anchorY="top"
          sdfGlyphSize={64}
          position={[toCardX(96), toCardY(930), 0]}
        >
          DIRECT EMAIL (TAP TO COPY)
        </Text>
        <Text
          ref={registerText(zoneIdx, 'ct-channel', 0.98)}
          material={baseMat}
          font={FONT_PATHS.mono}
          fontSize={toCardSize(35)}
          letterSpacing={0.04}
          color="#b4c6ff"
          anchorX="left"
          anchorY="top"
          sdfGlyphSize={64}
          position={[toCardX(96), toCardY(1088), 0]}
        >
          {`${social.label.toUpperCase()}  ·  ${social.handle}`}
        </Text>
      </group>

      <group ref={heroRef} position={[0, 0, 0.072]}>
        <Text
          ref={registerText(zoneIdx, 'ct-h1', 1.0)}
          material={baseMat}
          font={FONT_PATHS.display}
          fontSize={toCardSize(92)}
          color="#ffffff"
          anchorX="left"
          anchorY="top"
          sdfGlyphSize={128}
          position={[toCardX(96), toCardY(178), 0]}
        >
          Have a project in mind?
        </Text>
        <Text
          ref={registerText(zoneIdx, 'ct-h2', 1.0, 0.34)}
          material={baseMat}
          font={FONT_PATHS.display}
          fontSize={toCardSize(92)}
          color="#9bb4ff"
          outlineWidth={0.0022}
          outlineColor="#638cff"
          outlineOpacity={0.34}
          anchorX="left"
          anchorY="top"
          sdfGlyphSize={128}
          position={[toCardX(96), toCardY(286), 0]}
        >
          {"Let's talk."}
        </Text>
        <Text
          ref={registerText(zoneIdx, 'ct-email', 1.0)}
          material={baseMat}
          font={FONT_PATHS.mono}
          fontSize={toCardSize(46)}
          color="#ffffff"
          anchorX="left"
          anchorY="top"
          sdfGlyphSize={64}
          position={[toCardX(96), toCardY(982), 0]}
          onClick={(e) => {
            e.stopPropagation();
            onCopyEmail();
          }}
          onPointerOver={() => {
            if (typeof document !== 'undefined') document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            if (typeof document !== 'undefined') document.body.style.cursor = '';
          }}
        >
          {BRAND_PROFILE.email}
        </Text>
      </group>
    </>
  );
};

interface ChannelBadgeTypographyProps {
  social: SocialChannel;
  active: boolean;
  baseMat: THREE.MeshBasicMaterial;
  registerText: RegisterZoneTextFn;
}

export const ChannelBadgeTypography: React.FC<ChannelBadgeTypographyProps> = ({
  social,
  active,
  baseMat,
  registerText,
}) => (
  <group position={[0, 0, 0.022]}>
    <Text
      ref={registerText(5, `ch-lbl-${social.id}`, 0.98)}
      material={baseMat}
      font={FONT_PATHS.display}
      fontSize={0.056}
      maxWidth={0.56}
      color={active ? '#ffffff' : '#e4e4e7'}
      anchorX="left"
      anchorY="middle"
      sdfGlyphSize={64}
      position={[-0.275, 0.038, 0]}
    >
      {social.label.toUpperCase()}
    </Text>
    <Text
      ref={registerText(5, `ch-hdl-${social.id}`, 0.88)}
      material={baseMat}
      font={FONT_PATHS.mono}
      fontSize={social.handle.length > 18 ? 0.0245 : 0.035}
      maxWidth={0.5}
      color={active ? '#9bb4ff' : '#a1a1aa'}
      anchorX="left"
      anchorY="middle"
      sdfGlyphSize={64}
      position={[-0.275, -0.042, 0]}
    >
      {social.handle}
    </Text>
    <Text
      ref={registerText(5, `ch-arrow-${social.id}`, active ? 0.96 : 0.6)}
      material={baseMat}
      font={FONT_PATHS.mono}
      fontSize={social.id === 'email' ? 0.024 : 0.042}
      color={active ? '#ffffff' : '#9bb4ff'}
      anchorX="right"
      anchorY="middle"
      sdfGlyphSize={64}
      position={[0.285, 0.036, 0]}
    >
      {social.id === 'email' ? 'COPY' : '↗'}
    </Text>
  </group>
);
