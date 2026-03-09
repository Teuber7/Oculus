import { MercadoPagoConfig } from 'mercadopago'

const accessToken =
  process.env.MP_ACCESS_TOKEN ||
  process.env.MERCADOPAGO_ACCESS_TOKEN ||
  ''

export const mpClient = accessToken
  ? new MercadoPagoConfig({ accessToken })
  : null
