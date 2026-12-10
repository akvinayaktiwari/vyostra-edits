import { DeleteCommand, GetCommand, PutCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb'
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb'
import { getDynamoClient } from '../lib/clients.js'
import { requireEnv } from '../lib/env.js'
import type { AccessTokenRecord, DeviceRequest, DeviceStatus } from '../types/index.js'

// Same single table as purchases:
//   pk = DEVICE#<user code>, sk = META          -> an install/app sign-in waiting for approval (expires via `ttl`)
//   pk = TOKEN#<sha256 of token>, sk = META     -> an access token for downloads and the licence check

function tableName(): string {
  return requireEnv('DYNAMODB_TABLE_PURCHASES')
}

const deviceKey = (userCode: string) => ({ pk: `DEVICE#${userCode}`, sk: 'META' })
const tokenKey = (tokenHash: string) => ({ pk: `TOKEN#${tokenHash}`, sk: 'META' })
const ttlSeconds = (ms: number) => Math.ceil(ms / 1000)

export async function saveDevice(request: DeviceRequest): Promise<void> {
  const Item = { ...deviceKey(request.userCode), ...request, ttl: ttlSeconds(request.expiresAt) }
  await getDynamoClient().send(new PutCommand({ TableName: tableName(), Item, ConditionExpression: 'attribute_not_exists(pk)' }))
}

export async function getDevice(userCode: string): Promise<DeviceRequest | null> {
  const res = await getDynamoClient().send(new GetCommand({ TableName: tableName(), Key: deviceKey(userCode) }))
  if (!res.Item) return null
  const item = res.Item
  return {
    userCode: String(item.userCode),
    secretHash: String(item.secretHash),
    status: item.status as DeviceStatus,
    createdAt: String(item.createdAt),
    expiresAt: Number(item.expiresAt),
    email: typeof item.email === 'string' ? item.email : null,
    pendingToken: typeof item.pendingToken === 'string' ? item.pendingToken : null,
  }
}

/** pending -> approved/denied exactly once. Returns false if it was already decided. */
export async function decideDevice(userCode: string, status: 'approved' | 'denied', email: string, pendingToken: string | null): Promise<boolean> {
  try {
    await getDynamoClient().send(
      new UpdateCommand({
        TableName: tableName(),
        Key: deviceKey(userCode),
        UpdateExpression: 'SET #s = :status, email = :email, pendingToken = :token',
        ConditionExpression: 'attribute_exists(pk) AND #s = :pending',
        ExpressionAttributeNames: { '#s': 'status' },
        ExpressionAttributeValues: { ':status': status, ':email': email, ':token': pendingToken, ':pending': 'pending' },
      })
    )
    return true
  } catch (error) {
    if (error instanceof ConditionalCheckFailedException) return false
    throw error
  }
}

/** The token is handed over once: the row is removed when the client collects it. */
export async function deleteDevice(userCode: string): Promise<void> {
  await getDynamoClient().send(new DeleteCommand({ TableName: tableName(), Key: deviceKey(userCode) }))
}

export async function saveAccessToken(record: AccessTokenRecord): Promise<void> {
  await getDynamoClient().send(new PutCommand({ TableName: tableName(), Item: { ...tokenKey(record.tokenHash), ...record } }))
}

export async function getAccessToken(tokenHash: string): Promise<AccessTokenRecord | null> {
  const res = await getDynamoClient().send(new GetCommand({ TableName: tableName(), Key: tokenKey(tokenHash) }))
  if (!res.Item) return null
  const source = res.Item.source === 'personal' ? 'personal' : 'device'
  return { tokenHash, email: String(res.Item.email), source, createdAt: String(res.Item.createdAt) }
}
