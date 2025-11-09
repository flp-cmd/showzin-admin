import { NextRequest, NextResponse } from "next/server";
import { generateToken, verifyPassword } from "@/lib/auth";
import { createErrorResponse } from "@/lib/validation";
import { prisma } from "@/lib/prisma";
import { AuthResponse, LoginRequest } from "@/types/auth";

export async function POST(request: NextRequest) {
  try {
    const body: LoginRequest = await request.json();
    const { email, password } = body;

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

    const user = await prisma.users.findUnique({
      where: { email },
      include: {
        usersCredentials: {
          where: {
            isActive: true,
          },
        },
      },
    });

    if (!user || !user.isActive) {
      return NextResponse.json(
        { error: "Nenhum usuário encontrado" },
        { status: 401 }
      );
    }

    const credential = user.usersCredentials[0];

    if (!credential?.passwordHash) {
      return NextResponse.json(
        { error: "Credenciais faltando" },
        { status: 401 }
      );
    }

    const isValidPassword = await verifyPassword(
      password,
      credential.passwordHash
    );

    if (!isValidPassword) {
      return createErrorResponse("Credenciais inválidas", 401);
    }

    const accessToken = await generateToken({
      userId: user.userId,
      email: user.email,
      type: user.type,
    });

    const response: AuthResponse = {
      accessToken,
      user: {
        userId: user.userId,
        email: user.email,
        type: user.type,
      },
    };
    return NextResponse.json({ response }, { status: 200 });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: error }, { status: 500 });
  }
}
