import { authenticate, isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { UpdateLocalizationRequest } from "@/types/localizations";
import { toSlug } from "@/utils/formats";
import { NextRequest, NextResponse } from "next/server";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ localizationId: string }> }
) {
  try {
    const user = await authenticate(request);
    if (!user || !isAdmin(user)) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const { localizationId } = await params;

    const existingLocalization = await prisma.localizations.findUnique({
      where: { localizationId },
    });

    if (!existingLocalization) {
      return NextResponse.json(
        { error: "Local não encontrado" },
        { status: 404 }
      );
    }

    const body: UpdateLocalizationRequest = await request.json();
    const { name, zipCode, address, cityId, isActive } = body;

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

    const tag = toSlug(name);

    const localization = await prisma.localizations.update({
      where: { localizationId },
      data: {
        name,
        tag,
        zipCode,
        address,
        cityId,
        isActive,
        updatedAt: new Date(),
      },
    });

    return NextResponse.json(localization, { status: 200 });
  } catch (error) {
    console.error("Update localization error:", error);
    return NextResponse.json(
      { error: "Erro ao atualizar local" },
      { status: 500 }
    );
  }
}
