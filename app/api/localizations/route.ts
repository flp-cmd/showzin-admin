import { authenticate, isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  CreateLocalizationRequest,
  LocalizationRaw,
} from "@/types/localizations";
import { toSlug } from "@/utils/formats";
import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const name = searchParams.get("name");

    const localizationsRaw = await prisma.localizations.findMany({
      where: {
        isActive: true,
        ...(name && {
          name: {
            contains: name,
            mode: "insensitive",
          },
        }),
      },
      select: {
        localizationId: true,
        name: true,
        zipCode: true,
        address: true,
        localizationsCities: {
          select: { name: true },
        },
      },
    });

    const localizations = localizationsRaw.map((loc: LocalizationRaw) => ({
      ...loc,
      city: loc.localizationsCities?.name ?? null,
      localizationsCities: undefined,
    }));

    return NextResponse.json({ localizations });
  } catch (error) {
    console.error("Get localizations error:", error);
    return NextResponse.json(
      { error: "Erro ao buscar locais" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await authenticate(request);
    if (!user || !isAdmin(user)) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const body: CreateLocalizationRequest = await request.json();
    const { name, zipCode, address, cityId } = body;

    if (!name) {
      return NextResponse.json(
        { error: "Nome é obrigatório" },
        { status: 400 }
      );
    }
    if (!zipCode) {
      return NextResponse.json({ error: "CEP é obrigatório" }, { status: 400 });
    }
    if (!address) {
      return NextResponse.json(
        { error: "Endereço é obrigatório" },
        { status: 400 }
      );
    }
    if (!cityId) {
      return NextResponse.json(
        { error: "Cidade é obrigatória" },
        { status: 400 }
      );
    }

    const now = new Date();
    const tag = toSlug(name);

    const localization = await prisma.localizations.create({
      data: {
        localizationId: randomUUID(),
        name,
        tag,
        zipCode,
        address,
        cityId,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
    });

    return NextResponse.json(localization, { status: 201 });
  } catch (error) {
    console.error("Create localization error", error);
    return NextResponse.json({ error: "Erro ao criar local" }, { status: 500 });
  }
}
