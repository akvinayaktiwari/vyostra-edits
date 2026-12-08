import Razorpay from 'razorpay'
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb'
import { requireEnv } from './env.js'

let razorpay: Razorpay | null = null
let dynamo: DynamoDBDocumentClient | null = null

export function getRazorpayClient(): Razorpay {
  if (!razorpay) {
    razorpay = new Razorpay({
      key_id: requireEnv('RAZORPAY_KEY_ID'),
      key_secret: requireEnv('RAZORPAY_KEY_SECRET'),
    })
  }
  return razorpay
}

export function getDynamoClient(): DynamoDBDocumentClient {
  if (!dynamo) {
    const base = new DynamoDBClient({ region: requireEnv('AWS_REGION') })
    dynamo = DynamoDBDocumentClient.from(base, { marshallOptions: { removeUndefinedValues: true } })
  }
  return dynamo
}
