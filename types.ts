
export interface TableRow {
  'Periodo': string;
  'Demanda': string;
  'Consumo Total': string;
  'Factor de potencia': string;
  'Factor de carga': string;
  'Precio Medio': string;
}

export interface ProcessedFile {
  id: string;
  file: File;
  status: 'processing' | 'success' | 'error';
  data: TableRow[] | null;
  error: string | null;
}
