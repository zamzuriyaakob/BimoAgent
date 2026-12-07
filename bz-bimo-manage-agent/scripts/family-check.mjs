#!/usr/bin/env node
/**
 * bz-bimo-manage-agent — Pengimbas Kesihatan Keluarga Ejen & Audit Rekod Hayat (Deterministik).
 *
 * Penggunaan:
 *   node skills/bz-bimo-manage-agent/scripts/family-check.mjs [folder-skills]
 *
 * Semakan yang dijalankan:
 *   1. Semua folder skills/bz-[nama] mempunyai SKILL.md dengan frontmatter name: yang sepadan.
 *   2. Pariti 1:1 antara folder skills/bz-[nama], sync-to-all-ai.ps1, sync-to-global.ps1,
 *      skills/agents/bz-[ejen]/agent.md, dan skills/docs/[skill]/README.md.
 *   3. Semakan pautan handoff antara skill (bz-bimo-* / bz-connect-fb / bz-postgres-switcher).
 *   4. Audit blok "Rekod Hayat Ejen (Lifecycle)" dalam setiap skills/docs/[skill]/README.md
 *      (Tarikh Lahir, Status: ASAL vs DIKEMASKINI, Tarikh Kemaskini Terakhir).
 *
 * Tiada dependency npm luar. Node 18+.
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const argDir = process.argv[2] || 'skills';
const SKILLS_DIR = resolve(process.cwd(), argDir);

if (!existsSync(SKILLS_DIR)) {
  console.error('Folder skills tidak wujud: ' + SKILLS_DIR);
  process.exit(2);
}

const errors = [];
const warnings = [];

const skillFolders = readdirSync(SKILLS_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory() && d.name.startsWith('bz-'))
  .map((d) => d.name)
  .sort();

const skillSet = new Set(skillFolders);

function parsePsSkillNames(psFile) {
  const full = join(SKILLS_DIR, psFile);
  if (!existsSync(full)) {
    errors.push(`Skrip sync tiada: ${psFile}`);
    return new Set();
  }
  const text = readFileSync(full, 'utf8');
  const m = text.match(/\$SkillNames\s*=\s*@\(([\s\S]*?)\)/);
  if (!m) {
    errors.push(`Tatasusunan $SkillNames tidak ditemui dalam ${psFile}`);
    return new Set();
  }
  const items = [...m[1].matchAll(/['"]([^'"]+)['"]/g)].map((x) => x[1]);
  return new Set(items);
}

const syncAllSet = parsePsSkillNames('sync-to-all-ai.ps1');
const syncGlobalSet = parsePsSkillNames('sync-to-global.ps1');

for (const name of skillFolders) {
  if (!syncAllSet.has(name)) errors.push(`${name} tiada dalam sync-to-all-ai.ps1`);
  if (!syncGlobalSet.has(name)) errors.push(`${name} tiada dalam sync-to-global.ps1`);
}
for (const name of syncAllSet) {
  if (!skillSet.has(name)) errors.push(`sync-to-all-ai.ps1 menyenaraikan skill tidak wujud: ${name}`);
}
for (const name of syncGlobalSet) {
  if (!skillSet.has(name)) errors.push(`sync-to-global.ps1 menyenaraikan skill tidak wujud: ${name}`);
}

const agentsDir = join(SKILLS_DIR, 'agents');
const agentFolders = existsSync(agentsDir)
  ? readdirSync(agentsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && d.name.startsWith('bz-'))
      .map((d) => d.name)
      .sort()
  : [];

const agentToSkill = new Map();
const coveredSkillsByAgent = new Set();

for (const agentName of agentFolders) {
  const agentMdPath = join(agentsDir, agentName, 'agent.md');
  if (!existsSync(agentMdPath)) {
    errors.push(`Fail agent.md tiada untuk ejen: ${agentName}`);
    continue;
  }
  const content = readFileSync(agentMdPath, 'utf8');
  const fmNameMatch = content.match(/^name:\s*([a-z0-9-]+)\s*$/m);
  if (!fmNameMatch || fmNameMatch[1] !== agentName) {
    errors.push(`Frontmatter name: dalam agents/${agentName}/agent.md tidak sepadan dengan nama folder`);
  }
  const skillDirMatch = content.match(/SKILL_DIR`?\s*=\s*`?SKILLS_ROOT[\\/](bz-[a-z0-9-]+)[\\/]`?/);
  if (!skillDirMatch) {
    errors.push(`SKILL_DIR = SKILLS_ROOT\\<skill>\\ tidak ditemui dalam agents/${agentName}/agent.md`);
  } else {
    const targetSkill = skillDirMatch[1];
    if (!skillSet.has(targetSkill)) {
      errors.push(`agents/${agentName}/agent.md merujuk skill tidak wujud: ${targetSkill}`);
    } else {
      agentToSkill.set(agentName, targetSkill);
      coveredSkillsByAgent.add(targetSkill);
    }
  }
  if (!/proceed with recommendation/i.test(content) || !/RECOMMENDED/.test(content)) {
    errors.push(`agents/${agentName}/agent.md belum mempunyai Protokol Soalan Mesra Pengguna (RECOMMENDED + Proceed with recommendation)`);
  }
}

for (const s of skillFolders) {
  if (!coveredSkillsByAgent.has(s)) {
    errors.push(`Tiada templat ejen dalam skills/agents/ yang dipetakan ke skill: ${s}`);
  }
}

const lifecycleReport = [];
let asalCount = 0;
let updatedCount = 0;
let missingLifecycleCount = 0;

for (const s of skillFolders) {
  const skillMd = join(SKILLS_DIR, s, 'SKILL.md');
  if (!existsSync(skillMd)) {
    errors.push(`SKILL.md tiada dalam skills/${s}/`);
  } else {
    const sm = readFileSync(skillMd, 'utf8');
    const nm = sm.match(/^name:\s*([a-z0-9-]+)\s*$/m);
    if (!nm || nm[1] !== s) {
      errors.push(`Frontmatter name: dalam ${s}/SKILL.md tidak sepadan dengan folder ${s}`);
    }
    const refs = [...new Set([...sm.matchAll(/(?<![a-z0-9-])(bz-bimo-[a-z0-9-]+|bz-connect-fb|bz-postgres-switcher)(?![a-z0-9-])/g)].map((m) => m[1]))];
    for (const r of refs) {
      if (r === 'bz-bimo-N' || r === 'bz-bimo-NNN') continue;
      if (r.endsWith('-') && skillFolders.some((f) => f.startsWith(r))) continue;
      if (!skillSet.has(r)) {
        errors.push(`Pautan handoff tidak wujud dalam ${s}/SKILL.md: ${r}`);
      }
    }
    if (!/proceed with recommendation/i.test(sm) || !/## ❓/.test(sm)) {
      errors.push(`${s}/SKILL.md belum mempunyai Protokol Soalan Mesra Pengguna (## ❓ + Proceed with recommendation)`);
    }
  }

  const docPath = join(SKILLS_DIR, 'docs', s, 'README.md');
  if (!existsSync(docPath)) {
    errors.push(`Dokumentasi manusia tiada: skills/docs/${s}/README.md`);
    missingLifecycleCount++;
    lifecycleReport.push({ skill: s, hasLifecycle: false, status: 'MISSING_DOC' });
    continue;
  }
  const docText = readFileSync(docPath, 'utf8');
  const birthMatch = docText.match(/-\s*\*\*Tarikh Lahir:\*\*\s*([^\r\n]+)/i);
  const statusMatch = docText.match(/-\s*\*\*Status:\*\*\s*(ASAL|DIKEMASKINI)/i);
  const updatedMatch = docText.match(/-\s*\*\*Tarikh Kemaskini Terakhir:\*\*\s*([^\r\n]+)/i);
  const verMatch = docText.match(/-\s*\*\*Versi Ejen:\*\*\s*([^\r\n]+)/i);

  if (!birthMatch || !statusMatch || !updatedMatch) {
    errors.push(`Blok Rekod Hayat Ejen (Tarikh Lahir/Status/Tarikh Kemaskini) tidak lengkap dalam skills/docs/${s}/README.md`);
    missingLifecycleCount++;
    lifecycleReport.push({ skill: s, hasLifecycle: false, status: 'MISSING_LIFECYCLE' });
  } else {
    const st = statusMatch[1].toUpperCase();
    if (st === 'ASAL') asalCount++;
    else updatedCount++;
    lifecycleReport.push({
      skill: s,
      hasLifecycle: true,
      birthDate: birthMatch[1].trim(),
      status: st,
      lastUpdated: updatedMatch[1].trim(),
      version: verMatch ? verMatch[1].trim() : 'v1.0.0',
    });
  }
}

const docsRootReadme = join(SKILLS_DIR, 'README.md');
const agentBimoDoc = join(SKILLS_DIR, 'docs', 'agentbimo.md');
if (!existsSync(docsRootReadme)) errors.push('skills/README.md tiada');
if (!existsSync(agentBimoDoc)) errors.push('skills/docs/agentbimo.md tiada');

if (existsSync(docsRootReadme)) {
  const rt = readFileSync(docsRootReadme, 'utf8');
  for (const s of skillFolders) {
    if (!rt.includes(s)) errors.push(`skills/README.md belum menyenaraikan skill: ${s}`);
  }
}
if (existsSync(agentBimoDoc)) {
  const ab = readFileSync(agentBimoDoc, 'utf8');
  for (const s of skillFolders) {
    if (!ab.includes(s)) errors.push(`skills/docs/agentbimo.md belum menyenaraikan skill: ${s}`);
  }
}

const out = {
  ok: errors.length === 0,
  skillsCount: skillFolders.length,
  agentsCount: agentFolders.length,
  lifecycleSummary: {
    ASAL: asalCount,
    DIKEMASKINI: updatedCount,
    MISSING: missingLifecycleCount,
  },
  errors,
  warnings,
  lifecycle: lifecycleReport,
};

console.log(JSON.stringify(out, null, 2));
process.exit(errors.length === 0 ? 0 : 1);
