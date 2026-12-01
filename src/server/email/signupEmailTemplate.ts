/** HTML for signup email confirmation. */
export const SIGNUP_EMAIL_HTML = `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <meta name="supported-color-schemes" content="light">
  <title>Подтверждение регистрации</title>
</head>
<body style="margin:0;padding:0;background:#FFF7EE;-webkit-text-size-adjust:100%;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">Подтвердите почту для входа в личный кабинет АйДаУмничка</div>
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
              <h1 style="margin:0;font-size:20px;font-weight:800;color:#161F38;line-height:1.3;">Подтверждение регистрации</h1>
              <p style="margin:16px 0 0;font-size:14px;line-height:1.65;color:#54607B;">Добро пожаловать в «АйДаУмничка»!</p>
              <p style="margin:16px 0 0;font-size:14px;line-height:1.65;color:#54607B;">Для завершения регистрации адреса <strong style="color:#161F38;">{{ .Email }}</strong> нажмите кнопку ниже.</p>
              <p style="margin:16px 0 0;font-size:14px;line-height:1.65;color:#54607B;">После подтверждения вы сможете войти в свой личный кабинет.</p>
            </td>
          </tr>
          <tr>
            <td style="padding:12px 32px 8px;text-align:center;">
              <a href="{{ .ConfirmationURL }}" style="display:inline-block;background:#F97A52;color:#ffffff;text-decoration:none;font-weight:800;font-size:14px;padding:14px 36px;border-radius:999px;mso-padding-alt:0;">Подтвердить почту</a>
            </td>
          </tr>
          <tr>
            <td style="padding:8px 32px 20px;">
              <p style="margin:0;font-size:11px;line-height:1.5;color:#9E9085;">Если кнопка не открывается, скопируйте ссылку в браузер:</p>
              <p style="margin:8px 0 0;font-size:10px;line-height:1.4;word-break:break-all;color:#7E8AA5;">{{ .ConfirmationURL }}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
