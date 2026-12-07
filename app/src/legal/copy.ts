/**
 * The privacy policy and the account deletion page, word for word. Both are served by the web build at
 * rungwise.expo.app/privacy and /delete-account, which are the URLs the Play Console asks for, and shown in the app.
 */

export const CONTACT_EMAIL = "anhenr.dev@gmail.com";

/** The date the policy last changed. Change it with any change to the sections below. */
export const POLICY_UPDATED = "7 December 2026";

export type LegalSection = { readonly heading: string; readonly paragraphs: readonly string[] };

export const PRIVACY_POLICY: readonly LegalSection[] = [
  {
    heading: "Who runs Rungwise",
    paragraphs: [
      `Rungwise is a learning app made by Anders Henriksen, a private person in Denmark. Anders is the data controller. Write to ${CONTACT_EMAIL} with any question about your data.`,
    ],
  },
  {
    heading: "What the app stores about you",
    paragraphs: [
      "Your account: your email address, and your name and the link to your profile picture if you sign in with Google. Supabase Auth keeps these so you can sign in.",
      "Your answers: for each question you answer, the question, whether you got it right, your answer, when you answered, and a random ID for the phone you used. The app needs these to schedule reviews and to show your progress on every phone you sign in on.",
      "Your settings, such as theme and sound, stay on your phone and are never sent anywhere.",
    ],
  },
  {
    heading: "What the app does not do",
    paragraphs: [
      "No ads, no analytics, no tracking across apps or websites, and no selling or sharing of your data with anyone. The app does not ask for your location, contacts, camera, microphone or files.",
    ],
  },
  {
    heading: "Where the data goes",
    paragraphs: [
      "Your account and answers are stored with Supabase, the hosted database the app syncs with. Data is encrypted in transit (HTTPS) and at rest. Row-level security means each account can read and write only its own answers.",
      "Lesson content is downloaded from the same service and is the same for everyone.",
    ],
  },
  {
    heading: "How long it is kept, and deleting it",
    paragraphs: [
      "Your data is kept while your account exists. Delete your account in Settings, or ask for it at rungwise.expo.app/delete-account, and your account and every answer are deleted from the server within 30 days, normally at once. Signing out removes your progress from that phone.",
    ],
  },
  {
    heading: "Your rights",
    paragraphs: [
      `Under the GDPR you can ask for a copy of your data, have it corrected or deleted, and object to its use. Write to ${CONTACT_EMAIL}. You can also complain to Datatilsynet, the Danish Data Protection Agency.`,
    ],
  },
  {
    heading: "Children",
    paragraphs: ["Rungwise is made for adults aged 18 and over and is not aimed at children."],
  },
  {
    heading: "Not financial advice",
    paragraphs: [
      "Rungwise teaches concepts. Nothing in it is financial, investment, legal or tax advice for your situation.",
    ],
  },
];

export const DELETE_ACCOUNT: readonly LegalSection[] = [
  {
    heading: "Delete in the app",
    paragraphs: [
      "Open Settings, tap Delete account and confirm. Your account and every answer you have given are deleted from the server at once, and the app signs out.",
    ],
  },
  {
    heading: "Ask by email",
    paragraphs: [
      `If you no longer have the app, write to ${CONTACT_EMAIL} from the email address of your account with the subject "Delete my Rungwise account". It is done within 30 days and you get a reply when it is.`,
    ],
  },
  {
    heading: "What is deleted and what is kept",
    paragraphs: [
      "Deleted: your email address, name, profile picture and every answer. Nothing is kept afterwards, and no backup keeps it for more than 30 days.",
    ],
  },
];
