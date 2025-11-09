export interface CreateNewsRequest {
  title: string;
  content: string;
  coverImage?: string;
  categoryIds?: string[];
  eventIds?: string[];
  tourIds?: string[];
}

export interface UpdateNewsRequest {
  title: string;
  content: string;
  coverImage?: string;
  isActive: boolean;
  categoryIds?: string[];
  eventIds?: string[];
  tourIds?: string[];
}

export interface NewsRouteParams {
  newsId: string;
}
