export interface ApiResponse<T = any> {
  data: T | null;
  success: boolean;
  message: string | null;
  error: string | null;
  code: number;
}
