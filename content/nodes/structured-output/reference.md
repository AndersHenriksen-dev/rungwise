| Supported | Not supported |
|---|---|
| object, array, string, number, integer, boolean, null | recursive schemas |
| enum, const, anyOf, allOf, local references | oneOf (use anyOf), not |
| required; additionalProperties false | minimum, maximum, multipleOf |
| formats such as date, email, uuid | minLength, maxLength |
| minItems of 0 or 1 | other array length limits |

## Still your job

- Refusal: stop reason is refusal, status 200, tokens billed, schema may not match.
- Truncation at max_tokens: retry with a higher limit.
- Enum casing is not guaranteed: compare case-insensitively.
- Validate values in code: totals, ids, ranges.

## Limits per request

- At most 20 strict tools, 24 optional parameters, 16 union-type parameters.
- Prefer required fields with null over optional ones.
- Keep one schema per conversation; the grammar is cached for 24 hours.
