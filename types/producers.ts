export interface CreateProducerRequest {
  name: string;
  documentNumber: string;
}

export interface UpdateProducerRequest {
  name: string;
  documentNumber: string;
  isActive: boolean;
}
