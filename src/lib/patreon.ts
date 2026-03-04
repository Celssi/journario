const PATREON_API_BASE = "https://www.patreon.com/api/oauth2/v2";
const PATREON_TOKEN_URL = "https://www.patreon.com/api/oauth2/token";
const PATREON_AUTH_URL = "https://www.patreon.com/oauth2/authorize";

export interface PatreonTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface PatreonUser {
  id: string;
  name: string;
  isPatron: boolean;
}

export function getPatreonAuthUrl(): string {
  const siteUrl =
    process.env.NEXT_PUBLIC_BASE_URL ?? process.env.NEXT_PUBLIC_SITE_URL!;

  const params = new URLSearchParams({
    response_type: "code",
    client_id: process.env.PATREON_CLIENT_ID!,
    redirect_uri: `${siteUrl}/api/auth/patreon/callback`,
    scope: "identity identity.memberships",
    state: crypto.randomUUID(),
  });

  return `${PATREON_AUTH_URL}?${params.toString()}`;
}

export async function exchangeCodeForTokens(
  code: string
): Promise<PatreonTokens> {
  const siteUrl =
    process.env.NEXT_PUBLIC_BASE_URL ?? process.env.NEXT_PUBLIC_SITE_URL!;

  const response = await fetch(PATREON_TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      code,
      grant_type: "authorization_code",
      client_id: process.env.PATREON_CLIENT_ID!,
      client_secret: process.env.PATREON_CLIENT_SECRET!,
      redirect_uri: `${siteUrl}/api/auth/patreon/callback`,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    console.error("Patreon token exchange failed:", response.status, error);
    throw new Error(`Failed to exchange code: ${error}`);
  }

  const data = await response.json();

  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresIn: data.expires_in,
  };
}

export async function refreshAccessToken(
  refreshToken: string
): Promise<PatreonTokens> {
  const response = await fetch(PATREON_TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
      client_id: process.env.PATREON_CLIENT_ID!,
      client_secret: process.env.PATREON_CLIENT_SECRET!,
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to refresh token");
  }

  const data = await response.json();

  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresIn: data.expires_in,
  };
}

export async function getPatreonUser(
  accessToken: string
): Promise<PatreonUser> {
  const campaignId = process.env.PATREON_CAMPAIGN_ID!;

  const params = new URLSearchParams({
    include: "memberships,memberships.campaign,campaign",
    "fields[user]": "full_name",
    "fields[member]": "patron_status,currently_entitled_amount_cents",
    "fields[campaign]": "creation_name",
  });

  const response = await fetch(`${PATREON_API_BASE}/identity?${params}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch Patreon user");
  }

  const data = await response.json();

  const userId = data.data.id;
  const userName = data.data.attributes.full_name || "Patron";

  // Check if user is the creator of the campaign
  let isCreator = false;
  if (data.included) {
    for (const item of data.included) {
      if (item.type === "campaign" && item.id === campaignId) {
        isCreator = true;
        break;
      }
    }
  }

  // Check if user is a patron of our campaign
  let isPatron = isCreator; // Creator always has access

  if (!isPatron && data.included) {
    for (const item of data.included) {
      if (item.type === "member") {
        // Check if this membership is for our campaign
        const campaignRelation = item.relationships?.campaign?.data;
        if (campaignRelation?.id === campaignId) {
          // Check if they're an active patron
          const patronStatus = item.attributes?.patron_status;
          if (patronStatus === "active_patron") {
            isPatron = true;
            break;
          }
        }
      }
    }
  }

  return {
    id: userId,
    name: userName,
    isPatron,
  };
}

