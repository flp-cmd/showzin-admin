import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "your-secret-key-change-this"
);

// Rotas públicas que não precisam de autenticação
const publicRoutes = [
  "/api/auth/login",
  "/api/auth/register",
  "/api/events", // GET público
  "/api/news", // GET público
];

// Rotas que exigem admin
const adminRoutes = [
  "/api/events", // POST, PUT, DELETE
  "/api/news", // POST, PUT, DELETE
  "/api/categories",
  "/api/producers",
  "/api/tours",
];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Permitir rotas públicas
  const isPublicRoute = publicRoutes.some((route) =>
    pathname.startsWith(route)
  );

  // Para GET em eventos e notícias, permitir sem autenticação
  if (
    (pathname.startsWith("/api/events") || pathname.startsWith("/api/news")) &&
    request.method === "GET"
  ) {
    return NextResponse.next();
  }

  if (
    isPublicRoute &&
    request.method === "POST" &&
    (pathname === "/api/auth/login" || pathname === "/api/auth/register")
  ) {
    return NextResponse.next();
  }

  // Verificar token para outras rotas
  const authHeader = request.headers.get("authorization");

  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Token não fornecido" }, { status: 401 });
  }

  const token = authHeader.substring(7);

  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);

    // Verificar se é admin para rotas administrativas
    const isAdminRoute = adminRoutes.some(
      (route) => pathname.startsWith(route) && request.method !== "GET"
    );

    if (isAdminRoute && payload.type !== "admin") {
      return NextResponse.json(
        { error: "Acesso negado. Apenas administradores." },
        { status: 403 }
      );
    }

    // Adicionar informações do usuário ao header
    const response = NextResponse.next();
    response.headers.set("x-user-id", payload.userId as string);
    response.headers.set("x-user-type", payload.type as string);

    return response;
  } catch (error) {
    console.error("Proxy Error", error);
    return NextResponse.json(
      { error: "Token inválido ou expirado" },
      { status: 401 }
    );
  }
}

export const config = {
  matcher: "/api/:path*",
};
