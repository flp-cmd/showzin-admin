import { authenticate, isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { UpdateEventRequest } from "@/types/events";
import { NextRequest, NextResponse } from "next/server";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const user = await authenticate(request);
    if (!user || !isAdmin(user)) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const { eventId } = await params;

    const existingEvent = await prisma.events.findUnique({
      where: { eventId },
    });

    if (!existingEvent) {
      return NextResponse.json(
        { error: "Evento não encontrado" },
        { status: 404 }
      );
    }

    const body: UpdateEventRequest = await request.json();
    const {
      producerId,
      localizationId,
      name,
      description,
      coverImageUrl,
      openDate,
      startDate,
      endDate,
      isActive,
      categoryIds = [],
    } = body;

    if (!name) {
      return NextResponse.json(
        { error: "Nome é obrigatório" },
        { status: 400 }
      );
    }
    if (!producerId) {
      return NextResponse.json(
        { error: "Produtor é obrigatório" },
        { status: 400 }
      );
    }
    if (!localizationId) {
      return NextResponse.json(
        { error: "Localização é obrigatória" },
        { status: 400 }
      );
    }

    const now = new Date();

    await prisma.eventsCategories.deleteMany({
      where: { eventId },
    });

    const event = await prisma.events.update({
      where: { eventId },
      data: {
        producerId,
        localizationId,
        name,
        description,
        coverImageUrl,
        openDate: openDate ? new Date(openDate) : null,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        isActive,
        updatedAt: now,
        eventsCategories: {
          create: categoryIds.map((categoryId: string) => ({
            categoryId,
            createdAt: now,
            updatedAt: now,
          })),
        },
      },
    });

    return NextResponse.json(event, { status: 200 });
  } catch (error) {
    console.error("Update event error:", error);
    return NextResponse.json(
      { error: "Erro ao atualizar evento" },
      { status: 500 }
    );
  }
}
