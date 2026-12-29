export type RackProduct = { name: string; front: string; back: string; soon?: boolean };
export type RackApi = {
  go(i: number): void; next(): void; prev(): void;
  pull(i: number): void; pullActive(): void; release(): void; flip(): void; destroy(): void;
};
export function createRack(
  stage: HTMLElement,
  products: RackProduct[],
  opts?: { onActive?: (i: number) => void; onPull?: (i: number | null) => void; hangerSrc?: string }
): RackApi;
