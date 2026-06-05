const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export interface IApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
}

class ApiClient {
  private async request<T = any>(
    path: string,
    options: RequestInit = {}
  ): Promise<IApiResponse<T>> {
    const url = `${BASE_URL}${path}`;
    
    const headers = new Headers(options.headers);
    if (!(options.body instanceof FormData)) {
      headers.set("Content-Type", "application/json");
    }

    const response = await fetch(url, {
      ...options,
      headers,
      credentials: "include", // Enforces cookie exchange for JWT HttpOnly sessions!
    });

    const payload = await response.json().catch(() => ({
      success: false,
      message: "Parsing JSON response failed",
      data: null,
    }));

    if (!response.ok || !payload.success) {
      throw new Error(payload.message || `API request failed with status: ${response.status}`);
    }

    return payload as IApiResponse<T>;
  }

  async get<T = any>(path: string, options?: RequestInit): Promise<IApiResponse<T>> {
    return this.request<T>(path, { ...options, method: "GET" });
  }

  async post<T = any>(path: string, body: any, options?: RequestInit): Promise<IApiResponse<T>> {
    return this.request<T>(path, {
      ...options,
      method: "POST",
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  }

  async put<T = any>(path: string, body: any, options?: RequestInit): Promise<IApiResponse<T>> {
    return this.request<T>(path, {
      ...options,
      method: "PUT",
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  }

  async patch<T = any>(path: string, body?: any, options?: RequestInit): Promise<IApiResponse<T>> {
    return this.request<T>(path, {
      ...options,
      method: "PATCH",
      body: body ? (body instanceof FormData ? body : JSON.stringify(body)) : undefined,
    });
  }

  async delete<T = any>(path: string, options?: RequestInit): Promise<IApiResponse<T>> {
    return this.request<T>(path, { ...options, method: "DELETE" });
  }
}

export const apiClient = new ApiClient();
export default apiClient;
