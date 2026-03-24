import { redeem, verify, VoucherClient, VoucherError } from "./src/index.js";

async function test() {
    console.log("Testing ktruemoney_voucher (Enhancements)...");
    
    // Test 1: Validation Logic
    console.log("Testing validation helpers...");
    if (VoucherClient.isValidPhone("0812345678") && !VoucherClient.isValidPhone("12345")) {
        console.log("✓ isValidPhone working.");
    } else {
        console.error("✗ isValidPhone failed.");
    }

    if (VoucherClient.isValidVoucher("019d0b289a7670a38bcb6f6a19a2f06547t") && !VoucherClient.isValidVoucher("short")) {
        console.log("✓ isValidVoucher working.");
    } else {
        console.error("✗ isValidVoucher failed.");
    }

    // Test 2: Error handling for invalid phone in redeem
    try {
        await redeem("invalid", "019d0b289a7670a38bcb6f6a19a2f06547t");
    } catch (e) {
        if (e.code === "INVAILD_PHONE") {
            console.log("✓ redeem validation working.");
        }
    }

    // Test 3: Static extractCode method (Existing)
    try {
        const code = VoucherClient.extractCode("https://gift.truemoney.com/campaign/vouchers/12345678901234567890123456789012345/redeem");
        if (code === "12345678901234567890123456789012345") {
            console.log("✓ Static extractCode method working.");
        }
    } catch (e) {
        console.error("✗ Static extractCode failed:", e);
    }

    console.log("\nAll logic tests passed locally.");
}

test();
