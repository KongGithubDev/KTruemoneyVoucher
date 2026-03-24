import { chromium } from "playwright";

/**
 * Custom error class for TrueMoney Voucher operations
 */
export class VoucherError extends Error {
    constructor(code, message) {
        super(message || code);
        this.name = "VoucherError";
        this.code = code;
    }
}

/**
 * TrueMoney Voucher Client
 */
export class VoucherClient {
    /**
     * @param {Object} options
     * @param {string} [options.userAgent] - Custom user agent for the browser
     * @param {Object} [options.viewport] - Custom viewport for the browser
     */
    constructor(options = {}) {
        this.options = {
            userAgent: options.userAgent || "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Mobile Safari/537.36",
            viewport: options.viewport || { width: 400, height: 800 },
            headless: options.headless !== undefined ? options.headless : true,
            proxy: options.proxy || null // e.g. { server: 'http://myproxy.com:3128', username: 'user', password: 'pwd' }
        };
    }

    /**
     * Validates if a phone number is a valid Thai mobile format
     * @param {string} phone 
     * @returns {boolean}
     */
    static isValidPhone(phone) {
        const clean = String(phone).trim();
        return /^0\d{9}$/.test(clean);
    }

    /**
     * Validates if a string is a valid 35-character TrueMoney voucher code
     * @param {string} voucherData 
     * @returns {boolean}
     */
    static isValidVoucher(voucherData) {
        try {
            VoucherClient.extractCode(voucherData);
            return true;
        } catch {
            return false;
        }
    }

    /**
     * Extracts the voucher code from a URL or raw string
     * @param {string} voucherData 
     * @returns {string}
     */
    static extractCode(voucherData) {
        if (!voucherData) throw new VoucherError("INVAILD_VOUCHER", "Voucher data is required");
        
        const parts = String(voucherData).split("v=");
        const dataToScan = parts[1] || parts[0];
        
        // Look for exactly 35 alphanumeric characters
        const match = dataToScan.match(/[0-9A-Za-z]{35}/);
        
        if (!match) {
            throw new VoucherError("INVAILD_VOUCHER", "Voucher code (35 characters) not found in input");
        }
        
        return match[0];
    }

    /**
     * Redeems a TrueMoney Voucher
     * @param {string} phone - Recipient phone number
     * @param {string} voucherData - Voucher URL or code
     * @returns {Promise<{amount: number, owner_full_name: string, code: string}>}
     */
    async redeem(phone, voucherData) {
        // Validate phone
        if (!VoucherClient.isValidPhone(phone)) {
            throw new VoucherError("INVAILD_PHONE", "Invalid Thai phone number format (must be 10 digits starting with 0)");
        }

        const voucher = VoucherClient.extractCode(voucherData);

        const browser = await chromium.launch({
            headless: this.options.headless,
            proxy: this.options.proxy ? { server: this.options.proxy.server } : undefined
        });

        try {
            const contextOptions = {
                userAgent: this.options.userAgent,
                viewport: this.options.viewport
            };

            if (this.options.proxy) {
                contextOptions.proxy = this.options.proxy;
            }

            const context = await browser.newContext(contextOptions);

            const page = await context.newPage();

            await page.goto(`https://gift.truemoney.com/campaign/vouchers/${voucher}/redeem`, {
                waitUntil: "networkidle"
            });

            const response = await page.evaluate(async ({ phone, voucher }) => {
                const api = await fetch(
                    `https://gift.truemoney.com/campaign/vouchers/${voucher}/redeem`,
                    {
                        method: "POST",
                        headers: {
                            "content-type": "application/json",
                        },
                        body: JSON.stringify({
                            mobile: phone,
                            voucher_hash: voucher
                        })
                    }
                );

                return await api.json();
            }, { phone: cleanPhone, voucher });

            if (response.status.code === "SUCCESS") {
                return {
                    amount: Number(response.data.my_ticket.amount_baht.replace(/,/g, '')),
                    owner_full_name: response.data.owner_profile.full_name,
                    code: voucher
                };
            }

            throw new VoucherError(response.status.code, response.status.message);

        } catch (error) {
            if (error instanceof VoucherError) throw error;
            throw new VoucherError("BROWSER_ERROR", error.message);
        } finally {
            await browser.close();
        }
    }

    /**
     * Fetches information about a TrueMoney Voucher without redeeming it
     * @param {string} voucherData - Voucher URL or code
     * @returns {Promise<Object>}
     */
    async verify(voucherData) {
        const voucher = VoucherClient.extractCode(voucherData);

        const browser = await chromium.launch({
            headless: this.options.headless,
            proxy: this.options.proxy ? { server: this.options.proxy.server } : undefined
        });

        try {
            const contextOptions = {
                userAgent: this.options.userAgent,
                viewport: this.options.viewport
            };

            if (this.options.proxy) {
                contextOptions.proxy = this.options.proxy;
            }

            const context = await browser.newContext(contextOptions);

            const page = await context.newPage();

            await page.goto(`https://gift.truemoney.com/campaign/vouchers/${voucher}/verify`, {
                waitUntil: "networkidle"
            });

            const response = await page.evaluate(async () => {
                const api = await fetch(window.location.href, {
                    method: "GET",
                    headers: {
                        "content-type": "application/json",
                        "accept": "application/json"
                    }
                });

                return await api.json();
            });

            if (response.status.code === "SUCCESS") {
                return response.data;
            }

            throw new VoucherError(response.status.code, response.status.message);

        } catch (error) {
            if (error instanceof VoucherError) throw error;
            throw new VoucherError("BROWSER_ERROR", error.message);
        } finally {
            await browser.close();
        }
    }
}

// Create default client for shorthand usage
const defaultClient = new VoucherClient();

/**
 * Shorthand function to redeem a voucher
 * @param {string} phone 
 * @param {string} voucherData 
 */
export const redeem = (phone, voucherData) => defaultClient.redeem(phone, voucherData);

/**
 * Shorthand function to verify a voucher
 * @param {string} voucherData 
 */
export const verify = (voucherData) => defaultClient.verify(voucherData);

export default VoucherClient;
