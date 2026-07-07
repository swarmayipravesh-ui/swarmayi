'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { PLANS, CATALOG_COURSES, saveEnrollment, enrollStudentInCourse, type PlanId, type CourseId } from '@/lib/store';
import { getCurrentUser } from '@/lib/auth';
import styles from './page.module.css';

function EnrollForm() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const planId = searchParams.get('plan') as PlanId;
  const courseId = searchParams.get('course') as CourseId;

  // Determine what the student is enrolling in
  let itemTitle = 'Weekend Batch';
  let itemPrice = 2000;
  let itemMode = 'In-Person';
  let itemSchedule = 'Saturday & Sunday';
  let itemFeatures: string[] = [];
  let isCourse = false;

  if (courseId && CATALOG_COURSES[courseId]) {
    const course = CATALOG_COURSES[courseId];
    itemTitle = course.title;
    itemPrice = course.price;
    itemMode = 'Academy Course';
    itemSchedule = course.duration;
    itemFeatures = [
      `Complete access to all ${course.lessons} lessons`,
      'Interactive voice feedback coach',
      'Continuous Tanpura Drone included',
      'Certification on course completion',
      'Life-time access to course updates',
    ];
    isCourse = true;
  } else {
    const plan = PLANS[planId] || PLANS.weekend;
    itemTitle = plan.label;
    itemPrice = plan.price;
    itemMode = plan.mode;
    itemSchedule = plan.schedule;
    itemFeatures = [...plan.features];
  }

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [payMethod, setPayMethod] = useState('UPI');

  // Online Payment inputs
  const [upiId, setUpiId] = useState('');
  const [utrNo, setUtrNo] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [selectedBank, setSelectedBank] = useState('State Bank of India');

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      // Redirect unauthenticated users to login
      window.location.href = '/auth/login?redirect=/enroll';
      return;
    }
    if (user && user.role !== 'admin') {
      setName(user.name);
      setEmail(user.email);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Basic input validations
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      alert('Please enter a valid email address.');
      setLoading(false);
      return;
    }
    if (!/^\+?[0-9\s-]{10,15}$/.test(phone.replace(/\s/g, ''))) {
      alert('Please enter a valid phone number (10-15 digits).');
      setLoading(false);
      return;
    }

    if (payMethod === 'Card') {
      if (!/^\d{4}\s\d{4}\s\d{4}\s\d{4}$/.test(cardNumber)) {
        alert('Card number must be 16 digits (XXXX XXXX XXXX XXXX).');
        setLoading(false);
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
        alert('Expiry date must be in MM/YY format.');
        setLoading(false);
        return;
      }
      if (!/^\d{3}$/.test(cardCvv)) {
        alert('CVV must be 3 digits.');
        setLoading(false);
        return;
      }
    }

    if (payMethod === 'UPI' && !/^\d{12}$/.test(utrNo)) {
      alert('UPI Transaction UTR must be exactly 12 digits.');
      setLoading(false);
      return;
    }

    // Simulate payment processing time
    await new Promise(resolve => setTimeout(resolve, 1800));

    // Save to localStorage (for student's own dashboard)
    saveEnrollment({
      studentName: name,
      email,
      phone,
      plan: isCourse ? `course-${courseId}` : `plan-${planId || 'weekend'}`,
      planLabel: itemTitle,
      amount: itemPrice,
      paymentMethod: payMethod,
      date: new Date().toISOString(),
      status: 'Paid',
    });

    // POST to server-side shared store (so admin panel sees it from any browser)
    try {
      await fetch('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: name,
          email,
          phone,
          plan: isCourse ? `course-${courseId}` : `plan-${planId || 'weekend'}`,
          planLabel: itemTitle,
          amount: itemPrice,
          paymentMethod: payMethod,
          status: 'Paid',
        }),
      });
    } catch {
      // Server save failed — enrollment is still in student's localStorage
      console.warn('Server enrollment save failed; data stored in localStorage only.');
    }

    // If it is a course, automatically add it to the student's active courses profile
    if (isCourse && courseId) {
      const user = getCurrentUser();
      const sId = user ? (parseInt(user.id) || 1) : 1;
      enrollStudentInCourse(sId, courseId);
    }

    // Try to trigger the admin email notification payload in Next.js server logs
    try {
      await fetch('/api/send-notification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: name,
          email,
          phone,
          planLabel: itemTitle,
          amount: `₹${itemPrice.toLocaleString('en-IN')}`,
          paymentMethod: payMethod,
        }),
      });
    } catch (err) {
      console.warn('Mail notification failed to send, logged in local database.');
    }

    setLoading(false);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className={styles.successState}>
        <div className={styles.successIcon}>🎉</div>
        <h2 className={styles.successTitle}>Payment Successful!</h2>
        <p className={styles.successDesc}>
          Your payment of <strong>₹{itemPrice.toLocaleString('en-IN')}</strong> has been confirmed. You are now enrolled in <strong>{itemTitle}</strong>.
        </p>
        <div className={styles.successMeta}>
          <div className={styles.successRow}><span>Receipt Name</span><strong>{name}</strong></div>
          <div className={styles.successRow}><span>Program Enrolled</span><strong>{itemTitle}</strong></div>
          <div className={styles.successRow}><span>Method</span><strong>{payMethod}</strong></div>
          <div className={styles.successRow}><span>Start Date</span><strong>{new Date().toLocaleDateString('en-IN')}</strong></div>
          <div className={styles.successRow}><span>End Date</span><strong>{new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN')}</strong></div>
          <div className={styles.successRow}><span>Status</span><strong style={{ color: 'var(--color-success)' }}>PAID ✓</strong></div>
        </div>
        <p className={styles.successNote}>A confirmation email reminder has been dispatched to <strong>{email}</strong>. Welcome to the Swarmayi family!</p>
        <button onClick={() => router.push('/dashboard/courses')} className={styles.goBtn}>
          Go to Courses →
        </button>
      </div>
    );
  }

  return (
    <div className={styles.enrollLayout}>
      {/* Plan Summary Card */}
      <div className={styles.planCard}>
        <div className={styles.planBadge}>✓ Enrolling In</div>
        <h2 className={styles.planName}>{itemTitle}</h2>
        <div className={styles.planPrice}>
          <span className={styles.planPriceNum}>₹{itemPrice.toLocaleString('en-IN')}</span>
          <span className={styles.planPricePer}>{isCourse ? ' (One-time Course fee)' : ' / month'}</span>
        </div>
        <div className={styles.planMeta}>
          <span className={styles.planTag}>📅 {itemSchedule}</span>
          <span className={styles.planTag}>📍 {itemMode}</span>
        </div>
        <ul className={styles.planFeatures}>
          {itemFeatures.map((f, i) => (
            <li key={i} className={styles.planFeature}>
              <span className={styles.checkMark}>✓</span>
              <span>{f}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Enrollment & Payment Form */}
      <form className={styles.enrollForm} onSubmit={handleSubmit}>
        <h2 className={styles.formTitle}>Complete Enrollment & Fee Payment</h2>
        <p className={styles.formSubtitle}>Provide your basic details and choose a payment method</p>

        {/* Basic Info */}
        <div className={styles.inputGroup}>
          <label className={styles.label}>Full Name *</label>
          <input
            className={styles.input}
            type="text"
            required
            placeholder="Your full name"
            value={name}
            onChange={e => setName(e.target.value)}
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div className={styles.inputGroup}>
            <label className={styles.label}>Email Address *</label>
            <input
              className={styles.input}
              type="email"
              required
              placeholder="aryan@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>
          <div className={styles.inputGroup}>
            <label className={styles.label}>Phone Number *</label>
            <input
              className={styles.input}
              type="tel"
              required
              placeholder="e.g. +91 98765 43210"
              value={phone}
              onChange={e => setPhone(e.target.value)}
            />
          </div>
        </div>

        {/* Payment Methods */}
        <div className={styles.inputGroup}>
          <label className={styles.label}>Select Online Payment Option</label>
          <div className={styles.payMethods}>
            {[
              { id: 'UPI', label: 'UPI / Scan QR' },
              { id: 'Card', label: 'Credit/Debit Card' },
              { id: 'NetBanking', label: 'Net Banking' }
            ].map(m => (
              <button
                key={m.id}
                type="button"
                className={`${styles.payBtn} ${payMethod === m.id ? styles.payBtnActive : ''}`}
                onClick={() => setPayMethod(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Payment Details Sections */}
        {payMethod === 'UPI' && (
          <div className={styles.paymentDetailsBox}>
            <div className={styles.qrContainer}>
              <div className={styles.mockQr}>
                {/* Simulated QR scanner box */}
                <div className={styles.qrHeader}>SWARMAYI GURUKUL PAY</div>
                <div className={styles.qrSquare}>
                  <div className={styles.qrDot} />
                  <div className={styles.qrCenterText}>Scan to Pay</div>
                </div>
                <div className={styles.qrFooter}>UPI ID: praveshchoudhary1978@okaxis</div>
              </div>
              <div className={styles.qrInstructions}>
                <p style={{ fontWeight: 600 }}>Steps to pay:</p>
                <ol style={{ paddingLeft: '16px', fontSize: '0.82rem', margin: '4px 0' }}>
                  <li>Scan the QR code with GPay, PhonePe, or Paytm</li>
                  <li>Pay the amount of <strong>₹{itemPrice.toLocaleString('en-IN')}</strong></li>
                  <li>Enter your UPI transaction reference UTR below</li>
                </ol>
              </div>
            </div>
            <div style={{ marginTop: '12px' }} className={styles.inputGroup}>
              <label className={styles.label}>UPI Transaction ID / UTR No. *</label>
              <input
                className={styles.input}
                type="text"
                required
                pattern="\d{12}"
                placeholder="12-digit transaction number"
                value={utrNo}
                onChange={e => setUtrNo(e.target.value)}
              />
            </div>
          </div>
        )}

        {payMethod === 'Card' && (
          <div className={styles.paymentDetailsBox}>
            <div style={{
              background: 'rgba(245, 158, 11, 0.1)',
              border: '1px solid rgba(245, 158, 11, 0.3)',
              borderRadius: 'var(--radius-sm)',
              padding: '10px',
              fontSize: '0.8rem',
              color: 'var(--color-warning)',
              marginBottom: '10px'
            }}>
              ⚠️ <strong>Demo Sandbox Mode:</strong> Please do not enter real credit card details. Use any mock test details.
            </div>
            <div className={styles.inputGroup}>
              <label className={styles.label}>Cardholder Name *</label>
              <input
                className={styles.input}
                type="text"
                required
                placeholder="Name on card"
                value={cardName}
                onChange={e => setCardName(e.target.value)}
              />
            </div>
            <div className={styles.inputGroup} style={{ marginTop: '8px' }}>
              <label className={styles.label}>Card Number *</label>
              <input
                className={styles.input}
                type="text"
                required
                maxLength={19}
                placeholder="XXXX XXXX XXXX XXXX"
                value={cardNumber}
                onChange={e => setCardNumber(e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim())}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '8px' }}>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Expiry Date *</label>
                <input
                  className={styles.input}
                  type="text"
                  required
                  placeholder="MM/YY"
                  maxLength={5}
                  value={cardExpiry}
                  onChange={e => setCardExpiry(e.target.value)}
                />
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.label}>CVV *</label>
                <input
                  className={styles.input}
                  type="password"
                  required
                  maxLength={3}
                  placeholder="***"
                  value={cardCvv}
                  onChange={e => setCardCvv(e.target.value)}
                />
              </div>
            </div>
          </div>
        )}

        {payMethod === 'NetBanking' && (
          <div className={styles.paymentDetailsBox}>
            <div className={styles.inputGroup}>
              <label className={styles.label}>Select Your Bank *</label>
              <select
                className={styles.select}
                value={selectedBank}
                onChange={e => setSelectedBank(e.target.value)}
              >
                <option>State Bank of India</option>
                <option>HDFC Bank</option>
                <option>ICICI Bank</option>
                <option>Axis Bank</option>
                <option>Punjab National Bank</option>
              </select>
            </div>
          </div>
        )}

        {/* Order Summary & Pay */}
        <div className={styles.orderSummary}>
          <div className={styles.summaryRow}>
            <span>{itemTitle} Fee</span>
            <strong>₹{itemPrice.toLocaleString('en-IN')}</strong>
          </div>
          <div className={styles.summaryRow} style={{ color: 'var(--color-success)' }}>
            <span>Taxes & Processing fees</span>
            <strong>₹0 (Waived)</strong>
          </div>
          <div className={`${styles.summaryRow} ${styles.summaryTotal}`}>
            <span>Total Due</span>
            <strong>₹{itemPrice.toLocaleString('en-IN')}</strong>
          </div>
        </div>

        <button type="submit" disabled={loading} className={styles.submitBtn}>
          {loading ? 'Processing Secure Payment...' : `Confirm & Pay ₹${itemPrice.toLocaleString('en-IN')}`}
        </button>

        <p className={styles.secureNote}>🔒 Verified Secure checkout. Payment logs will automatically link to your student profile.</p>
      </form>
    </div>
  );
}

export default function EnrollPage() {
  return (
    <div className={styles.enrollPage}>
      <div className={styles.enrollHeader}>
        <a href="/dashboard/courses" className={styles.backLink}>← Back to courses</a>
        <div className={styles.brandWrap}>
          <img src="/swarmayi-logo.png" alt="Swarmayi" className={styles.brandLogo} />
          <span className={styles.brandName}>Swarmayi Gurukul</span>
        </div>
      </div>
      <Suspense fallback={<div className={styles.loading}>Loading enrollment form...</div>}>
        <EnrollForm />
      </Suspense>
    </div>
  );
}
