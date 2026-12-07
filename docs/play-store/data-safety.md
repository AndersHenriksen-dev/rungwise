# Data safety and other App content answers

For **Policy and programs > App content**. Matches the privacy policy in
[app/src/legal/copy.ts](../../app/src/legal/copy.ts); change both together.

## Privacy policy

`https://rungwise.expo.app/privacy`

## Data safety

**Data collection and security**

| Question | Answer |
|---|---|
| Does your app collect or share any of the required user data types? | Yes |
| Is all of the user data collected by your app encrypted in transit? | Yes |
| Which ways do you provide for users to request that their data is deleted? | In the app, and by URL: `https://rungwise.expo.app/delete-account` |

**Data types.** For every type: collected yes, shared no, processed ephemerally no.

| Category > type | Required or optional | Purpose |
|---|---|---|
| Personal info > Email address | Required | Account management |
| Personal info > Name | Optional (only with Google sign-in) | Account management |
| Personal info > Other info | Optional (the Google profile picture link, only with Google sign-in) | Account management |
| Personal info > User IDs | Required | Account management, App functionality |
| App activity > App interactions | Required | App functionality |
| App activity > Other user-generated content | Required (written answers to free-text questions) | App functionality |
| Device or other IDs > Device or other IDs | Required (a random ID the app makes per install) | App functionality |

Not collected: location, financial info, health, messages, photos (the Google picture is a link Google provides, not a
photo from the phone), audio, files, calendar, contacts, web history, app
info and performance (no crash or analytics SDK), and the advertising ID.

"Shared" means given to a third party. Supabase stores the data on my behalf as a service provider, which Play's
definitions do not count as sharing.

## Other App content sections

| Section | Answer |
|---|---|
| App access | All or some functionality is restricted: give the reviewer account from [setup.md](setup.md#5-the-reviewer-account) |
| Ads | No, my app does not contain ads |
| Content rating | See [content-rating.md](content-rating.md) |
| Target audience | 18 and over only. Not designed for children, so the Families policy does not apply |
| News app | No |
| Government app | No |
| Financial features | My app does not provide any financial features (it teaches, it holds or moves no money) |
| Health | No health features |
| Data deletion | URL above |
| Advertising ID | No, the app does not use it |
| EU Digital Services Act: trader status | Not a trader: a free app with no revenue, made by a private person |
