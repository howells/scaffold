import next from "@howells/lint/oxlint/next";
import owners from "@howells/lint/oxlint/owners";

export default {
  env: next.env,
  extends: [next, owners],
};
