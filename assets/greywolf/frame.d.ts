interface FrameTarget { frame(seconds: number): void }
export function startFrameLoop(options: {
  game: FrameTarget;
  lan: FrameTarget & { readonly active: boolean };
  autoQuality(seconds: number): void;
  fatal(message: string): void;
  stackOf(error: unknown): string;
}): () => void;
