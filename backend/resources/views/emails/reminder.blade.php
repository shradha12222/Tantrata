<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Tantrata Reminder</title>
</head>
<body style="font-family: Arial, sans-serif; background: #f8fafc; color: #1e293b; padding: 24px;">
  <div style="max-width: 560px; margin: 0 auto; background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
    <div style="background: #111827; color: #ffffff; padding: 18px 24px;">
      <h2 style="margin: 0; font-size: 18px;">Tantrata Solution Pvt Ltd. — Reminder</h2>
    </div>
    <div style="padding: 24px;">
      <p style="margin-top: 0; font-size: 15px; font-weight: 700;">{{ $reminder->title }}</p>
      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        <tr><td style="padding: 6px 0; color: #64748b;">Client:</td><td style="padding: 6px 0; font-weight: 600;">{{ $reminder->client?->name ?? '-' }}</td></tr>
        <tr><td style="padding: 6px 0; color: #64748b;">Category:</td><td style="padding: 6px 0;">{{ $reminder->category }}</td></tr>
        <tr><td style="padding: 6px 0; color: #64748b;">Due Date:</td><td style="padding: 6px 0; font-weight: 600;">{{ $reminder->due_date?->format('d M Y') }}</td></tr>
        <tr><td style="padding: 6px 0; color: #64748b;">Reminder Date:</td><td style="padding: 6px 0;">{{ $reminder->reminder_date?->format('d M Y') }}</td></tr>
        <tr><td style="padding: 6px 0; color: #64748b;">Priority:</td><td style="padding: 6px 0; text-transform: uppercase; font-weight: 600;">{{ $reminder->priority }}</td></tr>
        <tr><td style="padding: 6px 0; color: #64748b;">Stage:</td><td style="padding: 6px 0;">{{ $stage }}</td></tr>
      </table>
      @if($reminder->description)
        <p style="margin-top: 16px; padding: 12px; background: #f8fafc; border-radius: 8px; font-size: 13px; color: #334155;">
          {{ $reminder->description }}
        </p>
      @endif
    </div>
  </div>
</body>
</html>
