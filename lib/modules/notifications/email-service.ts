export type EmailRecord = {
  id: string;
  to: string;
  subject: string;
  body: string;
  status: "queued" | "sent" | "failed";
  sentAt?: string;
  createdAt: string;
  reportId?: string;
  patientId?: string;
};

const emailLog: EmailRecord[] = [];

export function sendReportEmail(input: {
  to: string;
  patientName: string;
  reportId: string;
  patientId: string;
  labName?: string;
}): EmailRecord {
  const lab = input.labName ?? "SmartLab Pro Clinical Laboratory";
  const viewUrl = `https://smartlabpro.health/reports/${input.reportId}`;

  const body = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:0;font-family:Arial,Helvetica,sans-serif;background:#f4f6f8;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;">
    <tr>
      <td style="background:#4f46e5;padding:24px 32px;">
        <h1 style="margin:0;color:#ffffff;font-size:20px;font-weight:700;">${lab}</h1>
        <p style="margin:4px 0 0;color:rgba(255,255,255,0.8);font-size:13px;">123 Healthcare Avenue, Medical District | CLIA#: 99D2167890</p>
      </td>
    </tr>
    <tr>
      <td style="padding:32px;">
        <p style="margin:0 0 16px;font-size:15px;color:#1a1a1a;">Dear <strong>${input.patientName}</strong>,</p>
        <p style="margin:0 0 16px;font-size:15px;color:#333;">Your laboratory test results are now available. You can review your report using the secure link below.</p>
        <table cellpadding="0" cellspacing="0" style="margin:24px 0;">
          <tr>
            <td style="background:#4f46e5;border-radius:6px;padding:12px 28px;">
              <a href="${viewUrl}" style="color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;">View Your Results</a>
            </td>
          </tr>
        </table>
        <p style="margin:0 0 8px;font-size:13px;color:#666;">If the button above does not work, copy and paste this URL into your browser:</p>
        <p style="margin:0 0 24px;font-size:13px;color:#4f46e5;word-break:break-all;">${viewUrl}</p>
        <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;" />
        <p style="margin:0;font-size:11px;color:#999;line-height:1.6;">
          <strong>Disclaimer:</strong> This report is confidential and intended solely for the use of the addressed individual.
          Laboratory results should be interpreted in conjunction with clinical findings. Reference ranges may vary by age,
          sex, and methodology. Please contact the laboratory at (555) 234-5678 for any questions regarding this report.
          Do not reply to this email.
        </p>
      </td>
    </tr>
    <tr>
      <td style="background:#f9fafb;padding:16px 32px;text-align:center;">
        <p style="margin:0;font-size:11px;color:#aaa;">&copy; ${new Date().getFullYear()} ${lab}. All rights reserved.</p>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const record: EmailRecord = {
    id: crypto.randomUUID(),
    to: input.to,
    subject: `Your Lab Results Are Ready — ${lab}`,
    body,
    status: "sent",
    sentAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    reportId: input.reportId,
    patientId: input.patientId,
  };

  emailLog.push(record);
  return record;
}

export function listEmails(filters?: {
  patientId?: string;
  reportId?: string;
}): EmailRecord[] {
  return emailLog.filter((email) => {
    if (filters?.patientId && email.patientId !== filters.patientId) return false;
    if (filters?.reportId && email.reportId !== filters.reportId) return false;
    return true;
  });
}

export function getEmailById(id: string): EmailRecord | null {
  return emailLog.find((email) => email.id === id) ?? null;
}
