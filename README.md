# WooStack

Recommendations for building software with AI agents, led by the software factory: a team of persistent
bots that takes work from request to monitored deploy, on several projects at once. It is written for
senior engineers and describes the setup we recommend, based on linked research and otherwise on our experience
and judgment.

**[Set up the factory](apps/docs/content/docs/setup.mdx)**, or start with the
[overview](apps/docs/content/docs/index.mdx).

| Part | What it gives you |
| --- | --- |
| [Factory](apps/docs/content/docs/index.mdx) | How work moves between bots, how to verify a change nobody read line by line, and a starter `SOUL.md` for each role. The commands are for [Orca bots](https://orca.dev/docs/bots), which we recommend. |
| [Skills](apps/docs/content/docs/skills.mdx) | Instructions for a coding assistant to plan, build and check work. The bots use them, and so can you without any bots. |
| [Stack](apps/docs/content/docs/recommended-stack.mdx) | The technologies and infrastructure we recommend. |

## Install the skills

With Node.js and pnpm, from your repository's root:

```bash
pnpx skills add woostack-labs/woostack
```

Add `--skill woostack-execute` to install just one. Each works alone and needs no configuration.

| Skill | Use it to |
| --- | --- |
| [woostack-execute](skills/woostack-execute/SKILL.md) | Make, fix or simplify something and open the pull request |
| [woostack-orchestrate](skills/woostack-orchestrate/SKILL.md) | Split bigger work across several workers |
| [woostack-whiteboard](skills/woostack-whiteboard/SKILL.md) | Work out what to build, or check a specification |
| [woostack-prototype](skills/woostack-prototype/SKILL.md) | Try a screen as a working mockup before it is built |
| [woostack-debug](skills/woostack-debug/SKILL.md) | Prove why something breaks |
| [woostack-qa](skills/woostack-qa/SKILL.md) | Test a running web app |
| [woostack-design-system](skills/woostack-design-system/SKILL.md) | Build a catalog of your real components |
| [woostack-init](skills/woostack-init/SKILL.md) | Set up a project's root documents |

To try one, ask your assistant for something small:

```text
/woostack-execute Add the commands for running our tests to the README.
```

## Contribute

See [CONTRIBUTING.md](CONTRIBUTING.md). Licensed under [MIT](LICENSE).
