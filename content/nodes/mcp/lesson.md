Every tool so far was defined inside one application. The Model Context Protocol (MCP) moves tools, and two other
kinds of context, behind a standard interface, so one server can serve any compatible application. It does for agent
integrations what the Language Server Protocol did for editors, which the spec names as its inspiration.

## The integration arithmetic

Without a standard, $N$ applications that each want $M$ systems need up to $N \times M$ integrations. With one
protocol, each application implements a client once and each system a server once: $N + M$. Ten AI applications and
forty internal systems are 400 custom integrations or 50 implementations. That is the whole economic case, and it is
why MCP spread.

## Roles

MCP messages are JSON-RPC 2.0. There are three roles:

- **Host:** the AI application the user runs, such as a chat app or an IDE.
- **Client:** a connector inside the host, one per server.
- **Server:** a service that offers context and capabilities.

```visual
type: flow
caption: One host runs a client per server; the model sees what the host chooses to pass on.
nodes:
  - { id: user, label: User, kind: human }
  - { id: host, label: Host app, kind: llm }
  - { id: c1, label: Client A, kind: tool }
  - { id: c2, label: Client B, kind: tool }
  - { id: s1, label: Git server, kind: data }
  - { id: s2, label: CRM server, kind: data }
edges:
  - { from: user, to: host }
  - { from: host, to: c1 }
  - { from: host, to: c2 }
  - { from: c1, to: s1 }
  - { from: c2, to: s2 }
```

## Three primitives, three controllers

A server can offer three kinds of thing, and the spec's key idea is who controls each:

| Primitive | Controlled by | Example |
|---|---|---|
| Prompts | the user | a slash command or menu option |
| Resources | the application | file contents, git history |
| Tools | the model | an API call, writing a file |

So a tool is something the model decides to call, as in the tool calling lesson. A resource is context the host
attaches, deciding itself what the model sees. A prompt is a template the user picks. Putting a capability under the
wrong controller is a design error: a "read the whole wiki" tool lets the model flood its own window, where a resource
lets the application choose what to attach.

On the client side, the current spec keeps elicitation: a server can ask the user, through the host, for more
information.

## What changed in version 2026-07-28

MCP moves fast, so always check the version. The release of 2026-07-28 changed the base protocol substantially (as of
2026-12-04):

- **Stateless requests.** The initialise handshake and session id are retired; each request carries what it needs, with capabilities negotiated per request and an optional discover call.
- **Server requests reworked.** Instead of holding a stream open to ask the client something mid-call, a server returns "input required" and the client retries with the answers.
- **Deprecations.** Sampling, roots and logging are deprecated, with at least twelve months before removal, and the old HTTP plus server-sent events transport is deprecated too.
- **Caching and extensions.** List results carry a time to live, so clients can cache tool lists. Long-running tasks, interactive apps and skills move into opt-in extensions.

Stateless requests matter for operations: a server can now sit behind an ordinary load balancer without sticky
sessions.

## Tool definitions are context

Every MCP tool a host loads is a tool definition in the model's context, on every call, as in the tool calling lesson.
Connect five servers with 30 tools each at 200 tokens per definition and every call carries 30,000 tokens of
definitions before any work. The tool design lesson's rules apply to MCP servers with extra force, because a server is
written once for many hosts: few task-shaped tools, clear names namespaced by service, concise results. Hosts in turn
should load only the servers a task needs.

## Security

The spec is direct about the risks. Tools are arbitrary code execution and must be treated with caution. Descriptions
of tool behaviour, such as annotations saying a tool is read-only, should be considered untrusted unless they come from
a trusted server. Hosts must obtain explicit user consent before invoking any tool and before exposing user data to a
server. The protocol cannot enforce any of this itself; the host has to.

In practice that means: install servers from sources you trust, pin their versions, review what tools a server exposes
before enabling it, and remember that a server's tool results are untrusted input to the model, like any other tool
result.

## Summary

- MCP turns N × M integrations into N + M with JSON-RPC between hosts, clients and servers.
- Prompts are user-controlled, resources application-controlled, tools model-controlled.
- Version 2026-07-28 made requests stateless and deprecated sampling, roots and the old SSE transport.
- MCP tools cost context like any tools; load only the servers a task needs.
- Tools are code execution, annotations are untrusted, and the host must get the user's consent.
