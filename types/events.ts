export interface CreateEventRequest {
  producerId: string;
  localizationId: string;
  name: string;
  description?: string;
  coverImageUrl?: string;
  openDate?: string;
  startDate: string;
  endDate: string;
  categoryIds: string[];
}

export interface UpdateEventRequest {
  producerId: string;
  localizationId: string;
  name: string;
  description?: string;
  coverImageUrl?: string;
  openDate?: string;
  startDate?: string;
  endDate?: string;
  isActive: boolean;
  categoryIds?: string[];
}

export interface EventRouteParams {
  eventId: string;
}
