/** Every word on the account screens, in one place so the wording can change without touching layout. */
export const ACCOUNT = {
  logInTitle: "Log in",
  createTitle: "Create account",
  email: "Email",
  password: "Password",
  passwordHint: "At least 8 characters.",
  logIn: "Log in",
  create: "Create account",
  google: "Continue with Google",
  toCreate: "New here? Create an account",
  toLogIn: "Have an account? Log in",
  forgot: "Forgot password?",
  forgotTitle: "Reset password",
  sendCode: "Email me a code",
  codeTitle: "Check your email",
  codeIntro: (email: string) => `Enter the code sent to ${email}. It can take a minute, and may land in spam.`,
  code: "Code",
  confirm: "Confirm",
  newPasswordTitle: "New password",
  savePassword: "Save password",
  working: "One moment...",
} as const;

/** The shortest password the form accepts. Matches `minimum_password_length` in supabase/config.toml. */
export const MIN_PASSWORD_LENGTH = 8;

/**
 * How many digits an emailed code may have. Supabase sends 6 or 8 depending on how the project was set up
 * (Authentication > Providers > Email > Email OTP Length), so the form takes either rather than cutting a code short.
 */
export const CODE_LENGTH = { min: 6, max: 10 } as const;
