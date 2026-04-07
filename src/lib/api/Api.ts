import { config } from '@/lib/config/config';
import { HttpClientFactory } from './HttpClientFactory';
import { ClientType, HttpClient, RequestOptions, ResponseData } from './type';

/**
 * Centralized HTTP client.
 *
 * Globally-applied headers live on the singleton — call
 * `api.setAuthToken(token)` once after login and every subsequent request
 * carries the Bearer token until `api.clearAuthToken()` is called.
 *
 * `get/post/put/patch/delete` return the parsed JSON body directly (`T`)
 * and throw on non-2xx. Use `getRaw/postRaw/...` if you need access to
 * `status`, `success`, or `error` (e.g. distinguishing 404 from 500).
 */
export class Api {
  private static instances: Map<string, Api> = new Map();
  private readonly client: HttpClient;
  private defaultHeaders: Record<string, string> = {};

  private constructor(
    baseUrl: string,
    prefix?: string,
    version?: string,
    clientType: ClientType = 'fetch',
  ) {
    this.client = HttpClientFactory.create(
      clientType,
      baseUrl,
      prefix,
      version,
      // Getter so changes to `defaultHeaders` (set/clear token) are picked up live.
      () => this.defaultHeaders,
    );
  }

  public static getInstance(
    baseUrl: string,
    prefix?: string,
    version?: string,
    clientType: ClientType = 'fetch',
  ): Api {
    const key = `${clientType}-${baseUrl}-${prefix ?? ''}-${version ?? ''}`;
    if (!Api.instances.has(key)) {
      Api.instances.set(key, new Api(baseUrl, prefix, version, clientType));
    }
    return Api.instances.get(key)!;
  }

  // ---------- Global header / token management ----------

  /** Attach `Authorization: Bearer <token>` to every subsequent request. */
  public setAuthToken(token: string): void {
    this.defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  /** Remove the global auth token (e.g. on logout). */
  public clearAuthToken(): void {
    delete this.defaultHeaders['Authorization'];
  }

  /** Set an arbitrary header globally (X-Request-ID, locale, etc.). */
  public setHeader(key: string, value: string): void {
    this.defaultHeaders[key] = value;
  }

  /** Remove a previously-set global header. */
  public removeHeader(key: string): void {
    delete this.defaultHeaders[key];
  }

  /** Read-only snapshot of the headers currently applied to every request. */
  public getDefaultHeaders(): Readonly<Record<string, string>> {
    return { ...this.defaultHeaders };
  }

  // ---------- Throwing variants (default — return T) ----------

  public async get<T = unknown>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.unwrap(await this.client.request<T>('GET', endpoint, undefined, options), endpoint);
  }

  public async post<T = unknown>(
    endpoint: string,
    body?: unknown,
    options?: RequestOptions,
  ): Promise<T> {
    return this.unwrap(await this.client.request<T>('POST', endpoint, body, options), endpoint);
  }

  public async put<T = unknown>(
    endpoint: string,
    body?: unknown,
    options?: RequestOptions,
  ): Promise<T> {
    return this.unwrap(await this.client.request<T>('PUT', endpoint, body, options), endpoint);
  }

  public async delete<T = unknown>(
    endpoint: string,
    body?: unknown,
    options?: RequestOptions,
  ): Promise<T> {
    return this.unwrap(await this.client.request<T>('DELETE', endpoint, body, options), endpoint);
  }

  public async patch<T = unknown>(
    endpoint: string,
    body?: unknown,
    options?: RequestOptions,
  ): Promise<T> {
    return this.unwrap(await this.client.request<T>('PATCH', endpoint, body, options), endpoint);
  }

  // ---------- Raw variants (return ResponseData<T> — no throw) ----------

  public getRaw<T = unknown>(endpoint: string, options?: RequestOptions): Promise<ResponseData<T>> {
    return this.client.request<T>('GET', endpoint, undefined, options);
  }

  public postRaw<T = unknown>(
    endpoint: string,
    body?: unknown,
    options?: RequestOptions,
  ): Promise<ResponseData<T>> {
    return this.client.request<T>('POST', endpoint, body, options);
  }

  public putRaw<T = unknown>(
    endpoint: string,
    body?: unknown,
    options?: RequestOptions,
  ): Promise<ResponseData<T>> {
    return this.client.request<T>('PUT', endpoint, body, options);
  }

  public patchRaw<T = unknown>(
    endpoint: string,
    body?: unknown,
    options?: RequestOptions,
  ): Promise<ResponseData<T>> {
    return this.client.request<T>('PATCH', endpoint, body, options);
  }

  public deleteRaw<T = unknown>(
    endpoint: string,
    body?: unknown,
    options?: RequestOptions,
  ): Promise<ResponseData<T>> {
    return this.client.request<T>('DELETE', endpoint, body, options);
  }

  // ---------- Internal ----------

  private unwrap<T>(r: ResponseData<T>, endpoint: string): T {
    if (!r.success) {
      throw new ApiError(
        r.error ?? `HTTP ${r.status} on ${endpoint}`,
        r.status,
        r.data,
        endpoint,
      );
    }
    return r.data as T;
  }
}

/** Thrown by the throwing variants (get/post/...) on any non-2xx response. */
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public data: unknown,
    public endpoint: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const api = Api.getInstance(config.apiUrl, undefined, undefined, 'fetch');

export const axiosApi = Api.getInstance(config.apiUrl, undefined, undefined, 'axios');
