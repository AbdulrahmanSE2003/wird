export type QfEnv = "production" | "prelive";

export function getQfConfig() {
  const env = (process.env.QF_ENV || "production") as QfEnv;
  const clientId = process.env.QF_CLIENT_ID;
  const clientSecret = process.env.QF_CLIENT_SECRET;

  const oauthBase =
    process.env.QF_OAUTH_BASE_URL ||
    (env === "prelive"
      ? "https://prelive-oauth2.quran.foundation"
      : "https://oauth2.quran.foundation");
  const apiBase =
    process.env.QF_API_BASE_URL ||
    (env === "prelive"
      ? "https://apis-prelive.quran.foundation/content/api/v4"
      : "https://apis.quran.foundation/content/api/v4");

  return { env, clientId, clientSecret, oauthBase, apiBase };
}

export function qfCredentialsConfigured(): boolean {
  const { clientId, clientSecret } = getQfConfig();
  return Boolean(clientId && clientSecret);
}
