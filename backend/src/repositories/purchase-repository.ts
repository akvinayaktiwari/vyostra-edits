import { DeleteCommand, GetCommand, PutCommand, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb'
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb'
import { getDynamoClient } from '../lib/clients.js'
import { requireEnv } from '../lib/env.js'
import type { OwnedPurchase, PendingCheckout, PurchaseRecord } from '../types/index.js'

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

// Owner index: pk = OWNER#<email>, sk = PURCHASE#<provider id>. Written when a purchase is paid,
// so the Account page can list a signed-in person's licences with one Query.

function ownerKey(email: string, providerId: string): { pk: string; sk: string } {
  return { pk: `OWNER#${email}`, sk: `PURCHASE#${providerId}` }
}

export async function saveOwnerLink(purchase: OwnedPurchase, email: string): Promise<void> {
  await getDynamoClient().send(
    new PutCommand({ TableName: tableName(), Item: { ...ownerKey(email, purchase.providerId), ...purchase } })
  )
}

export async function listOwnedPurchases(email: string): Promise<OwnedPurchase[]> {
  const res = await getDynamoClient().send(
    new QueryCommand({
      TableName: tableName(),
      KeyConditionExpression: 'pk = :pk AND begins_with(sk, :prefix)',
      ExpressionAttributeValues: { ':pk': `OWNER#${email}`, ':prefix': 'PURCHASE#' },
    })
  )
  return (res.Items ?? []).map((item) => ({
    providerId: String(item.providerId),
    plan: item.plan as OwnedPurchase['plan'],
    licenseKey: String(item.licenseKey),
    status: item.status as OwnedPurchase['status'],
    paidAt: typeof item.paidAt === 'string' ? item.paidAt : null,
    periodEnd: typeof item.periodEnd === 'string' ? item.periodEnd : null,
  }))
}

/** Records the end of a subscription's paid period on both the purchase and the owner row. */
export async function setPeriodEnd(providerId: string, email: string, periodEnd: string): Promise<void> {
  const update = (Key: { pk: string; sk: string }) =>
    getDynamoClient().send(
      new UpdateCommand({
        TableName: tableName(),
        Key,
        UpdateExpression: 'SET periodEnd = :end',
        ConditionExpression: 'attribute_exists(pk)',
        ExpressionAttributeValues: { ':end': periodEnd },
      })
    )
  await Promise.all([update(purchaseKey(providerId)), update(ownerKey(email, providerId))])
}

// Watch lists for the reconcile job, so payments are confirmed by asking Razorpay rather than by a webhook:
//   pk = PENDING,      sk = <createdAt>#<provider id>  -> an unpaid checkout
//   pk = SUBSCRIPTION, sk = <subscription id>          -> a paid subscription still being watched for its end

const PENDING_PK = 'PENDING'
const SUBSCRIPTION_PK = 'SUBSCRIPTION'

export async function savePendingCheckout(pending: PendingCheckout): Promise<void> {
  const Item = { pk: PENDING_PK, sk: `${pending.createdAt}#${pending.providerId}`, ...pending }
  await getDynamoClient().send(new PutCommand({ TableName: tableName(), Item }))
}

export async function deletePendingCheckout(pending: PendingCheckout): Promise<void> {
  const Key = { pk: PENDING_PK, sk: `${pending.createdAt}#${pending.providerId}` }
  await getDynamoClient().send(new DeleteCommand({ TableName: tableName(), Key }))
}

export async function listPendingCheckouts(): Promise<PendingCheckout[]> {
  const res = await getDynamoClient().send(
    new QueryCommand({ TableName: tableName(), KeyConditionExpression: 'pk = :pk', ExpressionAttributeValues: { ':pk': PENDING_PK } })
  )
  return (res.Items ?? []).map((item) => ({
    providerId: String(item.providerId),
    kind: item.kind === 'subscription' ? 'subscription' : 'order',
    createdAt: String(item.createdAt),
  }))
}

export async function watchSubscription(providerId: string): Promise<void> {
  await getDynamoClient().send(new PutCommand({ TableName: tableName(), Item: { pk: SUBSCRIPTION_PK, sk: providerId, providerId } }))
}

export async function unwatchSubscription(providerId: string): Promise<void> {
  await getDynamoClient().send(new DeleteCommand({ TableName: tableName(), Key: { pk: SUBSCRIPTION_PK, sk: providerId } }))
}

export async function listWatchedSubscriptions(): Promise<string[]> {
  const res = await getDynamoClient().send(
    new QueryCommand({ TableName: tableName(), KeyConditionExpression: 'pk = :pk', ExpressionAttributeValues: { ':pk': SUBSCRIPTION_PK } })
  )
  return (res.Items ?? []).map((item) => String(item.providerId))
}
