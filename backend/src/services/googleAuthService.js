import { OAuth2Client } from "google-auth-library";

const client = new OAuth2Client();

async function fromAccessToken(token, audience) {
  if (typeof token !== "string" || !token || token.length > 4096 || /\s/.test(token))
    throw new Error("Invalid Google token.");
  const info = await client.getTokenInfo(token);
  if (info.aud !== audience || (info.azp && info.azp !== audience) ||
      !(info.expiry_date > Date.now()) || !info.sub) {
    throw new Error("Invalid Google token audience or expiry.");
  }
  const userClient = new OAuth2Client();
  userClient.setCredentials({access_token: token});
  const { data } = await userClient.request({
    url: "https://openidconnect.googleapis.com/v1/userinfo",
    headers: { Authorization: "Bearer " + token },
    timeout: 8000,
    retry: false,
    redirect: "error",
  });
  if (data?.sub !== info.sub || (info.email && info.email !== data.email))
    throw new Error("Google identity mismatch.");
  return data;
}

export async function verifyGoogleCredential(credential, accessToken) {
  const audience = process.env.GOOGLE_CLIENT_ID;
  if (!audience) throw new Error("Google authentication is not configured.");
  let payload;
  if (accessToken !== undefined) {
    payload = await fromAccessToken(accessToken, audience);
  } else {
    if (!credential || typeof credential !== "string") throw new Error("Missing Google credential.");
    const ticket = await client.verifyIdToken({ idToken: credential, audience });
    payload = ticket.getPayload();
  }
  if (!payload?.sub || !payload.email || payload.email_verified !== true) {
    throw new Error("Google account email could not be verified.");
  }

  return {
    googleId: payload.sub,
    authoritative: payload.email.toLowerCase().endsWith("@gmail.com") || !!payload.hd,
    email: payload.email.toLowerCase(),
    name: payload.name || payload.email.split("@")[0],
    picture: payload.picture || "",
  };
}

