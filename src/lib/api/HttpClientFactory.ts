import { AxiosClient } from './AxiosClient';
import { FetchClient } from './FetchClient';
import { ClientType, HttpClient } from './type';

/**
 * Getter the underlying HttpClient calls right before each request to
 * resolve the current set of default headers (e.g. the auth token).
 * Why a getter, not a snapshot: the Api singleton's headers can mutate at
 * runtime (login, logout, token refresh) — a getter ensures the latest
 * value is used without rebuilding the client.
 */
export type DefaultHeadersGetter = () => Record<string, string>;

export class HttpClientFactory {
  static create(
    type: ClientType,
    baseUrl: string,
    prefix?: string,
    version?: string,
    defaultHeaders?: DefaultHeadersGetter,
  ): HttpClient {
    switch (type) {
      case 'axios':
        return new AxiosClient(baseUrl, prefix, version, defaultHeaders);
      case 'fetch':
      default:
        return new FetchClient(baseUrl, prefix, version, defaultHeaders);
    }
  }
}
