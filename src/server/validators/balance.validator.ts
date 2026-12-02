import { AppError } from '../middleware/apiErrors';

const MAX_BALANCE = 1000;
const MAX_DELTA = 500;

export interface AdminBalanceAdjustDTO {
  student_id?: string | null;
  amount: number;
  description?: string;
}

export function validateAdminBalanceAdjust(body: any): AdminBalanceAdjustDTO {
  if (!body || typeof body !== 'object') {
    throw new AppError('Некорректное тело запроса', 400);
  }

  if (body.amount === undefined || body.amount === null) {
    throw new AppError('Параметр amount обязателен', 400);
  }

  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || !Number.isInteger(amount) || Math.abs(amount) > MAX_DELTA) {
    throw new AppError(`Параметр amount должен быть целым числом от -${MAX_DELTA} до ${MAX_DELTA}`, 400);
  }

  return {
    student_id: body.student_id ? String(body.student_id) : null,
    amount,
    description: body.description ? String(body.description) : undefined,
  };
}

export interface StudentBalanceAdjustDTO {
  studentPublicId?: string;
  studentName?: string;
  amount?: number;
  newBalance?: number;
  description?: string;
}

export function validateStudentBalanceAdjust(body: any): StudentBalanceAdjustDTO {
  if (!body || typeof body !== 'object') {
    throw new AppError('Некорректное тело запроса', 400);
  }

  const studentPublicId = body.studentPublicId ? String(body.studentPublicId).trim() : undefined;
  const studentName = body.studentName ? String(body.studentName).trim() : undefined;

  if (!studentPublicId && !studentName) {
    throw new AppError('Параметр studentPublicId или studentName обязателен', 400);
  }

  let amount: number | undefined;
  if (body.amount !== undefined && body.amount !== null) {
    const parsedAmount = Number(body.amount);
    if (!Number.isFinite(parsedAmount) || !Number.isInteger(parsedAmount) || Math.abs(parsedAmount) > MAX_DELTA) {
      throw new AppError(`Параметр amount должен быть целым числом от -${MAX_DELTA} до ${MAX_DELTA}`, 400);
    }
    amount = parsedAmount;
  }

  let newBalance: number | undefined;
  if (body.newBalance !== undefined && body.newBalance !== null) {
    const parsedBal = Number(body.newBalance);
    if (!Number.isFinite(parsedBal) || !Number.isInteger(parsedBal) || parsedBal < 0 || parsedBal > MAX_BALANCE) {
      throw new AppError(`Параметр newBalance должен быть целым числом от 0 до ${MAX_BALANCE}`, 400);
    }
    newBalance = parsedBal;
  }

  if (amount === undefined && newBalance === undefined) {
    throw new AppError('Необходимо указать amount или newBalance', 400);
  }

  return {
    studentPublicId,
    studentName,
    amount,
    newBalance,
    description: body.description ? String(body.description) : undefined,
  };
}
