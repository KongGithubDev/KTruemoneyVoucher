export interface VoucherResult {
    amount: number;
    owner_full_name: string;
    code: string;
}

export interface ProxyOptions {
    server: string;
    username?: string;
    password?: string;
}

export interface ClientOptions {
    userAgent?: string;
    viewport?: { width: number; height: number };
    headless?: boolean;
    proxy?: ProxyOptions | null;
}

export class VoucherError extends Error {
    code: string;
    constructor(code: string, message?: string);
}

export class VoucherClient {
    constructor(options?: ClientOptions);
    static isValidPhone(phone: string): boolean;
    static isValidVoucher(voucherData: string): boolean;
    static extractCode(voucherData: string): string;
    redeem(phone: string, voucherData: string): Promise<VoucherResult>;
    verify(voucherData: string): Promise<any>;
}

export const redeem: (phone: string, voucherData: string) => Promise<VoucherResult>;
export const verify: (voucherData: string) => Promise<any>;

export default VoucherClient;
