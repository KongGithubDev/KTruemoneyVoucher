#!/usr/bin/env node
import { Command } from "commander";
import { redeem, verify, VoucherClient } from "./index.js";

const program = new Command();

program
  .name("ktruemoney")
  .description("TrueMoney Voucher Redeemer CLI")
  .version("1.0.0");

program
  .command("redeem")
  .description("Redeem a TrueMoney Voucher")
  .argument("<phone>", "Mobile phone number (10 digits)")
  .argument("<voucher>", "Voucher code or URL")
  .option("-p, --proxy <url>", "Proxy server URL")
  .action(async (phone, voucher, options) => {
    try {
      console.log(`🚀 Attempting to redeem voucher to ${phone}...`);
      
      const client = new VoucherClient({
        proxy: options.proxy ? { server: options.proxy } : null,
        headless: true
      });

      const result = await client.redeem(phone, voucher);
      
      console.log("\n✅ SUCCESS!");
      console.log("-----------------------");
      console.log(`💰 Amount: ${result.amount} THB`);
      console.log(`👤 Owner: ${result.owner_full_name}`);
      console.log(`🎟️ Code: ${result.code}`);
      console.log("-----------------------");
    } catch (error) {
      console.error(`\n❌ ERROR: [${error.code || "UNKNOWN"}] ${error.message}`);
      process.exit(1);
    }
  });

program
  .command("verify")
  .description("Verify a TrueMoney Voucher (Info only)")
  .argument("<voucher>", "Voucher code or URL")
  .option("-p, --proxy <url>", "Proxy server URL")
  .action(async (voucher, options) => {
    try {
      console.log(`🔍 Verifying voucher info...`);
      
      const client = new VoucherClient({
        proxy: options.proxy ? { server: options.proxy } : null,
        headless: true
      });

      const info = await client.verify(voucher);
      
      console.log("\n📋 VOUCHER INFO");
      console.log("-----------------------");
      console.log(`💰 Target Amount: ${info.voucher.amount_baht} THB`);
      console.log(`👤 Created By: ${info.owner_profile.full_name}`);
      console.log(`📈 Redemptions: ${info.voucher.redeemed_amount_baht} / ${info.voucher.amount_baht} THB`);
      console.log(`👥 Participants: ${info.voucher.redeemed} / ${info.voucher.member}`);
      console.log("-----------------------");
    } catch (error) {
      console.error(`\n❌ ERROR: [${error.code || "UNKNOWN"}] ${error.message}`);
      process.exit(1);
    }
  });

program.parse();
