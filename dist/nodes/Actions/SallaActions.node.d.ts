import { INodeType, INodeTypeDescription, IExecuteFunctions, INodeExecutionData, ILoadOptionsFunctions } from 'n8n-workflow';

declare class SallaActions implements INodeType {
    description: INodeTypeDescription;
    methods: {
        loadOptions: {
            getSallaSubResources(this: ILoadOptionsFunctions): Promise<Array<{ name: string; value: string }>>;
            getSallaOperations(this: ILoadOptionsFunctions): Promise<Array<{ name: string; value: string }>>;
        };
    };
    execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]>;
}

export { SallaActions };
