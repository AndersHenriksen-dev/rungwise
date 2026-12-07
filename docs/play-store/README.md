# Google Play release

Everything needed to put Rungwise on Google Play, in the order it happens. The app side (accounts, deletion, privacy
pages, the production build profile) is in the code. The rest is clicks in dashboards, listed here so none is missed.

| Step | Where | File |
|---|---|---|
| 1. Turn on sign-ups, Google and email codes | Supabase, Google Cloud | [setup.md](setup.md) |
| 2. Build the store bundle (AAB) | EAS | [setup.md](setup.md#4-the-store-build) |
| 3. Pay the $25 and verify my identity | Play Console | |
| 4. Store listing text and screenshots | Play Console > Store listing | [listing.md](listing.md) |
| 5. App content: privacy, Data safety, rating, audience, ads, app access | Play Console > App content | [data-safety.md](data-safety.md), [content-rating.md](content-rating.md) |
| 6. Closed test: 12 testers for 14 days | Play Console > Testing > Closed testing | [closed-test.md](closed-test.md) |
| 7. Apply for production access, then release | Play Console > Dashboard | [closed-test.md](closed-test.md#applying-for-production) |

URLs the Play Console asks for:

- Privacy policy: `https://rungwise.expo.app/privacy`
- Account deletion: `https://rungwise.expo.app/delete-account`
- Contact email: `anhenr.dev@gmail.com`

Both pages are routes of the web build ([app/src/legal/copy.ts](../../app/src/legal/copy.ts)), so they go live with
the next web deploy from `main`.
