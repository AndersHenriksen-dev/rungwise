An index is a copy of your documents in a new form. Every rule that applies to the documents, who may read them, how long they are kept, what personal data they hold, applies to the index too. RAG systems that ignore this become the easiest way to read documents you are not allowed to see.

## Access control at retrieval

A staff assistant over HR files, credit files and board papers must only retrieve what the person asking may read. The rule is simple: filter at retrieval, not after.

- Store each chunk's access rights as metadata, taken from the source system: the groups or roles allowed to read the document.
- At query time, pass the user's identity, and filter every search path (embeddings, keyword search, any cache) to chunks that user may read.
- Never rely on the model to withhold text it has been given. Once a passage is in the prompt, it can appear in the answer.

When access rights change in the source system, the index must follow, ideally within minutes for sensitive content. An index refreshed weekly can expose a document for a week after access was withdrawn.

```visual
type: flow
caption: "Permissions travel with every chunk, and filters run before the model sees anything."
nodes:
  - { id: src, label: Source with permissions, kind: data }
  - { id: idx, label: Chunks with access tags, kind: data }
  - { id: user, label: User question, kind: human }
  - { id: filt, label: Filter by user rights, kind: gate }
  - { id: llm, label: Model sees allowed only, kind: llm }
edges:
  - { from: src, to: idx }
  - { from: idx, to: filt }
  - { from: user, to: filt }
  - { from: filt, to: llm }
```

## Freshness and versions

- Re-index documents when they change, and remove superseded versions or mark them so filters drop them.
- Keep the version and validity date of each chunk, so answers can state which version they used.
- Remove deleted documents from the index promptly; a document deleted at the source but alive in the index is still being served.

## Personal data

Documents in a bank often contain personal data: customer letters, credit files, complaints. The GDPR applies to the index and the logs as it does to the source:

- Data minimisation (Article 5(1)(c)): index what the use case needs. A policy assistant has no reason to index customer files.
- Storage limitation (Article 5(1)(e)): chunks and logs should not outlive the retention period of the source.
- Erasure (Article 17): when personal data must be erased, it must also be removed from the index, from embeddings and from logs. This is much easier if each chunk is traceable to its source document.
- Security (Article 32): the index and logs need the same protection as the source data.

Logs of questions and answers can themselves contain personal data, because staff paste customer details into questions. Set retention and access for logs too.

## A governance checklist

- Which sources are indexed, and who approved each one?
- How are permissions copied and kept in sync?
- How fast do changes, deletions and permission changes reach the index?
- What personal data is in the index and logs, under what legal basis and retention?
- Who owns the content quality of each source?

## Summary

- An index is a copy of the documents; their access, retention and data protection rules apply to it.
- Filter by the user's rights at retrieval, on every search path; never rely on the model to withhold text.
- Keep the index in step with source changes, versions, deletions and permission changes.
- The GDPR applies to the index and logs: minimise, limit storage, support erasure, secure.
- Approve each indexed source, and name an owner for its content.
