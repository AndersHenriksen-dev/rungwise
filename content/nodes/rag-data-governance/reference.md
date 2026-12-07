## Governance checklist

- Which sources are indexed, and who approved each?
- How are permissions copied and kept in sync?
- How fast do changes, deletions and permission changes reach the index?
- What personal data is in the index and logs, under what legal basis and retention?
- Who owns the content quality of each source?

## Rules

- Filter by the user's rights at retrieval, on every search path. Never rely on the model to withhold text.
- Drop or mark superseded versions. Remove deleted documents promptly.

## GDPR articles

| Article | Duty | In RAG |
|---|---|---|
| 5(1)(c) | Data minimisation | Index only what the use case needs |
| 5(1)(e) | Storage limitation | Chunks and logs follow the source's retention |
| 17 | Erasure | Remove from index, embeddings and logs |
| 32 | Security | Protect index and logs like the source |
