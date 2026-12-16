import { SafePayCategory } from '../types';

export interface SampleScenario {
  id: string;
  label: string;
  category: string;
  message: string;
  claimed_org?: SafePayCategory;
}

export const SAMPLE_SCENARIOS: SampleScenario[] = [
  {
    id: 'electricity-disconnect',
    label: 'Electricity Disconnection SMS',
    category: 'Electricity Bill Scam',
    message:
      'Dear Consumer, your electricity connection will be disconnected tonight at 9:30 PM because your previous month bill update failed. Call our electricity officer immediately on 9876543210 or pay via https://bit.ly/ebill-urgent-pay to avoid power cut.',
    claimed_org: 'electricity_provider',
  },
  {
    id: 'traffic-challan',
    label: 'Fake Traffic eChallan SMS',
    category: 'Traffic Challan Scam',
    message:
      'NOTICE: Vehicle MH12AB1234 has a pending traffic challan of Rs 1500 under Lok Adalat. Pay today to avoid court summons: https://parivahan-challan-pay.xyz/settle',
    claimed_org: 'traffic_challan',
  },
  {
    id: 'refund-bait',
    label: 'Fake UPI Refund / Cashback Bait',
    category: 'Fake Refund',
    message:
      'Congratulations! Your UPI refund of Rs 2,450 is approved. Scan this QR code or approve the collect request and enter your UPI PIN within 10 minutes to receive the refund in your bank account.',
    claimed_org: 'banking',
  },
  {
    id: 'benign-reminder',
    label: 'Routine Bill Reminder (Low Indicators)',
    category: 'Low Indicators Example',
    message:
      'Reminder: Your monthly broadband invoice of Rs 799 is generated for December. Please pay via your preferred banking app before the 20th.',
  },
];

export interface SyntheticQRSample {
  id: string;
  label: string;
  description: string;
  payload: string;
  suggested_claim: 'receive_refund' | 'pay_bill' | 'send_money' | 'other_unsure';
}

export const SYNTHETIC_QR_SAMPLES: SyntheticQRSample[] = [
  {
    id: 'qr-refund-trap',
    label: 'Synthetic Refund-Trap QR',
    description: 'Message claims you will receive a ₹2,500 refund, but QR encodes a UPI payment request.',
    payload: 'upi://pay?pa=refunddesk-help@okicici&pn=Instant%20Refund%20Desk&am=2500&cu=INR&tn=Refund%20Verification',
    suggested_claim: 'receive_refund',
  },
  {
    id: 'qr-electricity-bill',
    label: 'Synthetic Disconnection QR',
    description: 'Unverified personal-looking VPA requesting ₹1,850 for urgent electricity reconnection.',
    payload: 'upi://pay?pa=officer9876@ybl&pn=Bijli%20Update&am=1850&cu=INR&tn=Disconnection%20Hold',
    suggested_claim: 'pay_bill',
  },
  {
    id: 'qr-non-payment-url',
    label: 'Non-Payment URL QR',
    description: 'QR contains an unknown external web URL rather than a UPI payment intent.',
    payload: 'https://bit.ly/claim-prize-2026',
    suggested_claim: 'other_unsure',
  },
];
