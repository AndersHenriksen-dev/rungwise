| Primitive | Controlled by | Example |
|---|---|---|
| Prompts | the user | a slash command or menu option |
| Resources | the application | file contents, git history |
| Tools | the model | an API call, writing a file |

## Placement rule

- A capability the model should trigger on its own is a tool.
- Context the host should choose to attach is a resource.
- A template the user picks is a prompt.

## Checklist

- Load only the servers a task needs: MCP tool definitions cost context like any tools.
- Treat tools as code execution and annotations as untrusted.
- The host must get the user's explicit consent before invoking any tool.
- Version 2026-07-28: requests are stateless; sampling, roots and the old SSE transport are deprecated.
