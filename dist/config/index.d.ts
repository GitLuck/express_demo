export declare const config: {
    readonly app: {
        isDevelopment: boolean;
        isTest: boolean;
        isStaging: boolean;
        isProduction: boolean;
        nodeEnv: string;
        env: string;
        port: number;
        apiVersion: string;
    };
    readonly cors: {
        origin: string;
    };
    readonly rateLimit: {
        window: number;
        max: number;
    };
    readonly database: {
        host: string;
        port: number;
        name: string;
        user: string;
        password: string;
    };
    readonly jwt: {
        secret: string;
        expiresIn: string;
    };
    readonly redis: {
        host: string;
        port: number;
        password: string;
    };
    readonly logging: {
        level: string;
    };
    readonly ssl: {
        enabled: boolean;
    };
};
//# sourceMappingURL=index.d.ts.map