import { ComponentType } from 'react'

export interface ObjectMultiLanguageProps {
  [x: string]: string
}

export interface KeyAbleProps {
  [key: string]: any
}

export interface BaseResponseData<T> {
  statusCode: number
  message?: string
  error?: string
  data: T
}

export type ResponseDataList<T> = {
  statusCode: number
  data: {
    pageData: T
    pageNum: number
    total: number
  }
}

export type PaginationType = {
  pageNum: number
  total: number
}

export type HOCControllerInterface = ComponentType<any>

export interface DataListInterface<T> {
  pageData: T
  pagination: PaginationType
}

export enum SortOrderEnum {
  ASC = 'ASC',
  DESC = 'DESC',
}

export enum ProgressSendTxStatusEnum {
  DEFAULT = 'default',
  PROGRESSING = 'progressing',
  SUCCESS = 'success',
  FAILED = 'failed',
}

export enum PositionSummaryTabsEnum {
  Positions = 'Positions',
  Campaigns = 'Campaigns',
  OpenOrder = 'Open Orders',
}

export enum SupportedTokenEnum {
  USDC = 'USDC',
  JUP_USD = 'JupUSD',
  SOL = 'SOL',
  SEE = 'SEE',
}
