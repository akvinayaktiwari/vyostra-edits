import { GetCommand, PutCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb'
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb'
import { getDynamoClient } from '../lib/clients.js'
import { requireEnv } from '../lib/env.js'
import type { PurchaseRecord } from '../types/index.js'

// Single table. Items:
//   pk = PURCHASE#<razorpay order or subscription id>, sk = META  -> a purchase
//   pk = COUNTER,                                      sk = LIFETIME -> { soldCount }

const COUNTER_KEY = { pk: 'COUNTER', sk: 'LIFETIME' } as const

function tableName(): string {
  return requireEnv('DYNAMODB_TABLE_PURCHASES')
}

function purchaseKey(providerId: string): { pk: string; sk: string } {
  return { pk: `PURCHASE#${providerId}`, sk: 'META' }
}

export async function savePurchase(record: PurchaseRecord): Promise<void> {
  await getDynamoClient().send(
    new PutCommand({ TableName: tableName(), Item: { ...purchaseKey(record.providerId), ...record } })
  )
}

export async function getPurchase(providerId: string): Promise<PurchaseRecord | null> {
  const res = await getDynamoClient().send(new GetCommand({ TableName: tableName(), Key: purchaseKey(providerId) }))
  if (!res.Item) return null
  const { pk: _pk, sk: _sk, ...record } = res.Item
  return record as PurchaseRecord
}

/** Flips created -> paid exactly once. Returns false if it was already paid (idempotent retries). */
export async function markPaid(providerId: string, paymentId: string, paidAt: string): Promise<boolean> {
  try {
    await getDynamoClient().send(
      new UpdateCommand({
        TableName: tableName(),
        Key: purchaseKey(providerId),
        UpdateExpression: 'SET #s = :paid, paymentId = :pid, paidAt = :at',
        ConditionExpression: 'attribute_exists(pk) AND #s <> :paid',
        ExpressionAttributeNames: { '#s': 'status' },
        ExpressionAttributeValues: { ':paid': 'paid', ':pid': paymentId, ':at': paidAt },
      })
    )
    return true
  } catch (error) {
    if (error instanceof ConditionalCheckFailedException) return false
    throw error
  }
}

export async function markCancelled(providerId: string): Promise<void> {
  await getDynamoClient().send(
    new UpdateCommand({
      TableName: tableName(),
      Key: purchaseKey(providerId),
      UpdateExpression: 'SET #s = :cancelled',
      ConditionExpression: 'attribute_exists(pk)',
      ExpressionAttributeNames: { '#s': 'status' },
      ExpressionAttributeValues: { ':cancelled': 'cancelled' },
    })
  )
}

export async function getLifetimeSoldCount(): Promise<number> {
  const res = await getDynamoClient().send(new GetCommand({ TableName: tableName(), Key: COUNTER_KEY }))
  const count = res.Item?.soldCount
  return typeof count === 'number' ? count : 0
}

export async function incrementLifetimeSold(): Promise<void> {
  await getDynamoClient().send(
    new UpdateCommand({
      TableName: tableName(),
      Key: COUNTER_KEY,
      UpdateExpression: 'ADD soldCount :one',
      ExpressionAttributeValues: { ':one': 1 },
    })
  )
}
