import { NextRequest, NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { RegisterRequest } from "@/types/auth";

export async function POST(request: NextRequest) {
  try {
    const body: RegisterRequest = await request.json();
    const { email, password, firstName, lastName } = body;

    // Validation
    if (!email) {
      return NextResponse.json(
        { error: "Email é obrigatório" },
        { status: 400 }
      );
    }

    if (!password) {
      return NextResponse.json(
        { error: "Senha é obrigatória" },
        { status: 400 }
      );
    }

    if (!firstName || !lastName) {
      return NextResponse.json(
        { error: "Nome completo é obrigatório" },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "A senha deve ter no mínimo 8 caracteres" },
        { status: 400 }
      );
    }

    // Validate if email already exists
    const existingUser = await prisma.users.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email já cadastrado" },
        { status: 409 }
      );
    }

    // Password hash
    const passwordHash = await hashPassword(password);

    const userId = randomUUID();
    const credentialId = randomUUID();

    const now = new Date();

    await prisma.users.create({
      data: {
        userId,
        email,
        type: "admin",
        isActive: true,
        createdAt: now,
        updatedAt: now,
        usersCredentials: {
          create: {
            credentialId,
            passwordHash,
            isActive: true,
            createdAt: now,
            updatedAt: now,
          },
        },
        usersAdmins: {
          create: {
            createdAt: now,
            updatedAt: now,
          },
        },
      },
    });

    return NextResponse.json(
      { message: "Admin created successfully!" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Error on creating admin" },
      { status: 500 }
    );
  }
}
