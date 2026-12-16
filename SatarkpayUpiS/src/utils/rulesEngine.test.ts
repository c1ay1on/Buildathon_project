import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeQrPayload,
  analyzeTextContent,
  analyzeUpiSubmission,
  maskVpa,
  validateUpiIdFormat,
} from './rulesEngine';

test('detects electricity disconnection urgency and shortened URL without double counting urgency', () => {
  const result = analyzeTextContent(
    'Dear Consumer, your electricity connection will be disconnected tonight at 9:30 PM. Call officer on 9876543210 or pay via https://bit.ly/ebill-urgent'
  );
  assert.equal(result.status, 'completed');
  assert.ok(result.risk_score !== null && result.risk_score >= 70);
  assert.equal(result.risk_level, 'HIGH');
  assert.equal(result.suggested_safepay_category, 'electricity_provider');
  assert.ok(result.red_flags.some((f) => f.rule_id === 'URGENT_THREAT'));
  assert.ok(result.red_flags.some((f) => f.rule_id === 'SUSPICIOUS_URL'));
  assert.ok(result.explanation.hi.length > 10);
  assert.ok(result.recommended_action.hi.length > 10);
});

test('flags OTP/UPI PIN credential requests as high severity', () => {
  const result = analyzeTextContent('Please share your UPI PIN and OTP to receive your Rs 1500 cashback.');
  assert.ok(result.red_flags.some((f) => f.rule_id === 'CREDENTIAL_REQUEST'));
  assert.ok(result.risk_score !== null && result.risk_score >= 35);
});

test('benign bill reminder stays in LOW band and never claims guaranteed safety', () => {
  const result = analyzeTextContent(
    'Reminder: Your monthly broadband invoice of Rs 799 is generated for December. Please pay via your preferred banking app before the 20th.'
  );
  assert.equal(result.risk_level, 'LOW');
  assert.ok(result.risk_score !== null && result.risk_score < 30);
  assert.ok(result.explanation.en.toLowerCase().includes('does not guarantee'));
});

test('QR refund contradiction detects PAYMENT_REQUEST vs receive_refund claim', () => {
  const qr = analyzeQrPayload(
    'upi://pay?pa=refunddesk-help@okicici&pn=Instant%20Refund&am=2500&cu=INR',
    'receive_refund'
  );
  assert.equal(qr.decode_status, 'decoded');
  assert.equal(qr.payload_type, 'upi_payment');
  assert.equal(qr.direction, 'PAYMENT_REQUEST');
  assert.equal(qr.claim_mismatch, true);
  assert.equal(qr.masked_vpa, 'ref***lp@okicici');
  assert.equal(qr.analysis.risk_level, 'HIGH');
  assert.ok(qr.analysis.red_flags.some((f) => f.rule_id === 'QR_REFUND_CONTRADICTION'));
});

test('QR unknown/non-UPI payload returns UNKNOWN direction and does not guess', () => {
  const qr = analyzeQrPayload('HELLO-WORLD-PLAIN-TEXT-1234', 'receive_refund');
  assert.equal(qr.decode_status, 'decoded');
  assert.equal(qr.direction, 'UNKNOWN');
  assert.equal(qr.claim_mismatch, null);
  assert.equal(qr.analysis.risk_level, 'UNKNOWN');
});

test('UPI validation and masking work accurately', () => {
  assert.equal(validateUpiIdFormat('merchant@okaxis'), true);
  assert.equal(validateUpiIdFormat('not-a-upi'), false);
  assert.equal(maskVpa('refunddesk-help@okicici'), 'ref***lp@okicici');

  const upiResult = analyzeUpiSubmission({
    upi_id: '9876543210@ybl',
    amount: '1500',
    note: 'electricity bill urgent',
    claimed_organisation: 'Electricity Provider',
  });
  assert.equal(upiResult.status, 'completed');
  assert.ok(upiResult.red_flags.some((f) => f.rule_id === 'ORG_PERSONAL_VPA_MISMATCH'));
});
