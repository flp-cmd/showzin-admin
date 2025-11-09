export interface CreateLocalizationRequest {
  name: string;
  zipCode: string;
  address: string;
  cityId: number;
}

export interface UpdateLocalizationRequest {
  name: string;
  zipCode: string;
  address: string;
  cityId: number;
  isActive: boolean;
}

export interface LocalizationRaw {
  localizationId: string;
  name: string;
  zipCode: string;
  address: string;
  localizationsCities: { name: string } | null;
}
