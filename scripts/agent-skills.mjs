import {createHash} from 'node:crypto';
import {mkdir, readdir, readFile, rm, writeFile} from 'node:fs/promises';
import {dirname, resolve} from 'node:path';
import matter from 'gray-matter';

export const AGENT_SKILLS_SCHEMA = 'https://schemas.agentskills.io/discovery/0.2.0/schema.json';
export const WELL_KNOWN_DIR = 'public/.well-known/agent-skills';
export const SKILL_ALIAS_PATH = 'public/skill.md';
export const PRIMARY_SKILL = 'tabularis-database';

// Curated allowlist of approved public skills under TabularisDB/tabularis/skills/.
// Keeping this list explicit excludes .claude/skills, .agents/skills and internal
// repository tooling from the public discovery index.
export const APPROVED_PUBLIC_SKILLS = [
    'tabularis-database',
    'tabularis-notebooks',
    'tabularis-plugin-development',
    'tabularis-query-optimization',
];

const SKILL_NAME_PATTERN = /^(?!.*--)[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/;
const DIGEST_PATTERN = /^sha256:[a-f0-9]{64}$/;
const MAX_DESCRIPTION_LENGTH = 1024;
const FRONTMATTER_PATTERN = /^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/;

export function computeSha256Digest(rawBytes) {
    if (!(rawBytes instanceof Uint8Array) || rawBytes.byteLength === 0) {
        throw new Error('Cannot hash empty or non-binary skill bytes');
    }
    return `sha256:${createHash('sha256').update(rawBytes).digest('hex')}`;
}

export function parseAndValidateSkill(expectedSlug, rawBytes) {
    if (!SKILL_NAME_PATTERN.test(expectedSlug)) {
        throw new Error(`Invalid skill name "${expectedSlug}"`);
    }
    if (!(rawBytes instanceof Uint8Array) || rawBytes.byteLength === 0) {
        throw new Error(`Skill "${expectedSlug}" source is empty`);
    }

    const buffer = Buffer.from(rawBytes);
    const text = buffer.toString('utf8');
    if (!FRONTMATTER_PATTERN.test(text)) {
        throw new Error(`Skill "${expectedSlug}" is missing YAML frontmatter`);
    }

    let parsed;
    try {
        parsed = matter(text);
    } catch (err) {
        throw new Error(`Skill "${expectedSlug}" has malformed YAML frontmatter: ${err.message}`);
    }

    const {data, content} = parsed;
    if (!data || typeof data !== 'object') {
        throw new Error(`Skill "${expectedSlug}" has invalid frontmatter data`);
    }

    const name = typeof data.name === 'string' ? data.name.trim() : '';
    if (!name || !SKILL_NAME_PATTERN.test(name)) {
        throw new Error(`Skill "${expectedSlug}" has missing or invalid frontmatter name`);
    }
    if (name !== expectedSlug) {
        throw new Error(`Skill "${expectedSlug}" frontmatter name "${name}" does not match expected slug`);
    }

    if (data.internal === true || data.metadata?.internal === true) {
        throw new Error(`Skill "${expectedSlug}" is marked internal and cannot be published`);
    }

    const description = typeof data.description === 'string' ? data.description.trim() : '';
    if (!description) {
        throw new Error(`Skill "${expectedSlug}" is missing a frontmatter description`);
    }
    if (description.length > MAX_DESCRIPTION_LENGTH) {
        throw new Error(
            `Skill "${expectedSlug}" description exceeds ${MAX_DESCRIPTION_LENGTH} characters (${description.length})`,
        );
    }

    if (!content.trim()) {
        throw new Error(`Skill "${expectedSlug}" has an empty Markdown body`);
    }

    return {
        name,
        type: 'skill-md',
        description,
        url: `/.well-known/agent-skills/${name}/SKILL.md`,
        digest: computeSha256Digest(buffer),
        rawBytes: buffer,
    };
}

export async function buildAgentSkillsBundle({
    baseUrl,
    approvedSkills = APPROVED_PUBLIC_SKILLS,
    primarySkill = PRIMARY_SKILL,
    fetchBytes,
}) {
    if (!Array.isArray(approvedSkills) || approvedSkills.length === 0) {
        throw new Error('Approved public skills list cannot be empty');
    }

    const seen = new Set();
    for (const slug of approvedSkills) {
        if (typeof slug !== 'string' || !SKILL_NAME_PATTERN.test(slug)) {
            throw new Error(`Invalid skill name in allowlist: "${slug}"`);
        }
        if (seen.has(slug)) {
            throw new Error(`Duplicate skill name in allowlist: "${slug}"`);
        }
        seen.add(slug);
    }

    if (!seen.has(primarySkill)) {
        throw new Error(`Primary skill "${primarySkill}" must be in the approved skills list`);
    }

    const cleanBase = baseUrl.replace(/\/+$/, '');
    const skills = [];
    for (const slug of approvedSkills) {
        const sourceUrl = `${cleanBase}/skills/${slug}/SKILL.md`;
        const rawBytes = await fetchBytes(sourceUrl);
        skills.push(parseAndValidateSkill(slug, rawBytes));
    }

    const primaryEntry = skills.find((skill) => skill.name === primarySkill);
    const index = {
        $schema: AGENT_SKILLS_SCHEMA,
        skills: skills.map(({name, type, description, url, digest}) => ({
            name,
            type,
            description,
            url,
            digest,
        })),
    };

    return {
        index,
        skills,
        primarySkill,
        primaryBytes: primaryEntry.rawBytes,
    };
}

export async function verifyWrittenAgentSkills(rootDir, primarySkill = PRIMARY_SKILL) {
    const wellKnownAbs = resolve(rootDir, WELL_KNOWN_DIR);
    const indexAbs = resolve(wellKnownAbs, 'index.json');
    const aliasAbs = resolve(rootDir, SKILL_ALIAS_PATH);

    const index = JSON.parse(await readFile(indexAbs, 'utf8'));
    if (index.$schema !== AGENT_SKILLS_SCHEMA) {
        throw new Error(`Unexpected agent-skills index $schema: ${index.$schema}`);
    }
    if (!Array.isArray(index.skills) || index.skills.length === 0) {
        throw new Error('Agent-skills index contains no skills');
    }

    let primaryBytes = null;
    for (const entry of index.skills) {
        if (!SKILL_NAME_PATTERN.test(entry.name)) {
            throw new Error(`Invalid skill name in written index: "${entry.name}"`);
        }
        if (entry.type !== 'skill-md') {
            throw new Error(`Unsupported skill type in written index for "${entry.name}": ${entry.type}`);
        }
        const expectedUrl = `/.well-known/agent-skills/${entry.name}/SKILL.md`;
        if (entry.url !== expectedUrl) {
            throw new Error(`Unexpected URL for "${entry.name}": ${entry.url}`);
        }
        if (!DIGEST_PATTERN.test(entry.digest)) {
            throw new Error(`Invalid digest format for "${entry.name}": ${entry.digest}`);
        }

        const skillBytes = await readFile(resolve(wellKnownAbs, entry.name, 'SKILL.md'));
        const actualDigest = computeSha256Digest(skillBytes);
        if (actualDigest !== entry.digest) {
            throw new Error(
                `Digest mismatch for "${entry.name}": index has ${entry.digest}, disk has ${actualDigest}`,
            );
        }
        if (entry.name === primarySkill) {
            primaryBytes = skillBytes;
        }
    }

    if (!primaryBytes) {
        throw new Error(`Primary skill "${primarySkill}" missing from written index`);
    }

    const aliasBytes = await readFile(aliasAbs);
    if (Buffer.compare(aliasBytes, primaryBytes) !== 0) {
        throw new Error(`${SKILL_ALIAS_PATH} bytes do not match ${WELL_KNOWN_DIR}/${primarySkill}/SKILL.md`);
    }

    return index;
}

export async function writeAndVerifyAgentSkills(rootDir, bundle) {
    const wellKnownAbs = resolve(rootDir, WELL_KNOWN_DIR);
    await mkdir(wellKnownAbs, {recursive: true});

    const allowedNames = new Set(bundle.skills.map((skill) => skill.name));
    const existing = await readdir(wellKnownAbs, {withFileTypes: true});
    for (const entry of existing) {
        if (entry.isDirectory() && !allowedNames.has(entry.name)) {
            await rm(resolve(wellKnownAbs, entry.name), {recursive: true, force: true});
        }
    }

    for (const skill of bundle.skills) {
        const skillPath = resolve(wellKnownAbs, skill.name, 'SKILL.md');
        await mkdir(dirname(skillPath), {recursive: true});
        await writeFile(skillPath, skill.rawBytes);
    }

    await writeFile(resolve(wellKnownAbs, 'index.json'), JSON.stringify(bundle.index, null, 2) + '\n', 'utf8');

    const aliasAbs = resolve(rootDir, SKILL_ALIAS_PATH);
    await mkdir(dirname(aliasAbs), {recursive: true});
    await writeFile(aliasAbs, bundle.primaryBytes);

    return verifyWrittenAgentSkills(rootDir, bundle.primarySkill);
}
