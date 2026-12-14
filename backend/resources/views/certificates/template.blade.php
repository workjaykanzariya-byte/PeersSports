<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <style>
    body { font-family: DejaVu Sans, sans-serif; background: #F8FAFC; color: #0F172A; margin: 0; padding: 36px; }
    .card { border: 6px solid #1D4ED8; border-radius: 18px; background: #FFFFFF; padding: 48px; text-align: center; }
    .brand { font-size: 20px; font-weight: bold; color: #1D4ED8; letter-spacing: 2px; text-transform: uppercase; }
    .title { font-size: 40px; font-weight: bold; margin: 18px 0 8px; color: #0F172A; }
    .sub { font-size: 16px; color: #64748B; }
    .name { font-size: 32px; font-weight: bold; color: #E11D48; margin: 28px 0 12px; }
    .meta { font-size: 14px; color: #64748B; margin-top: 32px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="brand">Peers Sports · Official Certificate</div>
    <div class="title">Certificate of {{ $certificate->achievement }}</div>
    <div class="sub">This is proudly presented to</div>
    <div class="name">{{ $certificate->recipient_name }}</div>
    <div class="sub">
      for participating in <strong>{{ $tournament?->title ?? 'Peers Sports Championship' }}</strong>
      ({{ ucfirst($tournament?->sport ?? 'Multi-Sport') }} · {{ $tournament?->city ?? 'India' }})
    </div>
    <div class="meta">
      Verification Code: <strong>{{ $certificate->verification_code }}</strong> · Issued {{ $certificate->issued_at->format('d M Y') }} · peerssports.com
    </div>
  </div>
</body>
</html>
