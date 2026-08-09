import { sha256 } from "../../../core/src/index.js";

export interface ModelRequest {
  operation: string;
  perspectiveId?: string;
  inputHash: string;
  payload: Record<string, unknown>;
}

export interface ModelResponse {
  provider: "mock";
  model: "perspective-lattice-fixture-v1";
  output: Record<string, unknown>;
  inputTokens: number;
  outputTokens: number;
  cost: 0;
  responseHash: string;
}

export class MockProvider {
  readonly provider = "mock" as const;
  readonly model = "perspective-lattice-fixture-v1" as const;
  #fixtures = new Map<string, Record<string, unknown>>();

  register(operation: string, output: Record<string, unknown>, perspectiveId = "default"): void {
    this.#fixtures.set(`${operation}:${perspectiveId}`, structuredClone(output));
  }

  async generate(request: ModelRequest): Promise<ModelResponse> {
    const key = `${request.operation}:${request.perspectiveId ?? "default"}`;
    const output = this.#fixtures.get(key);
    if (!output) throw new Error(`mock fixture not found: ${key}`);
    const body = structuredClone(output);
    return { provider: this.provider, model: this.model, output: body, inputTokens: stableTokenEstimate(request.payload), outputTokens: stableTokenEstimate(body), cost: 0, responseHash: sha256({ request, body }) };
  }
}

const stableTokenEstimate = (value: unknown): number => Math.max(1, Math.ceil(JSON.stringify(value).length / 4));

