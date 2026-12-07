## Danger check

Serious harm needs all three in one system. Remove one.

- Access to private data
- Exposure to untrusted content
- A way to send data out

## Layers

| Layer | Example |
|---|---|
| Least privilege | Summariser gets read access, no send tool |
| Separate trusted from untrusted | Tag documents as data; not a boundary |
| Human approval | Payments, customer emails, deletions |
| Input screening | Classifiers on untrusted content |
| Output checks | Amount must match the invoice; links on an allow list |
| Monitoring | Alert on spikes in emails sent |

Split roles: the reader of untrusted text returns schema-checked fields to an actor that never sees the raw text.
