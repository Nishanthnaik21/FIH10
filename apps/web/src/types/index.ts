export type Role = 'admin' | 'ml_engineer' | 'fraud_analyst' | 'investigator' | 'viewer';

export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  avatar?: string;
  mfaEnabled: boolean;
}

export interface ConfigVersion {
  id: string;
  name: 'features' | 'model' | 'linkage' | 'apk' | 'app';
  version: number;
  status: 'draft' | 'active' | 'archived';
  content: string;
  updatedAt: string;
  updatedBy: string;
  changeReason?: string;
}

export interface AppConfig {
  riskLevels: { name: RiskLevel; min: number; max: number; color: string; action: string }[];
  aiEnabled: boolean;
  selfSignupEnabled: boolean;
  topN: number;
  graphNodeLimit: number;
  apkMaxSizeMb: number;
  apkAllowedTypes: string[];
}

export interface Dataset {
  id: string;
  name: string;
  type: 'D1' | 'D5' | 'S5' | 'RBIH' | 'Other';
  version: string;
  status: 'registered' | 'profiling' | 'profiled' | 'error';
  sampled: boolean;
  storagePath: string;
  notes?: string;
  lastProfiledAt?: string;
  createdAt: string;
}

export interface DatasetProfile {
  datasetId: string;
  tableShapes: { name: string; rows: number; columns: number }[];
  missingValues: { column: string; pct: number }[];
  uniqueAccounts: number;
  uniqueCustomers: number;
  labelDistribution: { label: string; count: number; pct: number }[];
  dateRange: { min: string; max: string };
  labeledTransactionCount: number;
  memoryMb: number;
}

export interface Job {
  id: string;
  type: 'profile' | 'features' | 'train' | 'score_batch' | 'apk_analyze' | 'linkage';
  status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  message?: string;
  startedAt: string;
  endedAt?: string;
  triggeredBy: string;
  refId?: string;
  refLabel?: string;
}

export interface ModelVersion {
  id: string;
  version: string;
  algorithm: string;
  datasetId: string;
  datasetName: string;
  status: 'candidate' | 'active' | 'archived';
  aucRoc: number;
  prAuc: number;
  recall1: number;
  recall05: number;
  precision1: number;
  precision05: number;
  createdBy: string;
  createdAt: string;
  featureVersion: string;
  configVersion: string;
  seed: number;
  featureCount: number;
}

export interface AccountScore {
  accountId: string;
  displayId: string;
  score: number;
  riskLevel: RiskLevel;
  modelVersion: string;
  scoredAt: string;
  combinedRisk?: number;
  campaignId?: string;
  ringFlag: boolean;
  caseStatus?: string;
  topReasons: ShapReason[];
}

export interface ShapReason {
  feature: string;
  value: number | string;
  shap: number;
  baseline?: number | string;
  direction: 'up' | 'down';
}

export interface ApkAnalysis {
  sha256: string;
  packageName: string;
  version: string;
  riskScore: number;
  riskLevel: RiskLevel;
  iocCount: number;
  campaignFingerprint: string;
  analyzedAt: string;
  status: 'queued' | 'analyzing' | 'completed' | 'failed';
  certificate: { subject: string; issuer: string; debugSigned: boolean; anomalies: string[] };
  permissions: { name: string; capability: string; dangerous: boolean }[];
  components: { name: string; type: string; exported: boolean }[];
  iocs: ApkIoc[];
  suspiciousStrings: string[];
  riskBreakdown: { rule: string; weight: number; evidence: string }[];
}

export interface ApkIoc {
  type: 'vpa' | 'ussd' | 'url' | 'bank_package' | 'telegram' | 'firebase' | 'c2' | 'sms_number';
  value: string;
  masked?: string;
}

export interface LinkageRun {
  id: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  modelVersion: string;
  configVersion: string;
  seed: number;
  accountsLinked: number;
  devices: number;
  campaigns: number;
  rings: number;
  createdAt: string;
  createdBy: string;
}

export interface LinkageMapping {
  accountId: string;
  displayId: string;
  deviceId: string;
  campaignId: string;
  apkSha256: string;
  muleScore: number;
  apkRisk: number;
  combinedRisk: number;
  ringId?: string;
  ringFlag: boolean;
}

export interface Ring {
  id: string;
  accounts: number;
  devices: number;
  campaignId: string;
  aggregateRisk: number;
  linkedApks: number;
  status: 'new' | 'under_review' | 'actioned';
  reason: string;
  sharedIocs: string[];
}

export interface CaseItem {
  id: string;
  title: string;
  status: 'open' | 'triage' | 'investigating' | 'escalated' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  assignee: string;
  entityType: 'account' | 'apk' | 'ring';
  entityId: string;
  slaDue: string;
  createdAt: string;
  updatedAt: string;
  tags: string[];
}

export interface CaseNote {
  id: string;
  caseId: string;
  author: string;
  body: string;
  createdAt: string;
}

export interface CaseEvent {
  id: string;
  caseId: string;
  at: string;
  actor: string;
  action: string;
}

export interface AuditLog {
  id: string;
  at: string;
  actor: string;
  actorRole: Role;
  action: string;
  entity: string;
  entityId: string;
  ip: string;
  before?: string;
  after?: string;
}
