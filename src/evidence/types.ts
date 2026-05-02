export type EvidenceStatus = "pass" | "fail" | "blocked" | "unknown";

export type EvidenceArtifactType =
  | "screenshot"
  | "log"
  | "network"
  | "viewer"
  | "metadata"
  | "other";

export type EvidenceArtifact = {
  readonly path: string;
  readonly type: EvidenceArtifactType;
  readonly sizeBytes: number;
};

export type EvidenceEnvironment = {
  readonly node: string;
  readonly platform: NodeJS.Platform;
  readonly arch: string;
  readonly cwd: string;
  readonly packageManager: string | null;
};

export type EvidenceSummary = {
  readonly flow: string;
  readonly userRequest: string;
  readonly status: EvidenceStatus;
  readonly createdAt: string;
  readonly branch: string | null;
  readonly commit: string | null;
  readonly appUrl: string | null;
  readonly executionPath: string;
  readonly commands: readonly string[];
  readonly consoleErrorCount: number;
  readonly serverErrorCount: number;
  readonly networkFailureCount: number;
  readonly screenshots: readonly string[];
  readonly viewer: string | null;
  readonly prUrl: string | null;
  readonly prCommentUrl: string | null;
  readonly driftNotes: readonly string[];
  readonly environment: EvidenceEnvironment;
  readonly artifacts: readonly EvidenceArtifact[];
};

export type EvidenceInput = {
  readonly flow: string;
  readonly userRequest: string;
  readonly status?: EvidenceStatus;
  readonly createdAt?: string;
  readonly branch?: string | null;
  readonly commit?: string | null;
  readonly appUrl?: string | null;
  readonly executionPath: string;
  readonly commands?: readonly string[];
  readonly consoleErrorCount?: number;
  readonly serverErrorCount?: number;
  readonly networkFailureCount?: number;
  readonly screenshots?: readonly string[];
  readonly viewer?: string | null;
  readonly prUrl?: string | null;
  readonly prCommentUrl?: string | null;
  readonly driftNotes?: readonly string[];
  readonly environment?: EvidenceEnvironment;
  readonly artifacts?: readonly EvidenceArtifact[];
};
