/** HTML for signup email confirmation with 6-digit OTP code + fallback button. */
export const SIGNUP_EMAIL_HTML = `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <meta name="supported-color-schemes" content="light">
  <title>Код подтверждения регистрации</title>
</head>
<body style="margin:0;padding:0;background:#FFF7EE;-webkit-text-size-adjust:100%;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">Ваш 6-значный код подтверждения регистрации в АйДаУмничка</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#FFF7EE;padding:36px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;background:#FFFFFF;border:1px solid #F2DECE;border-radius:24px;overflow:hidden;">
          <tr>
            <td style="background:#FDEFEA;padding:24px 32px 20px;text-align:center;border-bottom:1px solid #F2DECE;">
              <img src="__EMAIL_LOGO_URL__" alt="АйДаУмничка" width="168" style="display:block;margin:0 auto 14px;max-width:168px;width:168px;height:auto;border:0;outline:none;text-decoration:none;" />
              <div style="font-size:11px;font-weight:600;color:#6B758E;text-transform:uppercase;letter-spacing:0.08em;">личный кабинет</div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px 8px;">
              <h1 style="margin:0;font-size:20px;font-weight:800;color:#161F38;line-height:1.3;">Код подтверждения регистрации</h1>
              <p style="margin:16px 0 0;font-size:14px;line-height:1.65;color:#54607B;">Добро пожаловать в «АйДаУмничка»!</p>
              <p style="margin:12px 0 0;font-size:14px;line-height:1.65;color:#54607B;">Введите этот <strong>6-значный код</strong> на странице регистрации для адреса <strong style="color:#161F38;">{{ .Email }}</strong>:</p>
            </td>
          </tr>
          <tr>
            <td style="padding:18px 32px;text-align:center;">
              <div style="display:inline-block;background:#FFF7EE;border:2px dashed #F97A52;border-radius:16px;padding:14px 28px;font-family:monospace;font-size:30px;font-weight:900;letter-spacing:8px;color:#161F38;">{{ .Token }}</div>
            </td>
          </tr>
          <tr>
            <td style="padding:4px 32px 12px;text-align:center;">
              <p style="margin:0 0 12px;font-size:12px;line-height:1.5;color:#7E8AA5;">Или просто нажмите на кнопку ниже:</p>
              <a href="{{ .ConfirmationURL }}" style="display:inline-block;background:#F97A52;color:#ffffff;text-decoration:none;font-weight:800;font-size:14px;padding:12px 32px;border-radius:999px;mso-padding-alt:0;">Подтвердить почту</a>
            </td>
          </tr>
          <tr>
            <td style="padding:8px 32px 20px;">
              <p style="margin:0;font-size:11px;line-height:1.5;color:#9E9085;">Если вы не регистрировались на платформе, просто проигнорируйте это письмо.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
