import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import type { DefaultHeadersGetter } from './HttpClientFactory';
import { HeaderManager } from './HeaderManager';
import { HttpClient, HttpMethod, IURLBuilder, RequestOptions, ResponseData } from './type';
import { UrlBuilder } from './URLBuilder';

export class AxiosClient implements HttpClient {
  private axiosInstance: AxiosInstance;
  private urlBuilder: IURLBuilder;

  constructor(
    private baseUrl: string,
    private prefix?: string,
    private version?: string,
    private defaultHeaders?: DefaultHeadersGetter,
  ) {
    this.urlBuilder = new UrlBuilder(this.baseUrl, this.prefix, this.version);
    this.axiosInstance = axios.create();
  }

  async request<T = unknown>(
    method: HttpMethod,
    url: string,
    body?: unknown,
    options: RequestOptions = {},
  ): Promise<ResponseData<T>> {
    try {
      const merged = { ...(this.defaultHeaders?.() ?? {}), ...options.headers };
      const headers = new HeaderManager(merged);
      const fullUrl = this.urlBuilder.buildURL(url, options.params);

      if (body instanceof FormData) {
        headers.removeHeader('Content-Type');
      } else if (body instanceof URLSearchParams) {
        headers.setHeader('Content-Type', 'application/x-www-form-urlencoded');
      }

      const hasBody = !!body && (method === 'POST' || method === 'PUT' || method === 'PATCH');

      const config: AxiosRequestConfig = {
        method,
        url: fullUrl,
        headers: headers.getHeaders(),
        withCredentials: true,
        ...(options.timeout && { timeout: options.timeout }),
        ...(hasBody ? { data: body } : {}),
      };

      const response = await this.axiosInstance.request<T>(config);

      return {
        success: true,
        status: response.status,
        data: response.data ?? null,
      };
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        return {
          success: false,
          status: error.response.status,
          error: `HTTP ${error.response.status}: ${error.response.statusText}`,
          data: error.response.data,
        };
      }

      return {
        success: false,
        status: 500,
        error: (error as Error).message,
      };
    }
  }
}
