
import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../src/config/prisma.js";

const DEMO_EMAIL = "demo@adspulse.local";
const DEMO_ACCOUNT_ID = "DEMO-ADSPULSE-001";

async function main() {
  const password = process.env.DEMO_USER_PASSWORD;

  if (!password || Buffer.byteLength(password, "utf8") < 8) {
    throw new Error(
      "DEMO_USER_PASSWORD must be configured and contain at least 8 bytes."
    );
  }

  // 1. Create or update the dedicated demo user
  const passwordHash = await bcrypt.hash(password, 12);

  const demoUser = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: {
      displayName: "AdsPulse Demo User",
      passwordHash,
      authProvider: "LOCAL",
    },
    create: {
      email: DEMO_EMAIL,
      displayName: "AdsPulse Demo User",
      passwordHash,
      authProvider: "LOCAL",
    },
  });

  // 2. Create or update the demo account
  const demoAccount = await prisma.adAccount.upsert({
    where: {
      userId_provider_customerId: {
        userId: demoUser.id,
        provider: "demo",
        customerId: DEMO_ACCOUNT_ID,
      },
    },
    update: {
      descriptiveName: "AdsPulse Demo Account",
      currencyCode: "INR",
      timeZone: "Asia/Kolkata",
      googleAdsStatus: "DEMO",
    },
    create: {
      userId: demoUser.id,
      provider: "demo",
      customerId: DEMO_ACCOUNT_ID,
      descriptiveName: "AdsPulse Demo Account",
      currencyCode: "INR",
      timeZone: "Asia/Kolkata",
      isManager: false,
      isTestAccount: false,
      connectionStatus: "DISCONNECTED",
      googleAdsStatus: "DEMO",
    },
  });

  // 3. Define exactly two demo campaigns
  const campaignDefinitions = [
    {
      providerCampaignId: "900000001",
      name: "Exam Preparation",
      advertisingChannelType: "SEARCH",
      performance: "GOOD",
    },
    {
      providerCampaignId: "900000002",
      name: "Online Test Series",
      advertisingChannelType: "SEARCH",
      performance: "LOW",
    },
  ] as const;

  // 4. Prepare the last 30 complete calendar days
  const endDate = new Date();
  endDate.setUTCHours(0, 0, 0, 0);
  endDate.setUTCDate(endDate.getUTCDate() - 1);

  const startDate = new Date(endDate);
  startDate.setUTCDate(startDate.getUTCDate() - 29);

  // 5. Create campaigns and their daily metrics
  for (const definition of campaignDefinitions) {
    const campaign = await prisma.campaign.upsert({
      where: {
        adAccountId_providerCampaignId_source: {
          adAccountId: demoAccount.id,
          providerCampaignId: definition.providerCampaignId,
          source: "DEMO",
        },
      },
      update: {
        name: definition.name,
        status: "ENABLED",
        advertisingChannelType: definition.advertisingChannelType,
        startDate,
        endDate: null,
      },
      create: {
        adAccountId: demoAccount.id,
        providerCampaignId: definition.providerCampaignId,
        name: definition.name,
        status: "ENABLED",
        advertisingChannelType: definition.advertisingChannelType,
        startDate,
        source: "DEMO",
      },
    });

    for (let i = 0; i < 30; i++) {
      const reportDate = new Date(startDate);
      reportDate.setUTCDate(reportDate.getUTCDate() + i);

      const impressions =
        definition.performance === "GOOD"
          ? 800 + ((i * 37) % 300)
          : 1000 + ((i * 53) % 500);

      const clicks =
        definition.performance === "GOOD"
          ? Math.round(impressions * (0.045 + (i % 5) * 0.002))
          : Math.max(
              1,
              Math.round(impressions * (0.006 + (i % 4) * 0.002))
            );

      const conversions =
        definition.performance === "GOOD"
          ? 2 + (i % 5)
          : 0;

      const costPerClickMicros =
        definition.performance === "GOOD"
          ? 8_500_000 + (i % 3) * 1_000_000
          : 12_000_000 + (i % 4) * 2_000_000;

      const costMicros =
        BigInt(clicks) * BigInt(costPerClickMicros);

      const conversionValue =
        conversions * 499;

      await prisma.campaignMetric.upsert({
        where: {
          campaignId_reportDate_source: {
            campaignId: campaign.id,
            reportDate,
            source: "DEMO",
          },
        },
        update: {
          impressions: BigInt(impressions),
          clicks: BigInt(clicks),
          costMicros,
          conversions: String(conversions),
          conversionValue: String(conversionValue),
          currencyCode: "INR",
          fetchedAt: new Date(),
        },
        create: {
          campaignId: campaign.id,
          reportDate,
          impressions: BigInt(impressions),
          clicks: BigInt(clicks),
          costMicros,
          conversions: String(conversions),
          conversionValue: String(conversionValue),
          currencyCode: "INR",
          source: "DEMO",
        },
      });
    }
  }

  console.log("Demo dataset seeded successfully.");
  console.log("Demo user:", DEMO_EMAIL);
  console.log("Campaigns created: 2");
  console.log("Daily metric records: 60");
}

main()
  .catch((error) => {
    console.error("Demo seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
