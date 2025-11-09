import { authenticate, isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { UpdateProducerRequest } from "@/types/producers";
import { NextRequest, NextResponse } from "next/server";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ producerId: string }> }
) {
  try {
    const user = await authenticate(request);
    if (!user || !isAdmin(user)) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const { producerId } = await params;

    const existingProducer = await prisma.producers.findUnique({
      where: { producerId },
    });

    if (!existingProducer) {
      return NextResponse.json(
        { error: "Produtora não encontrada" },
        { status: 404 }
      );
    }

    const body: UpdateProducerRequest = await request.json();
    const { name, documentNumber, isActive } = body;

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

    const producer = await prisma.producers.update({
      where: { producerId },
      data: {
        name,
        documentNumber,
        isActive,
        updatedAt: new Date(),
      },
    });

    return NextResponse.json(producer, { status: 200 });
  } catch (error) {
    console.error("Update producer error:", error);
    return NextResponse.json(
      { error: "Erro ao atualizar produtora" },
      { status: 500 }
    );
  }
}
