import nodemailer from 'nodemailer'

type BookingMailData = {
  to: string
  clientName: string
  serviceName: string
  barberName: string
  bookingDate: string
  bookingTime: string
}

const smtpHost = process.env.SMTP_HOST
const smtpPort = Number(process.env.SMTP_PORT || 587)
const smtpUser = process.env.SMTP_USER
const smtpPass = process.env.SMTP_PASS
const smtpSecure = String(process.env.SMTP_SECURE || 'false') === 'true'
const mailFrom = process.env.MAIL_FROM || 'wteuberw@gmail.com'

const isEmailConfigured = () => {
  return Boolean(smtpHost && smtpUser && smtpPass && mailFrom)
}

const getTransporter = () => {
  return nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpSecure,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  })
}

const sendMail = async ({ to, subject, html, text }: { to: string; subject: string; html: string; text: string }) => {
  if (!isEmailConfigured()) {
    console.warn('Email not configured. Missing SMTP env vars.')
    return false
  }

  const transporter = getTransporter()
  await transporter.sendMail({
    from: mailFrom,
    to,
    subject,
    html,
    text,
  })
  return true
}

export const sendBookingConfirmationEmail = async (data: BookingMailData) => {
  const subject = 'Tu turno esta confirmado'
  const text = `Hola ${data.clientName}, tu turno fue confirmado. Servicio: ${data.serviceName}. Barbero: ${data.barberName}. Fecha: ${data.bookingDate}. Hora: ${data.bookingTime}.`
  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111;">
      <h2 style="margin-bottom: 8px;">Turno confirmado</h2>
      <p>Hola <strong>${data.clientName}</strong>, tu pago fue aprobado y tu turno quedo confirmado.</p>
      <ul>
        <li><strong>Servicio:</strong> ${data.serviceName}</li>
        <li><strong>Barbero:</strong> ${data.barberName}</li>
        <li><strong>Fecha:</strong> ${data.bookingDate}</li>
        <li><strong>Hora:</strong> ${data.bookingTime}</li>
      </ul>
      <p>Gracias por reservar con nosotros.</p>
    </div>
  `

  return sendMail({ to: data.to, subject, html, text })
}

export const sendBookingCancelledEmail = async (data: BookingMailData) => {
  const subject = 'Tu turno fue cancelado'
  const text = `Hola ${data.clientName}, tu turno fue cancelado por la barberia. Servicio: ${data.serviceName}. Barbero: ${data.barberName}. Fecha: ${data.bookingDate}. Hora: ${data.bookingTime}.`
  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111;">
      <h2 style="margin-bottom: 8px;">Turno cancelado</h2>
      <p>Hola <strong>${data.clientName}</strong>, lamentablemente tu turno fue cancelado por la barberia.</p>
      <ul>
        <li><strong>Servicio:</strong> ${data.serviceName}</li>
        <li><strong>Barbero:</strong> ${data.barberName}</li>
        <li><strong>Fecha:</strong> ${data.bookingDate}</li>
        <li><strong>Hora:</strong> ${data.bookingTime}</li>
      </ul>
      <p>Si queres, podes responder este correo para reprogramar tu turno.</p>
    </div>
  `

  return sendMail({ to: data.to, subject, html, text })
}
