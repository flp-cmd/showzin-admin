import { NextRequest, NextResponse } from "next/server";
import { authenticate, isAdmin } from "@/lib/auth";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { CreateEventRequest } from "@/types/events";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const isActive = searchParams.get("isActive");
    const producerId = searchParams.get("producerId");
    const categoryId = searchParams.get("categoryId");

    const skip = (page - 1) * limit;

    const where: {
      isActive?: boolean;
      producerId?: string;
      eventsCategories?: { some: { categoryId: string } };
    } = {};
    if (isActive !== null && isActive !== undefined) {
      where.isActive = isActive === "true";
    }
    if (producerId) {
      where.producerId = producerId;
    }
    if (categoryId) {
      where.eventsCategories = {
        some: { categoryId },
      };
    }

    const [events, total] = await Promise.all([
      prisma.events.findMany({
        where,
        skip,
        take: limit,
        include: {
          producers: {
            select: {
              producerId: true,
              name: true,
            },
          },
          localizations: {
            select: {
              localizationId: true,
              name: true,
              address: true,
            },
          },
          eventsCategories: {
            include: {
              categories: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.events.count({ where }),
    ]);

    return NextResponse.json({
      events,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get events error:", error);
    return NextResponse.json(
      { error: "Erro ao buscar eventos" },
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

    const body: CreateEventRequest = await request.json();
    const {
      producerId,
      localizationId,
      name,
      description,
      coverImageUrl,
      openDate,
      startDate,
      endDate,
      categoryIds,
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
    if (!startDate) {
      return NextResponse.json(
        { error: "Data de início é obrigatória" },
        { status: 400 }
      );
    }
    if (!endDate) {
      return NextResponse.json(
        { error: "Data de término é obrigatória" },
        { status: 400 }
      );
    }
    if (!categoryIds || categoryIds.length === 0) {
      return NextResponse.json(
        { error: "Pelo menos uma categoria é obrigatória" },
        { status: 400 }
      );
    }

    const now = new Date();

    const event = await prisma.events.create({
      data: {
        eventId: randomUUID(),
        producerId,
        localizationId,
        name,
        description,
        coverImageUrl,
        openDate: openDate ? new Date(openDate) : null,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        isActive: true,
        createdAt: now,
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

    return NextResponse.json(event, { status: 201 });
  } catch (error) {
    console.error("Create event error:", error);
    return NextResponse.json(
      { error: "Erro ao criar evento" },
      { status: 500 }
    );
  }
}
