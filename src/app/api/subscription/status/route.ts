import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const subscription = await prisma.subscription.findUnique({
      where: { userId: session.user.id },
    });

    if (!subscription) {
      return NextResponse.json({
        subscription: null,
        isPremium: false,
        features: getFreeFeatures(),
      });
    }

    // Check if subscription is still valid
    const isActive =
      subscription.status === "ACTIVE" &&
      (!subscription.endDate || new Date() < subscription.endDate);

    return NextResponse.json({
      subscription: {
        id: subscription.id,
        planType: subscription.planType,
        status: subscription.status,
        startDate: subscription.startDate,
        endDate: subscription.endDate,
      },
      isPremium: isActive && subscription.planType !== "FREE",
      features:
        subscription.planType === "PRO"
          ? getProFeatures()
          : subscription.planType === "PREMIUM"
          ? getPremiumFeatures()
          : getFreeFeatures(),
    });
  } catch (error) {
    console.error("Subscription status error:", error);
    return NextResponse.json(
      { error: "Failed to get subscription status" },
      { status: 500 }
    );
  }
}

function getFreeFeatures() {
  return {
    dailyStories: 1,
    maxDuration: 10,
    voices: ["default"],
    backgroundMusic: false,
    offlineMode: false,
    customMoods: false,
  };
}

function getPremiumFeatures() {
  return {
    dailyStories: 5,
    maxDuration: 20,
    voices: ["rachel", "adam", "bella", "charlie"],
    backgroundMusic: true,
    offlineMode: false,
    customMoods: true,
  };
}

function getProFeatures() {
  return {
    dailyStories: -1, // unlimited
    maxDuration: 30,
    voices: ["all"],
    backgroundMusic: true,
    offlineMode: true,
    customMoods: true,
  };
}
