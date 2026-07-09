import { clerkClient } from "@clerk/nextjs/server";

export async function isSubscribed(userId: string): Promise<boolean> {
  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  return user.publicMetadata?.subscribed === true;
}

export async function setSubscribed(userId: string, subscribed: boolean) {
  const client = await clerkClient();
  await client.users.updateUserMetadata(userId, {
    publicMetadata: { subscribed },
  });
}
