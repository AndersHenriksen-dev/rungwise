import { DELETE_ACCOUNT } from "@/legal/copy";
import { LegalPage } from "@/legal/legal-page";

export default function DeleteAccountScreen() {
  return (
    <LegalPage
      title="Delete your Rungwise account"
      intro="How to delete your Rungwise account and every answer stored with it."
      sections={DELETE_ACCOUNT}
    />
  );
}
