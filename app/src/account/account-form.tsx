import { useState } from "react";
import { Pressable, Text, TextInput, type TextInputProps, View } from "react-native";
import { Button } from "@/components/button";
import type { AuthActions, AuthOutcome } from "@/data";
import { useColor } from "@/theme/theme";
import { ACCOUNT, CODE_LENGTH, MIN_PASSWORD_LENGTH } from "./copy";

/** Where the form starts: logging in to an account or creating one. */
export type AccountMode = "logIn" | "create";

/** The form's steps. A code step follows sign-up (confirm the email) and a reset request (prove the email). */
type Step =
  | { readonly kind: "form"; readonly mode: AccountMode }
  | { readonly kind: "forgot" }
  | { readonly kind: "code"; readonly purpose: "signUp" | "reset" }
  | { readonly kind: "newPassword" };

const TITLES = {
  logIn: ACCOUNT.logInTitle,
  create: ACCOUNT.createTitle,
  forgot: ACCOUNT.forgotTitle,
  code: ACCOUNT.codeTitle,
  newPassword: ACCOUNT.newPasswordTitle,
} as const;

function Field(props: TextInputProps & { label: string }) {
  const muted = useColor("muted");
  return (
    <View className="gap-1">
      <Text className="text-sm font-semibold text-ink">{props.label}</Text>
      <TextInput
        accessibilityLabel={props.label}
        placeholderTextColor={muted}
        autoCapitalize="none"
        autoCorrect={false}
        importantForAutofill="yes"
        className="min-h-12 rounded-lg border border-line bg-surface px-4 text-base text-ink"
        {...props}
      />
    </View>
  );
}

function LinkButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="min-h-12 items-center justify-center">
      <Text className="text-base font-semibold text-accent">{label}</Text>
    </Pressable>
  );
}

function stepTitle(step: Step): string {
  return step.kind === "form" ? TITLES[step.mode] : TITLES[step.kind];
}

/**
 * Email and password sign-in and sign-up, the emailed confirmation code, and the password reset, as one small state
 * machine. Calls `onSignedIn` once a step ends signed in; Supabase errors show under the form as Supabase words them.
 */
export function AccountForm({
  auth,
  initialMode,
  onSignedIn,
}: {
  auth: AuthActions;
  initialMode: AccountMode;
  onSignedIn: () => void;
}) {
  const [step, setStep] = useState<Step>({ kind: "form", mode: initialMode });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const run = async (action: () => Promise<AuthOutcome | undefined>, onCodeSent?: () => void) => {
    setBusy(true);
    setError(undefined);
    const outcome = await action().catch((e: unknown) => ({ kind: "error" as const, message: String(e) }));
    setBusy(false);
    if (outcome?.kind === "error") setError(outcome.message);
    else if (outcome?.kind === "codeSent") onCodeSent?.();
    else if (outcome?.kind === "signedIn") {
      if (step.kind === "code" && step.purpose === "reset") {
        setPassword("");
        setStep({ kind: "newPassword" });
      } else onSignedIn();
    }
  };

  const go = (next: Step) => {
    setError(undefined);
    setCode("");
    setStep(next);
  };
  const shortPassword = password.length < MIN_PASSWORD_LENGTH;
  // On the log-in and sign-up forms the email is the username, so password managers fill and save it with the
  // password as one login; the reset form is a plain email field.
  const emailField = (isLogin: boolean) => (
    <Field
      label={ACCOUNT.email}
      value={email}
      onChangeText={setEmail}
      keyboardType="email-address"
      autoComplete={isLogin ? "username" : "email"}
      textContentType={isLogin ? "username" : "emailAddress"}
    />
  );
  const passwordField = (isNew: boolean) => (
    <Field
      label={ACCOUNT.password}
      value={password}
      onChangeText={setPassword}
      secureTextEntry
      autoComplete={isNew ? "new-password" : "current-password"}
      textContentType={isNew ? "newPassword" : "password"}
      placeholder={isNew ? ACCOUNT.passwordHint : undefined}
    />
  );

  return (
    <View className="gap-4">
      <Text accessibilityRole="header" className="text-xl font-bold text-ink">
        {stepTitle(step)}
      </Text>
      {step.kind === "form" ? (
        <>
          {emailField(true)}
          {passwordField(step.mode === "create")}
          <Button
            label={busy ? ACCOUNT.working : step.mode === "create" ? ACCOUNT.create : ACCOUNT.logIn}
            variant="accent"
            disabled={busy || email.trim() === "" || (step.mode === "create" ? shortPassword : password === "")}
            onPress={() =>
              void run(
                () =>
                  step.mode === "create" ? auth.signUp(email.trim(), password) : auth.signIn(email.trim(), password),
                () => go({ kind: "code", purpose: "signUp" }),
              )
            }
          />
          <Button
            label={ACCOUNT.google}
            variant="quiet"
            disabled={busy}
            onPress={() => void run(() => auth.signInWithGoogle())}
          />
          {step.mode === "logIn" ? <LinkButton label={ACCOUNT.forgot} onPress={() => go({ kind: "forgot" })} /> : null}
          <LinkButton
            label={step.mode === "logIn" ? ACCOUNT.toCreate : ACCOUNT.toLogIn}
            onPress={() => go({ kind: "form", mode: step.mode === "logIn" ? "create" : "logIn" })}
          />
        </>
      ) : null}
      {step.kind === "forgot" ? (
        <>
          {emailField(false)}
          <Button
            label={busy ? ACCOUNT.working : ACCOUNT.sendCode}
            variant="accent"
            disabled={busy || email.trim() === ""}
            onPress={() =>
              void run(
                () => auth.sendPasswordReset(email.trim()),
                () => go({ kind: "code", purpose: "reset" }),
              )
            }
          />
          <LinkButton label={ACCOUNT.toLogIn} onPress={() => go({ kind: "form", mode: "logIn" })} />
        </>
      ) : null}
      {step.kind === "code" ? (
        <>
          <Text className="text-base text-ink">{ACCOUNT.codeIntro(email.trim())}</Text>
          <Field
            label={ACCOUNT.code}
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            maxLength={CODE_LENGTH.max}
          />
          <Button
            label={busy ? ACCOUNT.working : ACCOUNT.confirm}
            variant="accent"
            disabled={busy || code.trim().length < CODE_LENGTH.min}
            onPress={() => void run(() => auth.verifyCode(email.trim(), code, step.purpose))}
          />
        </>
      ) : null}
      {step.kind === "newPassword" ? (
        <>
          {passwordField(true)}
          <Button
            label={busy ? ACCOUNT.working : ACCOUNT.savePassword}
            variant="accent"
            disabled={busy || shortPassword}
            onPress={() => void run(() => auth.setPassword(password))}
          />
        </>
      ) : null}
      {error ? (
        <Text accessibilityRole="alert" className="text-sm text-ink">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
