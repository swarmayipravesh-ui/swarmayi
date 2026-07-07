'use client';

import { useState, useEffect } from 'react';
import { getEnrollments } from '@/lib/store';
import { getCurrentUser } from '@/lib/auth';
import styles from './page.module.css';

export default function ProfilePage() {
  const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);
  const [showCertificatePrint, setShowCertificatePrint] = useState(false);
  const [activePlans, setActivePlans] = useState<any[]>([]);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userInitial, setUserInitial] = useState('');

  useEffect(() => {
    const user = getCurrentUser();
    if (user) {
      setUserName(user.name);
      setUserEmail(user.email);
      setUserInitial(user.name.charAt(0).toUpperCase());
    }
    setActivePlans(getEnrollments());
  }, []);

  const certificates = [
    {
      id: 'CERT-2026-001',
      title: 'Visharad Alap & Raag Lakshana',
      level: 'Prathama (Part 1)',
      date: 'May 12, 2026',
      status: 'Issued',
    }
  ];

  const invoices = [
    {
      id: 'INV-2026-880',
      date: 'July 01, 2026',
      item: 'Hindustani Vocal — Enrolment Fee',
      amount: '₹5,999.00',
      status: 'Paid',
      tax: '₹1,079.82 (18% GST)',
      total: '₹5,999.00',
    },
    {
      id: 'INV-2026-412',
      date: 'June 01, 2026',
      item: 'AI Riyaz Coach — Monthly Subscription',
      amount: '₹999.00',
      status: 'Paid',
      tax: '₹179.82 (18% GST)',
      total: '₹999.00',
    }
  ];

  const handlePrintCertificate = () => {
    // Show certificate overlay full screen, trigger print, hide overlay
    setShowCertificatePrint(true);
    setTimeout(() => {
      window.print();
      setShowCertificatePrint(false);
    }, 500);
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  return (
    <div className={styles.profilePage}>
      <h1 className={styles.title}>Your Profile</h1>

      {/* User Card */}
      <div className={styles.userCard}>
        <div className={styles.avatar}>{userInitial}</div>
        <div className={styles.userInfo}>
          <h2 className={styles.userName}>{userName}</h2>
          <p className={styles.userEmail}>{userEmail}</p>
          <div className={styles.userBadges}>
            <span className={styles.levelBadge}>Visharad Path</span>
            <span className={styles.statusBadge}>Enrolled Jan 2026</span>
          </div>
        </div>
      </div>

      {/* Active Plans & Subscriptions */}
      <div className={styles.sectionCard} style={{ marginBottom: '24px' }}>
        <h3 className={styles.sectionTitle}>Active Subscriptions & Plans 📅</h3>
        {activePlans.length === 0 ? (
          <p style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)' }}>No active plans. Enroll in a class or course to activate your access.</p>
        ) : (
          <div className={styles.plansContainer}>
            {activePlans.map((plan, i) => (
              <div key={i} className={styles.planItem}>
                <div className={styles.planIcon}>🎶</div>
                <div className={styles.planText}>
                  <div className={styles.planName}>{plan.planLabel}</div>
                  <div className={styles.planDates}>
                    <span>Start: <strong>{new Date(plan.date).toLocaleDateString('en-IN')}</strong></span>
                    <span style={{ margin: '0 12px', color: 'var(--color-border)' }}>|</span>
                    <span>End: <strong>{new Date(new Date(plan.date).getTime() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN')}</strong></span>
                  </div>
                </div>
                <div className={styles.planStatus}>Active</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={styles.layoutGrid}>
        {/* Left: Certificates Section */}
        <div className={styles.sectionCard}>
          <h3 className={styles.sectionTitle}>Accredited Certificates</h3>
          <div className={styles.certList}>
            {certificates.map((cert) => (
              <div key={cert.id} className={styles.certItem}>
                <div className={styles.certIcon}>🏆</div>
                <div className={styles.certInfo}>
                  <h4 className={styles.certName}>{cert.title}</h4>
                  <p className={styles.certMeta}>Issued on {cert.date} • ID: {cert.id}</p>
                </div>
                <button onClick={handlePrintCertificate} className={styles.certBtn}>
                  Print / Save
                </button>
              </div>
            ))}
          </div>

          {/* Certificate Live Preview */}
          <div className={styles.certPreview}>
            <div className={styles.certFrame}>
              <div className={styles.certInner}>
                <img src="/swarmayi-logo.png" alt="Logo" className={styles.certLogo} />
                <h5 className={styles.certAcademy}>Swarmayi Music Academy</h5>
                <div className={styles.certTitleLine}>CERTIFICATE OF EXCELLENCE</div>
                <p className={styles.certText}>This is to certify that</p>
                <h6 className={styles.certStudent}>{userName || 'Student Name'}</h6>
                <p className={styles.certText}>has successfully completed the curriculum and examinations for</p>
                <div className={styles.certCourse}>Visharad Alap & Raag Lakshana</div>
                <p className={styles.certText}>under Hindustani Classical Vocal Department</p>
                <div className={styles.certFooter}>
                  <div className={styles.signBlock}>
                    <div className={styles.signature}>Pt. Pravesh Choudhary</div>
                    <div className={styles.signLabel}>Head Guru</div>
                  </div>
                  <div className={styles.signBlock}>
                    <div className={styles.signature}>Swarmayi Academy</div>
                    <div className={styles.signLabel}>Registrar Seal</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Invoices Section */}
        <div className={styles.sectionCard}>
          <h3 className={styles.sectionTitle}>Invoices & Billing</h3>
          <div className={styles.invoiceList}>
            {invoices.map((inv) => (
              <div key={inv.id} className={styles.invoiceItem}>
                <div className={styles.invoiceIcon}>🧾</div>
                <div className={styles.invoiceInfo}>
                  <div className={styles.invoiceHeaderRow}>
                    <span className={styles.invoiceId}>{inv.id}</span>
                    <span className={styles.invoiceStatusPaid}>{inv.status}</span>
                  </div>
                  <p className={styles.invoiceDesc}>{inv.item}</p>
                  <p className={styles.invoiceMeta}>{inv.date} • {inv.amount}</p>
                </div>
                <button onClick={() => setSelectedInvoice(inv)} className={styles.invoiceBtn}>
                  View
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Invoice Modal Overlay */}
      {selectedInvoice && (
        <div className={styles.modalOverlay}>
          <div className={styles.invoiceModal} id="printable-invoice">
            <div className={styles.modalHeader}>
              <div className={styles.modalLogoHeader}>
                <img src="/swarmayi-logo.png" alt="Logo" className={styles.modalLogo} />
                <div>
                  <h4 className={styles.modalAcademy}>Swarmayi Music Academy</h4>
                  <span className={styles.modalTagline}>Learn. Practice. Perform.</span>
                </div>
              </div>
              <div className={styles.modalCloseRow}>
                <button onClick={handlePrintInvoice} className={styles.modalPrintBtn}>🖨️ Print</button>
                <button onClick={() => setSelectedInvoice(null)} className={styles.modalCloseBtn}>✕</button>
              </div>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.billingRow}>
                <div>
                  <strong>Billed To:</strong>
                  <p>{userName}</p>
                  <p>{userEmail}</p>
                </div>
                <div className={styles.billingRight}>
                  <p><strong>Invoice ID:</strong> {selectedInvoice.id}</p>
                  <p><strong>Date:</strong> {selectedInvoice.date}</p>
                  <p><strong>Status:</strong> Paid</p>
                </div>
              </div>

              <table className={styles.invoiceTable}>
                <thead>
                  <tr>
                    <th>Item Description</th>
                    <th>Rate</th>
                    <th>Qty</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{selectedInvoice.item}</td>
                    <td>{selectedInvoice.amount}</td>
                    <td>1</td>
                    <td>{selectedInvoice.amount}</td>
                  </tr>
                </tbody>
              </table>

              <div className={styles.totalBlock}>
                <div className={styles.totalRow}>
                  <span>Subtotal:</span>
                  <span>{selectedInvoice.amount}</span>
                </div>
                <div className={styles.totalRow}>
                  <span>Tax (GST 18%):</span>
                  <span>{selectedInvoice.tax}</span>
                </div>
                <div className={`${styles.totalRow} ${styles.grandTotal}`}>
                  <span>Grand Total:</span>
                  <span>{selectedInvoice.total}</span>
                </div>
              </div>
            </div>

            <div className={styles.modalFooter}>
              Thank you for supporting Indian Classical Music. For support, email contact@swarmayi.com
            </div>
          </div>
        </div>
      )}

      {/* Certificate Print View Wrapper */}
      {showCertificatePrint && (
        <div className={styles.printCertificateOverlay}>
          <div className={styles.certFrame}>
            <div className={styles.certInner}>
              <img src="/swarmayi-logo.png" alt="Logo" className={styles.certLogo} />
              <h5 className={styles.certAcademy}>Swarmayi Music Academy</h5>
              <div className={styles.certTitleLine}>CERTIFICATE OF EXCELLENCE</div>
              <p className={styles.certText}>This is to certify that</p>
              <h6 className={styles.certStudent}>{userName}</h6>
              <p className={styles.certText}>has successfully completed the curriculum and examinations for</p>
              <div className={styles.certCourse}>Visharad Alap & Raag Lakshana</div>
              <p className={styles.certText}>under Hindustani Classical Vocal Department</p>
              <div className={styles.certFooter}>
                <div className={styles.signBlock}>
                  <div className={styles.signature}>Pt. Pravesh Choudhary</div>
                  <div className={styles.signLabel}>Head Guru</div>
                </div>
                <div className={styles.signBlock}>
                  <div className={styles.signature}>Swarmayi Academy</div>
                  <div className={styles.signLabel}>Registrar Seal</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
