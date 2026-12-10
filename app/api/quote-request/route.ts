export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { QuoteRequest } from "@/app/models/QuoteRequest";
import { syncCustomerToMailchimp } from "@/lib/mailchimp";
import { logger } from "@/lib/logger";
import { sendCompanyQuoteRequestNotificationEmail } from "@/lib/mailer";

type EmailSendResult =
  | { ok: true; skipped: false; provider: "resend" | "nodemailer" }
  | { ok: false; skipped: true; reason: string };

function getMailchimpEnabled(): boolean {
  return Boolean(
    process.env.MAILCHIMP_API_KEY &&
      process.env.MAILCHIMP_SERVER_PREFIX &&
      process.env.MAILCHIMP_AUDIENCE_ID
  );
}

function generateReferenceNumber() {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let body = "";
  for (let i = 0; i < 8; i++) body += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `QR-${body}`;
}

function cleanString(value: unknown) {
  const s = typeof value === "string" ? value.trim() : "";
  return s.length ? s : undefined;
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
}

function isDuplicateKeyError(error: unknown): boolean {
  const e = typeof error === "object" && error !== null ? (error as { code?: unknown }) : undefined;
  return e?.code === 11000;
}

type CreatedQuoteRequest = {
  _id?: unknown;
};

export async function POST(req: NextRequest) {
  try {
    const data = asRecord(await req.json());
    const service = asRecord(data.service);
    const contact = asRecord(data.contact);
    const location = asRecord(data.location);
    const details = asRecord(data.details);

    await connectDB();

    const doc = {
      service: Object.keys(service).length
        ? {
            category: cleanString(service.category),
            group: cleanString(service.group),
            service: cleanString(service.service),
          }
        : undefined,
      urgency: cleanString(data.urgency),
      other: cleanString(data.other),
      contact: {
        firstName: cleanString(contact.firstName),
        lastName: cleanString(contact.lastName),
        email: cleanString(contact.email),
        phone: cleanString(contact.phone),
      },
      location: {
        streetAddress: cleanString(location.streetAddress),
        city: cleanString(location.city),
        zipCode: cleanString(location.zipCode),
      },
      details: {
        projectDetails: cleanString(details.projectDetails),
        wantsTechnicianVisitFirst: Boolean(details.wantsTechnicianVisitFirst),
        preferredDate: cleanString(details.preferredDate),
        preferredTime: cleanString(details.preferredTime),
        heardAbout: cleanString(details.heardAbout),
      },
    };

    // Spam guard (10 Dec 2026): a fake "family office" (Ormsby Capital)
    // keeps submitting this form under rotating names from the same
    // phone numbers. Silently accept-and-drop matches: return a normal
    // success response with a reference number, but save nothing, sync
    // nothing and send no notification email, so they cannot tell they
    // were filtered.
    const phoneDigits = (doc.contact.phone || "")
      .replace(/\D/g, "")
      .replace(/^1(?=\d{10}$)/, "");
    const haystack = [
      doc.contact.firstName,
      doc.contact.lastName,
      doc.contact.email,
      doc.details.projectDetails,
      doc.other,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    const BLOCKED_PHONES = ["5189090749", "7163855541"];
    if (BLOCKED_PHONES.includes(phoneDigits) || haystack.includes("ormsby")) {
      logger.info("Dropped spam quote request", { source: "quote-request" });
      return NextResponse.json(
        { success: true, referenceNumber: generateReferenceNumber() },
        { status: 201 }
      );
    }

    // Retry a few times in the extremely unlikely event of a reference collision.
    let created: CreatedQuoteRequest | null = null;
    let referenceNumber = "";
    for (let attempt = 0; attempt < 5; attempt++) {
      referenceNumber = generateReferenceNumber();
      try {
        created = (await QuoteRequest.create({ referenceNumber, ...doc })) as CreatedQuoteRequest;
        break;
      } catch (e: unknown) {
        // Duplicate key on referenceNumber
        if (isDuplicateKeyError(e)) continue;
        throw e;
      }
    }

    if (!created) {
      return NextResponse.json(
        { success: false, error: "Could not generate reference number" },
        { status: 500 }
      );
    }

    // Best-effort Mailchimp sync (lead capture)
    try {
      const email = doc.contact.email;
      if (getMailchimpEnabled() && email) {
        const serviceType =
          doc.service?.service ||
          doc.service?.group ||
          doc.service?.category ||
          doc.other ||
          undefined;

        const address = doc.location
          ? {
              addr1: doc.location.streetAddress,
              city: doc.location.city,
              zip: doc.location.zipCode,
              country: 'US',
            }
          : undefined;

        await syncCustomerToMailchimp({
          email,
          firstName: doc.contact.firstName,
          lastName: doc.contact.lastName,
          phone: doc.contact.phone,
          serviceType,
          address,
        });
      }
    } catch (err) {
      logger.error("Mailchimp sync failed during quote request", err, {
        email: doc.contact.email,
        referenceNumber,
        source: "quote-request",
      });
    }

    logger.info("Received quote request", { referenceNumber, id: created?._id });

    // Best-effort email notification to business (do not block quote request)
    let businessEmailSent = false;
    let businessEmailProvider: "resend" | "nodemailer" | null = null;
    let businessEmailSkippedReason: string | null = null;

    const businessEmailTo = String(process.env.ORDER_NOTIFICATION_EMAIL || "").trim() || null;
    try {
      const result = (await sendCompanyQuoteRequestNotificationEmail({
        referenceNumber,
        quoteRequest: doc,
        source: "api.quote-request",
      })) as EmailSendResult;

      businessEmailSent = Boolean(result.ok);
      if (result.ok) {
        businessEmailProvider = result.provider;
      } else {
        businessEmailSkippedReason = result.reason;
      }
    } catch (err) {
      logger.error("Company quote request notification failed", err, {
        referenceNumber,
        source: "quote-request",
      });
    }

    const debug = process.env.NODE_ENV !== "production";

    return NextResponse.json(
      {
        success: true,
        referenceNumber,
        id: created?._id,
        businessEmailSent,
        ...(debug
          ? {
              businessEmailProvider,
              businessEmailSkippedReason,
              businessEmailTo,
            }
          : {}),
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    logger.error("quote-request API error", err);
    const isSyntax = err instanceof SyntaxError;
    return NextResponse.json(
      { success: false, error: isSyntax ? "Invalid JSON" : "Server error" },
      { status: isSyntax ? 400 : 500 }
    );
  }
}
