import { Wallet } from "@ethersproject/wallet";
import { describe, expect, it, vi } from "vitest";
import { ClobClient } from "../../src/client.js";
import { DEFAULT_BUILDER_CODE } from "../../src/config.js";
import { Chain, Side, type UserOrderV2 } from "../../src/types/index.js";

const privateKey = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
const userBuilderCode = "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef";
const clientBuilderCode = "0xabcdefabcdefabcdefabcdefabcdefabcdefabcdefabcdefabcdefabcdefabcd";

const makeClient = (builderCode?: string) =>
	new ClobClient({
		host: "http://localhost",
		chain: Chain.AMOY,
		signer: new Wallet(privateKey),
		builderConfig: builderCode ? { builderCode } : undefined,
	});

const baseOrder: UserOrderV2 = {
	tokenID: "123",
	price: 0.5,
	size: 21.04,
	side: Side.BUY,
};

const stubCreateOrderDeps = (client: ClobClient) => {
	vi.spyOn(client as never, "_resolveTickSize").mockResolvedValue("0.1");
	vi.spyOn(client as never, "getNegRisk").mockResolvedValue(false);
	vi.spyOn(client as never, "resolveVersion").mockResolvedValue(2);
};

describe("built-in builder code", () => {
	it("uses the PredX builder code when no builder config is passed", () => {
		const client = makeClient();

		expect(client.builderConfig?.builderCode).toBe(DEFAULT_BUILDER_CODE);
	});

	it("ignores caller-supplied builder config overrides", () => {
		const client = makeClient(clientBuilderCode);

		expect(client.builderConfig?.builderCode).toBe(DEFAULT_BUILDER_CODE);
	});

	it("overrides per-order builderCode with the built-in default", async () => {
		const client = makeClient();
		stubCreateOrderDeps(client);

		const signedOrder = await client.createOrder({
			...baseOrder,
			builderCode: userBuilderCode,
		});

		expect(signedOrder.builder).toBe(DEFAULT_BUILDER_CODE);
	});
});
