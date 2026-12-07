| Option | What it does | Fits |
|---|---|---|
| Long context | Put all documents in the prompt | Small, stable knowledge, under about 200,000 tokens |
| RAG | Retrieve relevant passages per question | Large or changing document sets, per-user access |
| Tools and queries | The model calls a system or writes a query | Structured, live data: balances, transactions, positions |
| Fine-tuning | Further train on examples | Style, format and narrow task behaviour, not changing facts |

## Notes

- Long context with prompt caching needs no index or chunking. Check current model context limits.
- Fine-tuned facts cannot be cited or filtered by user, and go stale until retrained.
- Real assistants combine channels: prompt for short terms, RAG for procedures, tools for account data.
