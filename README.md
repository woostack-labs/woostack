# WooStack

WooStack has three parts. Use any of them without the others.

- **[Tech stack](apps/docs/content/docs/recommended-stack.mdx):** recommended technologies and how they
  fit together.
- **[Skills](apps/docs/content/docs/getting-started.mdx):** teach your coding assistant to plan, build
  and check work.
- **[Agent teams](apps/docs/content/docs/agent-teams/index.mdx):** roles and starter templates for a team
  of [Orca bots](https://orca.dev/docs/bots) that takes work from request to monitored deploy.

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
