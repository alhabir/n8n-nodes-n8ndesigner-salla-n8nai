import { ICredentialType, INodeProperties } from 'n8n-workflow';

declare class SallaActionsApi implements ICredentialType {
    name: string;
    displayName: string;
    documentationUrl?: string;
    properties: INodeProperties[];
    authenticate: {
        readonly type: "generic";
        readonly properties: {
            readonly headers: {
                readonly Authorization: "={{'Bearer ' + $credentials.makKey}}";
                readonly 'Content-Type': "application/json";
            };
        };
    };
}

export { SallaActionsApi };
