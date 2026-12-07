## Starting points

| Setting | Choice | Suits |
|---|---|---|
| Size | 200 to 400 tokens | Short factual questions, such as a fee or limit |
| Size | 500 to 1,000 tokens | Questions needing a paragraph of reasoning |
| Overlap | 10% to 20% of chunk length | Answers on a boundary |

Test two or three sizes on your own eval set.

## Cut along structure

- Headings and sections: never mix section 4.2 with 4.3.
- Paragraphs and list items: keep whole.
- Tables: keep the header row with each table, or write each row as a sentence that repeats the column names.
- Contracts: keep a clause with its sub-clauses and exceptions.
- Add the document title and section heading to every chunk.

## Chunk count

$$\text{chunks} \approx \frac{\text{document tokens}}{\text{chunk size} - \text{overlap}}$$
