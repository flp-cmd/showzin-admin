import { authenticate, isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { UpdateNewsRequest } from "@/types/news";
import { toSlug } from "@/utils/formats";
import { NextRequest, NextResponse } from "next/server";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ newsId: string }> }
) {
  try {
    const user = await authenticate(request);
    if (!user || !isAdmin(user)) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const { newsId } = await params;

    const existingNews = await prisma.news.findUnique({
      where: { newsId },
    });

    if (!existingNews) {
      return NextResponse.json(
        { error: "Notícia não encontrada" },
        { status: 404 }
      );
    }

    const body: UpdateNewsRequest = await request.json();
    const {
      title,
      content,
      coverImage,
      isActive,
      categoryIds = [],
      eventIds = [],
      tourIds = [],
    } = body;

    if (!title) {
      return NextResponse.json(
        { error: "Título é obrigatório" },
        { status: 400 }
      );
    }
    if (!content) {
      return NextResponse.json(
        { error: "Conteúdo é obrigatório" },
        { status: 400 }
      );
    }

    const now = new Date();
    const slug = toSlug(title);

    await prisma.newsCategories.deleteMany({
      where: { newsId },
    });

    await prisma.newsEvents.deleteMany({
      where: { newsId },
    });

    await prisma.newsTours.deleteMany({
      where: { newsId },
    });

    const newsItem = await prisma.news.update({
      where: { newsId },
      data: {
        title,
        slug,
        content,
        coverImage,
        isActive,
        updatedAt: now,
        newsCategories: {
          create: categoryIds.map((categoryId: string) => ({
            categoryId,
            createdAt: now,
            updatedAt: now,
          })),
        },
        newsEvents: {
          create: eventIds.map((eventId: string) => ({
            eventId,
            createdAt: now,
            updatedAt: now,
          })),
        },
        newsTours: {
          create: tourIds.map((tourId: string) => ({
            tourId,
            createdAt: now,
            updatedAt: now,
          })),
        },
      },
    });

    return NextResponse.json(newsItem, { status: 200 });
  } catch (error) {
    console.error("Update news error:", error);
    return NextResponse.json(
      { error: "Erro ao atualizar notícia" },
      { status: 500 }
    );
  }
}
