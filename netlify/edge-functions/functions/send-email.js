const nodemailer = require('nodemailer');

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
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

    // Анти-спам: если скрытое поле заполнено ботом — имитируем успех без отправки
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

    const mailTo = process.env.MAIL_TO || process.env.SMTP_USER;

    await transporter.sendMail({
      from: `"Сайт адвоката" <${process.env.SMTP_USER}>`,
      to: mailTo,
      subject: `Нова заявка з сайту від ${name}`,
      text: [
        'Нове повідомлення з сайту адвоката:',
        '',
        `Ім'я клієнта: ${name}`,
        `Телефон або месенджер: ${phone}`,
        '',
        'Суть звернення:',
        message
      ].join('\n'),
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; color: #222; line-height: 1.6;">
          <h2 style="color: #8c6d3b; border-bottom: 1px solid #e5d5b5; padding-bottom: 10px;">
            Нова заявка з сайту адвоката
          </h2>
          <p><strong>Ім'я клієнта:</strong> ${escapeHtml(name)}</p>
          <p><strong>Телефон або месенджер:</strong> ${escapeHtml(phone)}</p>
          <p><strong>Суть звернення:</strong></p>
          <div style="background: #f9f7f3; border-left: 3px solid #c5a065; padding: 12px 16px; white-space: pre-wrap;">${escapeHtml(message)}</div>
        </div>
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
