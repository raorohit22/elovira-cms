# Claude Code Token-Optimization Agents

Project-level Claude Code subagents for focused repository exploration, context budgeting, implementation planning, test triage, and session handoff.

## Install

Copy the `.claude` folder into the root of your project:

```text
your-project/
└── .claude/
    └── agents/
        ├── repo-scout.md
        ├── context-budget-auditor.md
        ├── implementation-planner.md
        ├── test-triage.md
        └── session-handover.md
```

Or install them for every project on this Windows account by copying the `agents` directory to:

```text
%USERPROFILE%\.claude\agents\
```

Project-level agents belong in `<project>/.claude/agents/`. User-level agents belong in `%USERPROFILE%\.claude\agents\`.

## Use

Start/restart Claude Code if this is the first time the agents directory is being created. Then ask Claude Code to use an agent by name, for example:

- `Use repo-scout to locate the authentication and RBAC implementation. Only inspect the files needed.`
- `Use context-budget-auditor to plan a minimal investigation of the billing module.`
- `Use implementation-planner to create a minimal plan for adding appointment scheduling.`
- `Use test-triage to diagnose this specific failing test: ...`
- `Use session-handover to update .claude/HANDOFF.md with the current verified progress.`

You can also invoke them with the `@` agent picker if available in your Claude Code interface.

## Model selection and API-provider compatibility

The included agents use `haiku` for lightweight tasks and `sonnet` for planning. These are Claude Code model aliases, not guarantees that a third-party API provider exposes those models. If your provider only supports a particular model, change each `model:` value to a supported alias/model ID, or use `model: inherit` (which may cause agents to use the main session's more expensive model).

Do not assume that using subagents always saves tokens: each subagent has its own context and produces its own output. Delegate only bounded tasks where the returned summary is cheaper than loading and reasoning over all the material in the main session.

## Important

- These are subagent definitions, not slash-command skills.
- They do not automatically compact the parent conversation or enforce a hard token budget.
- Keep your root `CLAUDE.md` concise and avoid duplicating these agent prompts there.
- The agents are read-only except `session-handover`, which can write the explicitly requested handoff file.
- Review tool permissions and provider model compatibility before using them in a sensitive repository.
