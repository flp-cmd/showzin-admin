import { LoginRequest, AuthResponse, RegisterRequest } from "@/types/auth";
import { CreateEventRequest, UpdateEventRequest } from "@/types/events";
import { CreateNewsRequest } from "@/types/news";
import { ApiError } from "@/types/routes";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

class ApiClient {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
    if (typeof window !== "undefined") {
      localStorage.setItem("auth_token", token);
    }
  }

  getToken(): string | null {
    if (this.token) return this.token;
    if (typeof window !== "undefined") {
      return localStorage.getItem("auth_token");
    }
    return null;
  }

  clearToken() {
    this.token = null;
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth_token");
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error: ApiError = await response.json();
      throw new Error(error.error || "Erro na requisição");
    }

    return response.json();
  }

  // Auth
  async login(data: LoginRequest): Promise<AuthResponse> {
    const response = await this.request<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    });
    this.setToken(response.accessToken);
    return response;
  }

  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await this.request<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    });
    this.setToken(response.accessToken);
    return response;
  }

  logout() {
    this.clearToken();
  }

  // Events
  async getEvents(params?: {
    page?: number;
    limit?: number;
    isActive?: boolean;
    categoryId?: string;
  }) {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.limit) searchParams.set("limit", params.limit.toString());
    if (params?.isActive !== undefined)
      searchParams.set("isActive", params.isActive.toString());
    if (params?.categoryId) searchParams.set("categoryId", params.categoryId);

    return this.request(`/api/events?${searchParams.toString()}`);
  }

  async getEvent(eventId: string) {
    return this.request(`/api/events/${eventId}`);
  }

  async createEvent(data: CreateEventRequest) {
    return this.request("/api/events", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateEvent(eventId: string, data: UpdateEventRequest) {
    return this.request(`/api/events/${eventId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteEvent(eventId: string) {
    return this.request(`/api/events/${eventId}`, {
      method: "DELETE",
    });
  }

  // News
  async getNews(params?: {
    page?: number;
    limit?: number;
    isActive?: boolean;
    categoryId?: string;
  }) {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.limit) searchParams.set("limit", params.limit.toString());
    if (params?.isActive !== undefined)
      searchParams.set("isActive", params.isActive.toString());
    if (params?.categoryId) searchParams.set("categoryId", params.categoryId);

    return this.request(`/api/news?${searchParams.toString()}`);
  }

  async getNewsItem(newsId: string) {
    return this.request(`/api/news/${newsId}`);
  }

  async createNews(data: CreateNewsRequest) {
    return this.request("/api/news", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateNews(newsId: string, data: Partial<CreateNewsRequest>) {
    return this.request(`/api/news/${newsId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteNews(newsId: string) {
    return this.request(`/api/news/${newsId}`, {
      method: "DELETE",
    });
  }

  // Categories
  async getCategories(isActive?: boolean) {
    const params = isActive !== undefined ? `?isActive=${isActive}` : "";
    return this.request(`/api/categories${params}`);
  }

  async createCategory(name: string) {
    return this.request("/api/categories", {
      method: "POST",
      body: JSON.stringify({ name }),
    });
  }
}

// Exportar instância singleton
export const apiClient = new ApiClient();

// Exemplo de uso:
/*
  // Login
  try {
    const response = await apiClient.login({
      email: 'admin@example.com',
      password: 'senha123'
    });
    console.log('Usuário logado:', response.user);
  } catch (error) {
    console.error('Erro no login:', error);
  }
  
  // Criar evento
  try {
    const event = await apiClient.createEvent({
      producerId: 'uuid-produtor',
      localizationId: 'uuid-localizacao',
      name: 'Meu Evento',
      description: 'Descrição do evento',
      categoryIds: ['uuid-categoria-1']
    });
    console.log('Evento criado:', event);
  } catch (error) {
    console.error('Erro ao criar evento:', error);
  }
  */
