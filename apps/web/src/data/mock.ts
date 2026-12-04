import type { User, Dataset, DatasetProfile, ModelVersion, AccountScore, ApkAnalysis, LinkageRun, LinkageMapping, Ring, CaseItem, CaseNote, CaseEvent, AuditLog, Job } from '@/types';

export const mockUsers: User[] = [
  { id: 'u1', email: 'admin@muleguard.ai', name: 'Asha Menon', role: 'admin', mfaEnabled: false },
  { id: 'u2', email: 'ml@muleguard.ai', name: 'Ravi Iyer', role: 'ml_engineer', mfaEnabled: false },
  { id: 'u3', email: 'analyst@muleguard.ai', name: 'Priya Nair', role: 'fraud_analyst', mfaEnabled: false },
  { id: 'u4', email: 'investigator@muleguard.ai', name: 'Karan Singh', role: 'investigator', mfaEnabled: false },
  { id: 'u5', email: 'viewer@muleguard.ai', name: 'Meera Das', role: 'viewer', mfaEnabled: false },
];

export const mockDatasets: Dataset[] = [
  { id: 'ds-1', name: 'D1 Core Banking & Labels', type: 'D1', version: '2026.04.01', status: 'profiled', sampled: false, storagePath: 's3://muleguard/d1/core/', notes: 'Full production extract with labels', lastProfiledAt: '2026-11-28T09:12:00Z', createdAt: '2026-11-20T10:00:00Z' },
  { id: 'ds-2', name: 'D5 Lite Sample', type: 'D5', version: '2026.04.01-sample', status: 'profiled', sampled: true, storagePath: 's3://muleguard/d5/sample/', notes: '5% stratified sample for iteration', lastProfiledAt: '2026-11-27T14:30:00Z', createdAt: '2026-11-21T10:00:00Z' },
  { id: 'ds-3', name: 'S5 Scam Artefacts', type: 'S5', version: '2026.11.15', status: 'profiled', sampled: false, storagePath: 's3://muleguard/s5/apk-meta/', notes: 'APK metadata & IOC seeds', lastProfiledAt: '2026-11-29T08:00:00Z', createdAt: '2026-11-22T10:00:00Z' },
  { id: 'ds-4', name: 'RBIH-NFPC-Phase-2', type: 'RBIH', version: 'phase2-v1', status: 'registered', sampled: false, storagePath: 's3://muleguard/rbih/phase2/', notes: 'RBIH hackathon dataset', createdAt: '2026-12-01T10:00:00Z' },
];

export const mockProfiles: Record<string, DatasetProfile> = {
  'ds-1': {
    datasetId: 'ds-1',
    tableShapes: [
      { name: 'accounts', rows: 2840312, columns: 42 },
      { name: 'transactions', rows: 184203221, columns: 28 },
      { name: 'customers', rows: 2198440, columns: 31 },
      { name: 'labels', rows: 2840312, columns: 6 },
    ],
    missingValues: [
      { column: 'kyc_address_pincode', pct: 3.2 },
      { column: 'device_fingerprint', pct: 41.8 },
      { column: 'nominee_id', pct: 62.1 },
      { column: 'email', pct: 18.4 },
    ],
    uniqueAccounts: 2840312,
    uniqueCustomers: 2198440,
    labelDistribution: [
      { label: 'Non-mule (0)', count: 2826140, pct: 99.5 },
      { label: 'Mule (1)', count: 14172, pct: 0.5 },
    ],
    dateRange: { min: '2025-01-01', max: '2026-10-31' },
    labeledTransactionCount: 48220311,
    memoryMb: 18420,
  },
  'ds-2': {
    datasetId: 'ds-2',
    tableShapes: [
      { name: 'accounts', rows: 142016, columns: 42 },
      { name: 'transactions', rows: 9210161, columns: 28 },
      { name: 'customers', rows: 109922, columns: 31 },
      { name: 'labels', rows: 142016, columns: 6 },
    ],
    missingValues: [
      { column: 'kyc_address_pincode', pct: 3.1 },
      { column: 'device_fingerprint', pct: 41.5 },
    ],
    uniqueAccounts: 142016,
    uniqueCustomers: 109922,
    labelDistribution: [
      { label: 'Non-mule (0)', count: 141307, pct: 99.5 },
      { label: 'Mule (1)', count: 709, pct: 0.5 },
    ],
    dateRange: { min: '2025-01-01', max: '2026-10-31' },
    labeledTransactionCount: 2411015,
    memoryMb: 940,
  },
};

export const mockModels: ModelVersion[] = [
  { id: 'm-241', version: 'mule-v2.4.1', algorithm: 'Rank-avg Ensemble (LGBM+XGB+CatBoost)', datasetId: 'ds-2', datasetName: 'D5 Lite Sample', status: 'active', aucRoc: 0.9842, prAuc: 0.812, recall1: 0.781, recall05: 0.642, precision1: 0.694, precision05: 0.821, createdBy: 'Ravi Iyer', createdAt: '2026-11-28T11:20:00Z', featureVersion: 'fv-1.3', configVersion: 'model-v4', seed: 42, featureCount: 128 },
  { id: 'm-240', version: 'mule-v2.4.0', algorithm: 'LightGBM', datasetId: 'ds-2', datasetName: 'D5 Lite Sample', status: 'archived', aucRoc: 0.9791, prAuc: 0.788, recall1: 0.752, recall05: 0.611, precision1: 0.668, precision05: 0.798, createdBy: 'Ravi Iyer', createdAt: '2026-11-25T09:00:00Z', featureVersion: 'fv-1.2', configVersion: 'model-v3', seed: 42, featureCount: 121 },
  { id: 'm-239', version: 'mule-v2.3.9', algorithm: 'XGBoost', datasetId: 'ds-2', datasetName: 'D5 Lite Sample', status: 'archived', aucRoc: 0.9755, prAuc: 0.761, recall1: 0.734, recall05: 0.59, precision1: 0.651, precision05: 0.772, createdBy: 'Ravi Iyer', createdAt: '2026-11-20T09:00:00Z', featureVersion: 'fv-1.2', configVersion: 'model-v3', seed: 42, featureCount: 121 },
  { id: 'm-250', version: 'mule-v2.5.0-rc1', algorithm: 'Rank-avg Ensemble (LGBM+XGB+CatBoost)', datasetId: 'ds-1', datasetName: 'D1 Core Banking & Labels', status: 'candidate', aucRoc: 0.9861, prAuc: 0.829, recall1: 0.803, recall05: 0.668, precision1: 0.712, precision05: 0.836, createdBy: 'Ravi Iyer', createdAt: '2026-12-02T16:40:00Z', featureVersion: 'fv-1.3', configVersion: 'model-v4', seed: 42, featureCount: 128 },
];

const reasons = (a: [string, number, number | string, string][]): any => a.map(([feature, shap, value, dir]) => ({ feature, shap, value, direction: dir as 'up'|'down', baseline: 'pop. median' }));

export const mockAccounts: AccountScore[] = [
  { accountId: 'ACC-1002847193', displayId: 'ACC-1002847193', score: 96, riskLevel: 'Critical', modelVersion: 'mule-v2.4.1', scoredAt: '2026-12-04T08:12:00Z', combinedRisk: 98, campaignId: 'CMP-02', ringFlag: true, caseStatus: 'investigating', topReasons: reasons([['in_out_ratio_7d',0.31,0.98,'up'],['unique_creditors_30d',0.24,47,'up'],['night_txn_share_30d',0.18,0.62,'up'],['pass_through_score_7d',0.14,0.91,'up'],['account_age_days',-0.06,812,'down']]) },
  { accountId: 'ACC-1003392810', displayId: 'ACC-1003392810', score: 92, riskLevel: 'Critical', modelVersion: 'mule-v2.4.1', scoredAt: '2026-12-04T08:12:00Z', combinedRisk: 94, campaignId: 'CMP-02', ringFlag: true, caseStatus: 'open', topReasons: reasons([['pass_through_score_7d',0.29,0.95,'up'],['fan_in_30d',0.22,63,'up'],['burst_velocity_24h',0.17,18,'up'],['dormancy_days',0.11,42,'up'],['avg_txn_amt_30d',-0.04,12400,'down']]) },
  { accountId: 'ACC-1005529011', displayId: 'ACC-1005529011', score: 87, riskLevel: 'Critical', modelVersion: 'mule-v2.4.1', scoredAt: '2026-12-04T08:11:00Z', combinedRisk: 91, campaignId: 'CMP-01', ringFlag: true, caseStatus: 'triage', topReasons: reasons([['unique_creditors_30d',0.28,39,'up'],['circular_flow_score',0.19,0.71,'up'],['night_txn_share_30d',0.16,0.54,'up'],['fan_out_7d',0.12,22,'up'],['kyc_completeness',-0.05,0.9,'down']]) },
  { accountId: 'ACC-1007712044', displayId: 'ACC-1007712044', score: 78, riskLevel: 'Critical', modelVersion: 'mule-v2.4.1', scoredAt: '2026-12-04T08:10:00Z', combinedRisk: 78, campaignId: 'CMP-03', ringFlag: false, topReasons: reasons([['in_out_ratio_7d',0.21,0.93,'up'],['burst_velocity_24h',0.18,14,'up'],['new_device_count_30d',0.11,3,'up'],['avg_balance_30d',-0.08,4200,'down'],['account_age_days',-0.05,120,'down']]) },
  { accountId: 'ACC-1008823451', displayId: 'ACC-1008823451', score: 71, riskLevel: 'High', modelVersion: 'mule-v2.4.1', scoredAt: '2026-12-04T07:58:00Z', combinedRisk: 76, campaignId: 'CMP-01', ringFlag: true, caseStatus: 'open', topReasons: reasons([['fan_in_30d',0.2,28,'up'],['pass_through_score_7d',0.17,0.82,'up'],['night_txn_share_30d',0.1,0.41,'up'],['unique_debitors_7d',0.09,12,'up'],['salary_credit_flag',-0.07,1,'down']]) },
  { accountId: 'ACC-1009931208', displayId: 'ACC-1009931208', score: 64, riskLevel: 'High', modelVersion: 'mule-v2.4.1', scoredAt: '2026-12-04T07:55:00Z', combinedRisk: 64, ringFlag: false, topReasons: reasons([['burst_velocity_24h',0.16,9,'up'],['in_out_ratio_7d',0.13,0.86,'up'],['dormancy_days',0.1,31,'up'],['weekend_txn_share',0.06,0.38,'up'],['account_age_days',-0.09,1440,'down']]) },
  { accountId: 'ACC-1010029384', displayId: 'ACC-1010029384', score: 58, riskLevel: 'High', modelVersion: 'mule-v2.4.1', scoredAt: '2026-12-04T07:50:00Z', combinedRisk: 58, ringFlag: false, topReasons: reasons([['unique_creditors_30d',0.14,18,'up'],['fan_out_7d',0.12,11,'up'],['night_txn_share_30d',0.09,0.33,'up'],['avg_txn_amt_30d',0.05,8200,'up'],['kyc_completeness',-0.08,0.95,'down']]) },
  { accountId: 'ACC-1011182736', displayId: 'ACC-1011182736', score: 43, riskLevel: 'Medium', modelVersion: 'mule-v2.4.1', scoredAt: '2026-12-04T07:40:00Z', combinedRisk: 43, ringFlag: false, topReasons: reasons([['burst_velocity_24h',0.1,5,'up'],['in_out_ratio_7d',0.08,0.72,'up'],['dormancy_days',0.06,12,'up'],['account_age_days',-0.11,2200,'down'],['salary_credit_flag',-0.07,1,'down']]) },
  { accountId: 'ACC-1012293847', displayId: 'ACC-1012293847', score: 31, riskLevel: 'Medium', modelVersion: 'mule-v2.4.1', scoredAt: '2026-12-04T07:30:00Z', combinedRisk: 31, ringFlag: false, topReasons: reasons([['unique_creditors_30d',0.07,9,'up'],['night_txn_share_30d',0.05,0.18,'up'],['account_age_days',-0.12,3100,'down'],['avg_balance_30d',-0.06,28000,'down'],['kyc_completeness',-0.05,1.0,'down']]) },
  { accountId: 'ACC-1013304958', displayId: 'ACC-1013304958', score: 12, riskLevel: 'Low', modelVersion: 'mule-v2.4.1', scoredAt: '2026-12-04T07:20:00Z', combinedRisk: 12, ringFlag: false, topReasons: reasons([['salary_credit_flag',-0.14,1,'down'],['account_age_days',-0.12,4200,'down'],['in_out_ratio_7d',0.03,0.41,'up'],['kyc_completeness',-0.08,1.0,'down'],['avg_balance_30d',-0.05,54000,'down']]) },
  { accountId: 'ACC-1014415069', displayId: 'ACC-1014415069', score: 8, riskLevel: 'Low', modelVersion: 'mule-v2.4.1', scoredAt: '2026-12-04T07:10:00Z', combinedRisk: 8, ringFlag: false, topReasons: reasons([['account_age_days',-0.15,5100,'down'],['salary_credit_flag',-0.12,1,'down'],['in_out_ratio_7d',0.02,0.35,'up'],['fan_in_30d',0.01,2,'up'],['kyc_completeness',-0.08,1.0,'down']]) },
  { accountId: 'ACC-1015526170', displayId: 'ACC-1015526170', score: 55, riskLevel: 'High', modelVersion: 'mule-v2.4.1', scoredAt: '2026-12-04T06:55:00Z', combinedRisk: 61, campaignId: 'CMP-03', ringFlag: false, topReasons: reasons([['fan_out_7d',0.15,14,'up'],['unique_creditors_30d',0.11,16,'up'],['night_txn_share_30d',0.08,0.29,'up'],['pass_through_score_7d',0.07,0.61,'up'],['account_age_days',-0.06,640,'down']]) },
];

export const mockApks: ApkAnalysis[] = [
  { sha256: 'a3f1c9d8e7b6a5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b7c6d5e4f3a2b1c', packageName: 'com.upi.helper.secure', version: '2.3.1', riskScore: 94, riskLevel: 'Critical', iocCount: 18, campaignFingerprint: 'cfp-9a22', analyzedAt: '2026-12-04T06:20:00Z', status: 'completed', certificate: { subject: 'CN=Android Debug, O=Android', issuer: 'CN=Android Debug, O=Android', debugSigned: true, anomalies: ['Debug certificate', 'Self-signed'] }, permissions: [{ name: 'RECEIVE_SMS', capability: 'SMS', dangerous: true },{name:'READ_SMS',capability:'SMS',dangerous:true},{name:'BIND_ACCESSIBILITY_SERVICE',capability:'Accessibility',dangerous:true},{name:'SYSTEM_ALERT_WINDOW',capability:'Overlay',dangerous:true},{name:'BIND_DEVICE_ADMIN',capability:'Device Admin',dangerous:true},{name:'BIND_NOTIFICATION_LISTENER_SERVICE',capability:'Notification Listener',dangerous:true},{name:'CALL_PHONE',capability:'USSD/Call',dangerous:true},{name:'QUERY_ALL_PACKAGES',capability:'Query All Packages',dangerous:true}], components: [{name:'MainActivity',type:'activity',exported:true},{name:'SmsReceiver',type:'receiver',exported:true},{name:'AccService',type:'service',exported:false},{name:'OverlayService',type:'service',exported:false}], iocs: [{type:'vpa',value:'refund.help@okaxis'},{type:'ussd',value:'*99#'},{type:'url',value:'https://secure-upi-kyc.example.net/login'},{type:'bank_package',value:'com.sbi.upi'},{type:'bank_package',value:'com.phonepe.app'},{type:'telegram',value:'bot:72••••91:AAH••••xQ'},{type:'firebase',value:'https://mule-c2-9a22.firebaseio.com'},{type:'c2',value:'185.220.101.44'},{type:'sms_number',value:'+91-98•••12034'}], suspiciousStrings: ['Enter UPI PIN','OTP','screen capture','AccessibilityService','sendTextMessage'], riskBreakdown: [{rule:'Accessibility service declared',weight:20,evidence:'AccService binds BIND_ACCESSIBILITY_SERVICE'},{rule:'Overlay permission',weight:10,evidence:'SYSTEM_ALERT_WINDOW requested'},{rule:'SMS interception',weight:15,evidence:'RECEIVE_SMS + READ_SMS'},{rule:'Telegram C2 indicator',weight:15,evidence:'Bot token pattern found'},{rule:'Bank target package query',weight:10,evidence:'com.sbi.upi, com.phonepe.app'},{rule:'Phishing URL',weight:12,evidence:'secure-upi-kyc.example.net'},{rule:'Debug certificate',weight:12,evidence:'CN=Android Debug'}] },
  { sha256: 'b7e2d1c0a9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0e9d8c7b6a5f4e3d', packageName: 'in.bank.kYC.update', version: '1.0.4', riskScore: 88, riskLevel: 'Critical', iocCount: 14, campaignFingerprint: 'cfp-9a22', analyzedAt: '2026-12-03T18:10:00Z', status: 'completed', certificate: { subject: 'CN=KYC Update', issuer: 'CN=KYC Update', debugSigned: false, anomalies: ['Self-signed', 'Short validity'] }, permissions: [{name:'RECEIVE_SMS',capability:'SMS',dangerous:true},{name:'READ_SMS',capability:'SMS',dangerous:true},{name:'BIND_ACCESSIBILITY_SERVICE',capability:'Accessibility',dangerous:true},{name:'SYSTEM_ALERT_WINDOW',capability:'Overlay',dangerous:true},{name:'CALL_PHONE',capability:'USSD/Call',dangerous:true}], components: [{name:'Main',type:'activity',exported:true},{name:'SmsR',type:'receiver',exported:true}], iocs: [{type:'vpa',value:'kyc.refund@ybl'},{type:'url',value:'https://kyc-update.example.org/verify'},{type:'telegram',value:'channel:@••••support'},{type:'c2',value:'91.215.85.22'},{type:'sms_number',value:'+91-70•••88321'}], suspiciousStrings: ['KYC expired','UPI PIN','block account'], riskBreakdown: [{rule:'Accessibility service declared',weight:20,evidence:'BIND_ACCESSIBILITY_SERVICE'},{rule:'SMS interception',weight:15,evidence:'RECEIVE_SMS + READ_SMS'},{rule:'Phishing URL',weight:12,evidence:'kyc-update.example.org'},{rule:'Telegram C2 indicator',weight:15,evidence:'channel reference'},{rule:'Self-signed cert anomaly',weight:8,evidence:'Short validity / self-signed'},{rule:'Overlay permission',weight:10,evidence:'SYSTEM_ALERT_WINDOW'},{rule:'USSD/Call abuse',weight:8,evidence:'CALL_PHONE'}] },
  { sha256: 'c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d', packageName: 'com.reward.cashback.free', version: '3.0.0', riskScore: 61, riskLevel: 'High', iocCount: 7, campaignFingerprint: 'cfp-31b7', analyzedAt: '2026-12-02T11:45:00Z', status: 'completed', certificate: { subject: 'CN=Reward Dev', issuer: 'CN=Reward Dev', debugSigned: false, anomalies: ['Self-signed'] }, permissions: [{name:'RECEIVE_SMS',capability:'SMS',dangerous:true},{name:'READ_SMS',capability:'SMS',dangerous:true},{name:'INTERNET',capability:'Network',dangerous:false}], components: [{name:'RewardActivity',type:'activity',exported:true},{name:'SmsForwarder',type:'receiver',exported:true}], iocs: [{type:'vpa',value:'cashback.claim@paytm'},{type:'url',value:'https://free-cashback.example.com/claim'},{type:'firebase',value:'https://reward-c2.firebaseio.com'}], suspiciousStrings: ['cashback','claim now','OTP'], riskBreakdown: [{rule:'SMS interception',weight:15,evidence:'RECEIVE_SMS + READ_SMS'},{rule:'Phishing URL',weight:12,evidence:'free-cashback.example.com'},{rule:'Firebase endpoint',weight:10,evidence:'firebaseio.com endpoint'},{rule:'Self-signed cert anomaly',weight:8,evidence:'Self-signed'},{rule:'Suspicious strings',weight:6,evidence:'OTP/cashback keywords'},{rule:'Exported receiver',weight:10,evidence:'SmsForwarder exported'}] },
  { sha256: 'd1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e', packageName: 'com.loan.instant.approval', version: '1.2.0', riskScore: 42, riskLevel: 'Medium', iocCount: 4, campaignFingerprint: 'cfp-77c1', analyzedAt: '2026-12-01T09:30:00Z', status: 'completed', certificate: { subject: 'CN=Instant Loan', issuer: 'CN=Instant Loan', debugSigned: false, anomalies: [] }, permissions: [{name:'READ_CONTACTS',capability:'Contacts',dangerous:true},{name:'INTERNET',capability:'Network',dangerous:false}], components: [{name:'MainActivity',type:'activity',exported:true}], iocs: [{type:'url',value:'https://instant-loan.example.in/apply'},{type:'c2',value:'api.instant-loan.example.in'}], suspiciousStrings: ['instant approval','Aadhaar'], riskBreakdown: [{rule:'Phishing URL',weight:12,evidence:'instant-loan.example.in'},{rule:'C2 domain',weight:10,evidence:'api.instant-loan.example.in'},{rule:'Suspicious strings',weight:6,evidence:'Aadhaar/loan keywords'},{rule:'Contact access',weight:8,evidence:'READ_CONTACTS'},{rule:'Exported component',weight:6,evidence:'MainActivity exported'}] },
];

export const mockLinkageRuns: LinkageRun[] = [
  { id: 'lr-12', status: 'completed', modelVersion: 'mule-v2.4.1', configVersion: 'linkage-v3', seed: 42, accountsLinked: 38, devices: 14, campaigns: 3, rings: 3, createdAt: '2026-12-04T08:30:00Z', createdBy: 'Ravi Iyer' },
  { id: 'lr-11', status: 'completed', modelVersion: 'mule-v2.4.1', configVersion: 'linkage-v2', seed: 42, accountsLinked: 24, devices: 9, campaigns: 2, rings: 2, createdAt: '2026-12-02T10:15:00Z', createdBy: 'Ravi Iyer' },
];

export const mockMappings: LinkageMapping[] = [
  { accountId: 'ACC-1002847193', displayId: 'ACC-1002847193', deviceId: 'DEV-001', campaignId: 'CMP-02', apkSha256: mockApks[0].sha256, muleScore: 96, apkRisk: 94, combinedRisk: 98, ringId: 'RING-01', ringFlag: true },
  { accountId: 'ACC-1003392810', displayId: 'ACC-1003392810', deviceId: 'DEV-001', campaignId: 'CMP-02', apkSha256: mockApks[0].sha256, muleScore: 92, apkRisk: 94, combinedRisk: 94, ringId: 'RING-01', ringFlag: true },
  { accountId: 'ACC-1005529011', displayId: 'ACC-1005529011', deviceId: 'DEV-004', campaignId: 'CMP-01', apkSha256: mockApks[1].sha256, muleScore: 87, apkRisk: 88, combinedRisk: 91, ringId: 'RING-02', ringFlag: true },
  { accountId: 'ACC-1008823451', displayId: 'ACC-1008823451', deviceId: 'DEV-004', campaignId: 'CMP-01', apkSha256: mockApks[1].sha256, muleScore: 71, apkRisk: 88, combinedRisk: 76, ringId: 'RING-02', ringFlag: true },
  { accountId: 'ACC-1015526170', displayId: 'ACC-1015526170', deviceId: 'DEV-009', campaignId: 'CMP-03', apkSha256: mockApks[2].sha256, muleScore: 55, apkRisk: 61, combinedRisk: 61, ringId: 'RING-03', ringFlag: true },
  { accountId: 'ACC-1007712044', displayId: 'ACC-1007712044', deviceId: 'DEV-010', campaignId: 'CMP-03', apkSha256: mockApks[2].sha256, muleScore: 78, apkRisk: 61, combinedRisk: 78, ringFlag: false },
];

export const mockRings: Ring[] = [
  { id: 'RING-01', accounts: 8, devices: 3, campaignId: 'CMP-02', aggregateRisk: 93, linkedApks: 2, status: 'under_review', reason: 'Shared campaign CMP-02 + shared device DEV-001 + 2+ high-risk accounts (mule_score >= 75) with common Telegram IOC', sharedIocs: ['refund.help@okaxis', 'https://secure-upi-kyc.example.net/login', 'bot:72••••91:AAH••••xQ'] },
  { id: 'RING-02', accounts: 5, devices: 2, campaignId: 'CMP-01', aggregateRisk: 84, linkedApks: 1, status: 'new', reason: 'Shared campaign CMP-01 + shared device DEV-004 + common phishing URL and SMS sender', sharedIocs: ['kyc.refund@ybl', 'https://kyc-update.example.org/verify', '+91-70•••88321'] },
  { id: 'RING-03', accounts: 4, devices: 2, campaignId: 'CMP-03', aggregateRisk: 67, linkedApks: 1, status: 'new', reason: 'Shared campaign CMP-03 + APK risk boost applied + 3 accounts above threshold', sharedIocs: ['cashback.claim@paytm', 'https://free-cashback.example.com/claim'] },
];

export const mockCases: CaseItem[] = [
  { id: 'CASE-1042', title: 'Critical mule ring linked to CMP-02 KYC phishing', status: 'investigating', priority: 'critical', assignee: 'Karan Singh', entityType: 'ring', entityId: 'RING-01', slaDue: '2026-12-05T18:00:00Z', createdAt: '2026-12-04T09:00:00Z', updatedAt: '2026-12-04T10:30:00Z', tags: ['ring', 'kyc-phish', 'urgent'] },
  { id: 'CASE-1041', title: 'High-risk account ACC-1005529011 rapid pass-through', status: 'triage', priority: 'high', assignee: 'Priya Nair', entityType: 'account', entityId: 'ACC-1005529011', slaDue: '2026-12-06T18:00:00Z', createdAt: '2026-12-04T08:40:00Z', updatedAt: '2026-12-04T09:10:00Z', tags: ['pass-through'] },
  { id: 'CASE-1039', title: 'APK com.upi.helper.secure – Telegram C2', status: 'open', priority: 'critical', assignee: 'Karan Singh', entityType: 'apk', entityId: mockApks[0].sha256, slaDue: '2026-12-05T12:00:00Z', createdAt: '2026-12-04T06:45:00Z', updatedAt: '2026-12-04T06:45:00Z', tags: ['apk', 'telegram-c2'] },
  { id: 'CASE-1035', title: 'Account ACC-1008823451 linked to CMP-01', status: 'open', priority: 'high', assignee: 'Priya Nair', entityType: 'account', entityId: 'ACC-1008823451', slaDue: '2026-12-07T18:00:00Z', createdAt: '2026-12-03T14:20:00Z', updatedAt: '2026-12-03T14:20:00Z', tags: ['linkage'] },
  { id: 'CASE-1028', title: 'False-positive review ACC-1009931208', status: 'closed', priority: 'medium', assignee: 'Priya Nair', entityType: 'account', entityId: 'ACC-1009931208', slaDue: '2026-12-02T18:00:00Z', createdAt: '2026-12-01T11:00:00Z', updatedAt: '2026-12-02T16:00:00Z', tags: ['review'] },
  { id: 'CASE-1022', title: 'Reward cashback APK campaign CMP-03', status: 'escalated', priority: 'high', assignee: 'Karan Singh', entityType: 'ring', entityId: 'RING-03', slaDue: '2026-12-04T18:00:00Z', createdAt: '2026-12-01T09:00:00Z', updatedAt: '2026-12-03T10:00:00Z', tags: ['cashback', 'campaign'] },
];

export const mockCaseNotes: CaseNote[] = [
  { id: 'cn-1', caseId: 'CASE-1042', author: 'Karan Singh', body: 'Cluster shows 8 accounts receiving credits within 10 minutes of the same phishing URL click window. Escalating to L2.', createdAt: '2026-12-04T10:15:00Z' },
  { id: 'cn-2', caseId: 'CASE-1042', author: 'Priya Nair', body: 'SHAP confirms pass-through and night-time fan-in as dominant drivers. No salary credits observed.', createdAt: '2026-12-04T10:30:00Z' },
];

export const mockCaseEvents: CaseEvent[] = [
  { id: 'ce-1', caseId: 'CASE-1042', at: '2026-12-04T09:00:00Z', actor: 'Priya Nair', action: 'Case created from RING-01' },
  { id: 'ce-2', caseId: 'CASE-1042', at: '2026-12-04T09:10:00Z', actor: 'System', action: 'Evidence snapshot attached (scores, SHAP, graph)' },
  { id: 'ce-3', caseId: 'CASE-1042', at: '2026-12-04T09:30:00Z', actor: 'Asha Menon', action: 'Assigned to Karan Singh' },
  { id: 'ce-4', caseId: 'CASE-1042', at: '2026-12-04T10:00:00Z', actor: 'Karan Singh', action: 'Status changed to investigating' },
];

export const seedAudit: AuditLog[] = [
  { id: 'a1', at: '2026-12-04T08:35:00Z', actor: 'Ravi Iyer', actorRole: 'ml_engineer', action: 'MODEL_PROMOTED', entity: 'model_version', entityId: 'mule-v2.4.1', ip: '10.0.0.21', before: 'candidate', after: 'active' },
  { id: 'a2', at: '2026-12-04T08:30:00Z', actor: 'Ravi Iyer', actorRole: 'ml_engineer', action: 'LINKAGE_RUN_STARTED', entity: 'linkage_run', entityId: 'lr-12', ip: '10.0.0.21' },
  { id: 'a3', at: '2026-12-04T07:50:00Z', actor: 'Asha Menon', actorRole: 'admin', action: 'CONFIG_ACTIVATED', entity: 'config', entityId: 'linkage-v3', ip: '10.0.0.12', before: 'linkage-v2', after: 'linkage-v3' },
  { id: 'a4', at: '2026-12-03T16:20:00Z', actor: 'Priya Nair', actorRole: 'fraud_analyst', action: 'CASE_CREATED', entity: 'case', entityId: 'CASE-1035', ip: '10.0.0.45' },
  { id: 'a5', at: '2026-12-03T14:00:00Z', actor: 'Asha Menon', actorRole: 'admin', action: 'USER_INVITED', entity: 'user', entityId: 'investigator@muleguard.ai', ip: '10.0.0.12' },
  { id: 'a6', at: '2026-12-02T16:40:00Z', actor: 'Ravi Iyer', actorRole: 'ml_engineer', action: 'TRAINING_COMPLETED', entity: 'model_version', entityId: 'mule-v2.5.0-rc1', ip: '10.0.0.21' },
  { id: 'a7', at: '2026-12-02T11:45:00Z', actor: 'Priya Nair', actorRole: 'fraud_analyst', action: 'APK_ANALYZED', entity: 'apk', entityId: 'c9d0e1f2a3b4...', ip: '10.0.0.45' },
  { id: 'a8', at: '2026-12-01T09:00:00Z', actor: 'Asha Menon', actorRole: 'admin', action: 'SERVICE_URL_UPDATED', entity: 'settings', entityId: 'python_service', ip: '10.0.0.12' },
];

export const mockJobs: Job[] = [
  { id: 'job-91', type: 'linkage', status: 'completed', progress: 100, message: 'Linkage run lr-12 completed', startedAt: '2026-12-04T08:30:00Z', endedAt: '2026-12-04T08:33:10Z', triggeredBy: 'Ravi Iyer', refId: 'lr-12', refLabel: 'lr-12' },
  { id: 'job-90', type: 'score_batch', status: 'completed', progress: 100, message: 'Scored 1240 accounts', startedAt: '2026-12-04T07:50:00Z', endedAt: '2026-12-04T07:58:22Z', triggeredBy: 'Priya Nair', refId: 'batch-22', refLabel: 'batch-22.csv' },
  { id: 'job-89', type: 'apk_analyze', status: 'completed', progress: 100, message: 'Static analysis complete', startedAt: '2026-12-04T06:19:00Z', endedAt: '2026-12-04T06:20:10Z', triggeredBy: 'Priya Nair', refId: mockApks[0].sha256, refLabel: 'com.upi.helper.secure' },
  { id: 'job-88', type: 'train', status: 'completed', progress: 100, message: 'mule-v2.5.0-rc1 training finished', startedAt: '2026-12-02T15:00:00Z', endedAt: '2026-12-02T16:40:00Z', triggeredBy: 'Ravi Iyer', refId: 'm-250', refLabel: 'mule-v2.5.0-rc1' },
  { id: 'job-87', type: 'features', status: 'completed', progress: 100, message: 'Feature run fv-1.3 on D5', startedAt: '2026-12-02T13:00:00Z', endedAt: '2026-12-02T13:42:00Z', triggeredBy: 'Ravi Iyer', refId: 'fr-13', refLabel: 'fv-1.3 / D5' },
];
