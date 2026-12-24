const nodemailer = require('nodemailer');

let siteContent = {};
try {
  siteContent = require('../../data/content.json');
} catch (e) {
  siteContent = {};
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function formatContactHtml(rawContact) {
  const escaped = escapeHtml(rawContact);
  const trimmed = rawContact.trim();

  if (/^@[a-zA-Z0-9_]{4,32}$/.test(trimmed)) {
    const username = trimmed.slice(1);
    return `<a href="https://t.me/${encodeURIComponent(username)}" style="color: #9a7840; text-decoration: none; font-weight: 600;">${escaped}</a>`;
  }

  const digitsOnly = trimmed.replace(/[^\d+]/g, '');
  if (digitsOnly.length >= 9) {
    return `<a href="tel:${escapeHtml(digitsOnly)}" style="color: #9a7840; text-decoration: none; font-weight: 600;">${escaped}</a>`;
  }

  return `<span style="color: #111111; font-weight: 600;">${escaped}</span>`;
}

function getKyivTimestamp() {
  return new Intl.DateTimeFormat('uk-UA', {
    timeZone: 'Europe/Kyiv',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date());
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method Not Allowed' })
    };
  }

  try {
    const data = JSON.parse(event.body || '{}');
    const name = String(data.user_name || '').trim();
    const phone = String(data.user_phone || '').trim();
    const message = String(data.message || '').trim();
    const honeypot = String(data.honeypot || '').trim();

    if (honeypot !== '') {
      return {
        statusCode: 200,
        body: JSON.stringify({ ok: true })
      };
    }

    if (!name || !phone || !message) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Заповніть усі обов’язкові поля.' })
      };
    }

    if (name.length > 150 || phone.length > 150 || message.length > 4000) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Перевищено допустиму довжину повідомлення.' })
      };
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT || 465),
      secure: Number(process.env.SMTP_PORT || 465) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    const cmsEmail = String(siteContent?.cta?.recipientEmail || '').trim();
    const mailTo = isValidEmail(cmsEmail)
      ? cmsEmail
      : (process.env.MAIL_TO || process.env.SMTP_USER);

    const submittedAt = getKyivTimestamp();

    await transporter.sendMail({
      from: `"Адвокат Рекуха О.В. | Сайт" <${process.env.SMTP_USER}>`,
      to: mailTo,
      subject: `Нове звернення на консультацію: ${name} (${phone})`,
      text: [
        'НОВЕ ЗВЕРНЕННЯ НА КОНСУЛЬТАЦІЮ',
        'Адвокат Рекуха Олена Володимирівна',
        '----------------------------------------',
        `Клієнт: ${name}`,
        `Контакт (телефон / месенджер): ${phone}`,
        `Дата та час звернення: ${submittedAt}`,
        '',
        'Суть звернення:',
        message,
        '----------------------------------------',
        'Надіслано через форму зворотного зв’язку на сайті.'
      ].join('\n'),
      html: `
        <!DOCTYPE html>
        <html lang="uk">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 24px 12px; background-color: #f3f1ed; font-family: 'Segoe UI', Arial, sans-serif; color: #1f1f1f;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e2d6c1; border-radius: 4px; overflow: hidden;">
            
            <tr>
              <td style="background-color: #111111; padding: 28px 32px; border-bottom: 3px solid #c5a065; text-align: left;">
                <div style="font-size: 10px; letter-spacing: 3px; text-transform: uppercase; color: #c5a065; font-weight: 700; margin-bottom: 6px;">
                  АДВОКАТСЬКА ПРАКТИКА
                </div>
                <div style="font-family: Georgia, 'Times New Roman', serif; font-size: 22px; font-style: italic; color: #ffffff; letter-spacing: 0.5px;">
                  Олена <span style="color: #c5a065; font-style: normal;">&amp;</span> Рекуха
                </div>
              </td>
            </tr>

            <tr>
              <td style="padding: 28px 32px 12px 32px;">
                <div style="display: inline-block; background-color: #faf6ef; border: 1px solid #e5d5b5; color: #8c6d3b; font-size: 11px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; padding: 5px 10px; border-radius: 2px; margin-bottom: 14px;">
                  Нова заявка з сайту
                </div>
                <h1 style="margin: 0; font-family: Georgia, 'Times New Roman', serif; font-size: 22px; font-weight: normal; color: #111111; line-height: 1.3;">
                  Запис на юридичну консультацію
                </h1>
              </td>
            </tr>

            <tr>
              <td style="padding: 16px 32px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; border-top: 1px solid #ece6db; border-bottom: 1px solid #ece6db;">
                  <tr>
                    <td style="padding: 12px 0; width: 38%; font-size: 13px; color: #6e6a63; vertical-align: top; border-bottom: 1px solid #f2eee6;">
                      Ім’я клієнта:
                    </td>
                    <td style="padding: 12px 0; font-size: 15px; color: #111111; font-weight: 600; vertical-align: top; border-bottom: 1px solid #f2eee6;">
                      ${escapeHtml(name)}
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 12px 0; width: 38%; font-size: 13px; color: #6e6a63; vertical-align: top; border-bottom: 1px solid #f2eee6;">
                      Телефон / месенджер:
                    </td>
                    <td style="padding: 12px 0; font-size: 15px; vertical-align: top; border-bottom: 1px solid #f2eee6;">
                      ${formatContactHtml(phone)}
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 12px 0; width: 38%; font-size: 13px; color: #6e6a63; vertical-align: top;">
                      Час звернення:
                    </td>
                    <td style="padding: 12px 0; font-size: 13px; color: #444444; vertical-align: top;">
                      ${escapeHtml(submittedAt)} (за Києвом)
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <tr>
              <td style="padding: 8px 32px 32px 32px;">
                <div style="font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #6e6a63; font-weight: 600; margin-bottom: 10px;">
                  Суть питання клієнта:
                </div>
                <div style="background-color: #faf8f5; border-left: 3px solid #c5a065; padding: 16px 20px; font-size: 15px; line-height: 1.6; color: #222222; white-space: pre-wrap;">${escapeHtml(message)}</div>
              </td>
            </tr>

            <tr>
              <td style="background-color: #f8f6f2; padding: 18px 32px; border-top: 1px solid #ece6db; font-size: 12px; color: #7a756c; line-height: 1.5;">
                Повідомлення сформовано автоматично через форму зворотного зв’язку на сайті адвоката Рекухи Олени Володимирівни.
              </td>
            </tr>

          </table>
        </body>
        </html>
      `
    });

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: true })
    };
  } catch (err) {
    console.error('Помилка відправки пошти:', err);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Помилка сервера при відправці листа.' })
    };
  }
};
