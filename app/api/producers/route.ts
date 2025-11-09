import { authenticate, isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CreateProducerRequest } from "@/types/producers";
import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const name = searchParams.get("name");

    const producers = await prisma.producers.findMany({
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
        producerId: true,
        name: true,
        documentNumber: true,
      },
    });

    return NextResponse.json({ producers });
  } catch (error) {
    console.error("Get producers error:", error);
    return NextResponse.json(
      { error: "Erro ao buscar produtoras" },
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

    const body: CreateProducerRequest = await request.json();
    const { name, documentNumber } = body;

    if (!name) {
      return NextResponse.json(
        { error: "Nome é obrigatório" },
        { status: 400 }
      );
    }
    if (!documentNumber) {
      return NextResponse.json(
        { error: "CNPJ é obrigatório" },
        { status: 400 }
      );
    }

    const now = new Date();

    const producer = await prisma.producers.create({
      data: {
        producerId: randomUUID(),
        name,
        documentNumber,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
    });

    return NextResponse.json(producer, { status: 201 });
  } catch (error) {
    console.error("Create producer error", error);
    return NextResponse.json(
      { error: "Erro ao criar produtora" },
      { status: 500 }
    );
  }
}
