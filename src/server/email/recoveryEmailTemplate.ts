/** HTML for password recovery (light-locked, single-column, no gradients). */
export const RECOVERY_EMAIL_HTML = `<!DOCTYPE html>
<html lang="ru" style="color-scheme: light only;">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light only">
  <meta name="supported-color-schemes" content="light only">
  <title>Восстановление пароля — АйДаУмничка</title>
  <style>
    :root { color-scheme: light only; }
    @media (prefers-color-scheme: dark) {
      body, .email-bg { background-color: #F7F4EF !important; }
      .email-card { background-color: #FFFFFF !important; border-color: #EDE4D8 !important; }
      .email-header { background-color: #FFF8F1 !important; border-color: #EDE4D8 !important; }
      .email-footer { background-color: #FAF7F2 !important; border-color: #EDE4D8 !important; }
      .text-dark { color: #161F38 !important; }
      .text-body { color: #4A5568 !important; }
      .text-muted { color: #8C8278 !important; }
    }
  </style>
</head>
<body bgcolor="#F7F4EF" class="email-bg" style="margin:0;padding:0;background-color:#F7F4EF;-webkit-text-size-adjust:100%;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">Ссылка для смены пароля в АйДаУмничка</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F7F4EF" class="email-bg" style="background-color:#F7F4EF;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#FFFFFF" class="email-card" style="max-width:500px;background-color:#FFFFFF;border:1px solid #EDE4D8;border-radius:24px;overflow:hidden;">
          <tr>
            <td align="center" bgcolor="#FFF8F1" class="email-header" style="background-color:#FFF8F1;padding:28px 32px 22px;border-bottom:1px solid #EDE4D8;">
              <img src="__EMAIL_LOGO_URL__" alt="АйДаУмничка" width="88" height="88" style="display:block;margin:0 auto;width:88px;height:88px;border-radius:50%;border:3px solid #FFFFFF;background-color:#FFFFFF;outline:none;text-decoration:none;object-fit:cover;" />
              <div class="text-dark" style="margin-top:12px;font-size:16px;font-weight:800;color:#161F38;letter-spacing:-0.01em;">АйДаУмничка</div>
            </td>
          </tr>
          <tr>
            <td bgcolor="#FFFFFF" class="email-card" style="background-color:#FFFFFF;padding:32px 32px 12px;">
              <h1 class="text-dark" style="margin:0;font-size:21px;font-weight:800;color:#161F38;line-height:1.3;">Смена пароля</h1>
              <p class="text-body" style="margin:14px 0 0;font-size:15px;line-height:1.6;color:#4A5568;">Для аккаунта <strong class="text-dark" style="color:#161F38;">{{ .Email }}</strong> запрошен новый пароль.</p>
              <p class="text-body" style="margin:10px 0 0;font-size:15px;line-height:1.6;color:#4A5568;">Нажмите на кнопку ниже, чтобы задать новый пароль. Если вы этого не делали, просто удалите письмо.</p>
            </td>
          </tr>
          <tr>
            <td align="center" bgcolor="#FFFFFF" class="email-card" style="background-color:#FFFFFF;padding:18px 32px 30px;">
              <a href="{{ .ConfirmationURL }}" style="display:inline-block;background-color:#F97A52;color:#FFFFFF;text-decoration:none;font-weight:800;font-size:15px;padding:14px 36px;border-radius:999px;mso-padding-alt:0;">Задать новый пароль</a>
            </td>
          </tr>
          <tr>
            <td align="center" bgcolor="#FAF7F2" class="email-footer" style="background-color:#FAF7F2;border-top:1px solid #EDE4D8;padding:18px 32px;">
              <p class="text-muted" style="margin:0;font-size:12px;line-height:1.5;color:#8C8278;">Кнопка не открывается? <a href="{{ .ConfirmationURL }}" style="color:#F97A52;text-decoration:underline;font-weight:600;">Перейти по ссылке</a></p>
              <p class="text-muted" style="margin:8px 0 0;font-size:11px;color:#A89F96;">© АйДаУмничка • Детский развивающий центр</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
