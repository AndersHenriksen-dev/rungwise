import { POLICY_UPDATED, PRIVACY_POLICY } from "@/legal/copy";
import { LegalPage } from "@/legal/legal-page";

export default function PrivacyScreen() {
  return <LegalPage title="Privacy policy" intro={`Last updated ${POLICY_UPDATED}.`} sections={PRIVACY_POLICY} />;
}
