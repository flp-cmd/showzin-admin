import { NextRequest, NextResponse } from "next/server";
import { authenticate, isAdmin } from "@/lib/auth";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { CreateCategoryRequest } from "@/types/categories";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const name = searchParams.get("name");

    const categories = await prisma.categories.findMany({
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
        categoryId: true,
        name: true,
        isActive: true,
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ categories });
  } catch (error) {
    console.error("Get categories error:", error);
    return NextResponse.json(
      { error: "Erro ao buscar categorias" },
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

    const body: CreateCategoryRequest = await request.json();
    const { name } = body;

    if (!name) {
      return NextResponse.json(
        { error: "Nome é obrigatório" },
        { status: 400 }
      );
    }

    const now = new Date();

    const category = await prisma.categories.create({
      data: {
        categoryId: randomUUID(),
        name,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
    });

    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.error("Create category error:", error);
    return NextResponse.json(
      { error: "Erro ao criar categoria" },
      { status: 500 }
    );
  }
}
