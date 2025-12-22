import { IHttpRequestOptions, IDataObject, IExecuteFunctions, IHookFunctions, IWebhookFunctions } from 'n8n-workflow';

interface SallaActionsCredentials {
    baseUrl: string;
    salla_merchant_id: string;
    makKey: string;
}
interface SallaActionsRequestOptions {
    method: Required<IHttpRequestOptions>['method'];
    path: string;
    body?: IDataObject | undefined;
    qs?: IDataObject | undefined;
    headers?: IDataObject | undefined;
}
interface SallaProxyRequestOptions {
    method: string;
    path: string;
    payload?: IDataObject | undefined;
}
interface SallaActionsResponse<T = unknown> {
    ok: boolean;
    status: number;
    data: T | null;
    error: string | null;
    raw: unknown;
}
type SallaRequestContext = IExecuteFunctions | IHookFunctions | IWebhookFunctions;
declare function createSallaActionsClient(context: SallaRequestContext, credentials: SallaActionsCredentials, credentialType?: string): {
    request: (options: SallaActionsRequestOptions) => Promise<SallaActionsResponse>;
    proxy: (options: SallaProxyRequestOptions) => Promise<SallaActionsResponse>;
};

export { type SallaActionsCredentials, type SallaActionsRequestOptions, type SallaActionsResponse, type SallaProxyRequestOptions, createSallaActionsClient };
