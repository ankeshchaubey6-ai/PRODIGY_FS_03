import { headers } from "next/headers";
import { Webhook } from "svix";
import { type WebhookEvent } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { USER_ROLES } from "@/lib/constants";

/**
 * Verifies and parses an incoming Clerk webhook request using svix.
 * Throws if the signature is invalid or the secret is missing.
 */
async function verifyWebhook(req: Request): Promise<WebhookEvent> {
  const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;
  if (!webhookSecret) {
    throw new Error("CLERK_WEBHOOK_SECRET is not set");
  }

  const headerPayload = await headers();
  const svixId = headerPayload.get("svix-id");
  const svixTimestamp = headerPayload.get("svix-timestamp");
  const svixSignature = headerPayload.get("svix-signature");

  if (!svixId || !svixTimestamp || !svixSignature) {
    throw new Error("Missing svix headers");
  }

  const payload = await req.text();
  const wh = new Webhook(webhookSecret);

  return wh.verify(payload, {
    "svix-id": svixId,
    "svix-timestamp": svixTimestamp,
    "svix-signature": svixSignature,
  }) as WebhookEvent;
}

export async function POST(req: Request) {
  let event: WebhookEvent;

  try {
    event = await verifyWebhook(req);
  } catch (error) {
    console.error("Clerk webhook verification failed:", error);
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "user.created": {
        const { id, email_addresses, first_name, last_name, image_url } = event.data;
        const primaryEmail = email_addresses[0]?.email_address;

        if (!primaryEmail) {
          return NextResponse.json({ error: "User has no email" }, { status: 400 });
        }

        await prisma.user.upsert({
          where: { clerkId: id },
          update: {
            email: primaryEmail,
            name: [first_name, last_name].filter(Boolean).join(" ") || null,
            imageUrl: image_url ?? null,
          },
          create: {
            clerkId: id,
            email: primaryEmail,
            name: [first_name, last_name].filter(Boolean).join(" ") || null,
            imageUrl: image_url ?? null,
            role: USER_ROLES.CUSTOMER,
          },
        });
        break;
      }

      case "user.updated": {
        const { id, email_addresses, first_name, last_name, image_url } = event.data;
        const primaryEmail = email_addresses[0]?.email_address;

        await prisma.user.updateMany({
          where: { clerkId: id },
          data: {
            ...(primaryEmail ? { email: primaryEmail } : {}),
            name: [first_name, last_name].filter(Boolean).join(" ") || null,
            imageUrl: image_url ?? null,
          },
        });
        break;
      }

      case "user.deleted": {
        const { id } = event.data;
        if (id) {
          await prisma.user.deleteMany({ where: { clerkId: id } });
        }
        break;
      }

      default:
        break;
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Clerk webhook handler error:", error);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }
}
