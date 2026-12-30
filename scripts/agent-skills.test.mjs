import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtemp, mkdir, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {
    AGENT_SKILLS_SCHEMA,
    APPROVED_PUBLIC_SKILLS,
    PRIMARY_SKILL,
    buildAgentSkillsBundle,
    computeSha256Digest,
    parseAndValidateSkill,
    verifyWrittenAgentSkills,
    writeAndVerifyAgentSkills,
} from './agent-skills.mjs';

function sha256(content) {
    return `sha256:${createHash('sha256').update(content).digest('hex')}`;
}

function makeSkillMarkdown({name, description, body = '# Instructions\n\nFollow the workflow.\n', extraFrontmatter = ''}) {
    return Buffer.from(
        `---\nname: ${name}\ndescription: >-\n  ${description}\n${extraFrontmatter}---\n\n${body}`,
        'utf8',
    );
}

test('parseAndValidateSkill extracts name, full description, url and exact byte digest', () => {
    const raw = makeSkillMarkdown({
        name: 'tabularis-database',
        description: 'Inspect schemas and preview changes safely on Tabularis MCP connections.',
    });

    const parsed = parseAndValidateSkill('tabularis-database', raw);

    assert.equal(parsed.name, 'tabularis-database');
    assert.equal(parsed.type, 'skill-md');
    assert.equal(parsed.description, 'Inspect schemas and preview changes safely on Tabularis MCP connections.');
    assert.equal(parsed.url, '/.well-known/agent-skills/tabularis-database/SKILL.md');
    assert.equal(parsed.digest, sha256(raw));
    assert.equal(Buffer.compare(parsed.rawBytes, raw), 0);
});

test('parseAndValidateSkill rejects missing frontmatter, mismatched name, internal skills, and overlong description', () => {
    assert.throws(
        () => parseAndValidateSkill('tabularis-database', Buffer.from('# No frontmatter\n', 'utf8')),
        /frontmatter/i,
    );

    assert.throws(
        () =>
            parseAndValidateSkill(
                'tabularis-database',
                makeSkillMarkdown({name: 'other-skill', description: 'Wrong name'}),
            ),
        /name.*match/i,
    );

    assert.throws(
        () =>
            parseAndValidateSkill(
                'tabularis-database',
                makeSkillMarkdown({
                    name: 'tabularis-database',
                    description: 'Internal skill',
                    extraFrontmatter: 'metadata:\n  internal: true\n',
                }),
            ),
        /internal/i,
    );

    assert.throws(
        () =>
            parseAndValidateSkill(
                'tabularis-database',
                makeSkillMarkdown({
                    name: 'tabularis-database',
                    description: 'a'.repeat(1025),
                }),
            ),
        /1024/,
    );

    assert.throws(
        () =>
            parseAndValidateSkill(
                'tabularis-database',
                makeSkillMarkdown({name: 'tabularis-database', description: 'Empty body', body: '   \n'}),
            ),
        /body/i,
    );
});

test('buildAgentSkillsBundle fetches only approved public skills and builds valid v0.2.0 index', async () => {
    const dbBytes = makeSkillMarkdown({
        name: 'tabularis-database',
        description: 'Database skill description.',
    });
    const nbBytes = makeSkillMarkdown({
        name: 'tabularis-notebooks',
        description: 'Notebooks skill description.',
    });
    const requestedUrls = [];

    const bundle = await buildAgentSkillsBundle({
        baseUrl: 'https://raw.githubusercontent.com/TabularisDB/tabularis/main',
        approvedSkills: ['tabularis-database', 'tabularis-notebooks'],
        primarySkill: 'tabularis-database',
        fetchBytes: async (url) => {
            requestedUrls.push(url);
            if (url.endsWith('/skills/tabularis-database/SKILL.md')) return dbBytes;
            if (url.endsWith('/skills/tabularis-notebooks/SKILL.md')) return nbBytes;
            throw new Error(`Unexpected URL: ${url}`);
        },
    });

    assert.deepEqual(requestedUrls, [
        'https://raw.githubusercontent.com/TabularisDB/tabularis/main/skills/tabularis-database/SKILL.md',
        'https://raw.githubusercontent.com/TabularisDB/tabularis/main/skills/tabularis-notebooks/SKILL.md',
    ]);
    assert.equal(bundle.index.$schema, AGENT_SKILLS_SCHEMA);
    assert.equal(bundle.index.skills.length, 2);
    assert.deepEqual(bundle.index.skills[0], {
        name: 'tabularis-database',
        type: 'skill-md',
        description: 'Database skill description.',
        url: '/.well-known/agent-skills/tabularis-database/SKILL.md',
        digest: sha256(dbBytes),
    });
    assert.equal(Buffer.compare(bundle.primaryBytes, dbBytes), 0);
});

test('buildAgentSkillsBundle rejects unsafe skill slugs and fails cleanly when any source is missing', async () => {
    await assert.rejects(
        () =>
            buildAgentSkillsBundle({
                baseUrl: 'https://example.test',
                approvedSkills: ['tabularis-database', '../.claude/skills/internal'],
                primarySkill: 'tabularis-database',
                fetchBytes: async () => Buffer.from(''),
            }),
        /invalid skill name/i,
    );

    await assert.rejects(
        () =>
            buildAgentSkillsBundle({
                baseUrl: 'https://example.test',
                approvedSkills: ['tabularis-database', 'tabularis-notebooks'],
                primarySkill: 'tabularis-database',
                fetchBytes: async (url) => {
                    if (url.endsWith('/tabularis-database/SKILL.md')) {
                        return makeSkillMarkdown({name: 'tabularis-database', description: 'Valid.'});
                    }
                    throw new Error('GET -> 404 Not Found');
                },
            }),
        /404/,
    );
});

test('writeAndVerifyAgentSkills writes exact bytes, removes stale skills, and detects corruption', async () => {
    const tempRoot = await mkdtemp(join(tmpdir(), 'tabularis-skills-test-'));
    try {
        // Seed a stale unapproved skill directory that must be cleaned up.
        const staleDir = join(tempRoot, 'public/.well-known/agent-skills/stale-internal-skill');
        await mkdir(staleDir, {recursive: true});
        await writeFile(join(staleDir, 'SKILL.md'), 'stale');

        const dbBytes = makeSkillMarkdown({
            name: 'tabularis-database',
            description: 'Work with live databases through Tabularis MCP.',
        });
        const bundle = await buildAgentSkillsBundle({
            baseUrl: 'https://example.test',
            approvedSkills: ['tabularis-database'],
            primarySkill: 'tabularis-database',
            fetchBytes: async () => dbBytes,
        });

        await writeAndVerifyAgentSkills(tempRoot, bundle);

        const servedSkill = await readFile(
            join(tempRoot, 'public/.well-known/agent-skills/tabularis-database/SKILL.md'),
        );
        const aliasSkill = await readFile(join(tempRoot, 'public/skill.md'));
        const index = JSON.parse(await readFile(join(tempRoot, 'public/.well-known/agent-skills/index.json'), 'utf8'));

        assert.equal(Buffer.compare(servedSkill, dbBytes), 0);
        assert.equal(Buffer.compare(aliasSkill, dbBytes), 0);
        assert.equal(index.skills[0].digest, computeSha256Digest(servedSkill));
        await assert.rejects(() => readFile(join(staleDir, 'SKILL.md')), {code: 'ENOENT'});

        // Mutating 1 byte on disk must fail digest verification.
        await writeFile(
            join(tempRoot, 'public/.well-known/agent-skills/tabularis-database/SKILL.md'),
            Buffer.concat([servedSkill, Buffer.from('\n')]),
        );
        await assert.rejects(() => verifyWrittenAgentSkills(tempRoot, 'tabularis-database'), /digest mismatch/i);
    } finally {
        await rm(tempRoot, {recursive: true, force: true});
    }
});

test('APPROVED_PUBLIC_SKILLS includes primary tabularis-database skill and excludes internal paths', () => {
    assert.ok(APPROVED_PUBLIC_SKILLS.includes(PRIMARY_SKILL));
    assert.equal(PRIMARY_SKILL, 'tabularis-database');
    for (const slug of APPROVED_PUBLIC_SKILLS) {
        assert.match(slug, /^(?!.*--)[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/);
    }
});
