import {
    IsString,
    IsNumber,
    IsNotEmpty,
    IsOptional,
    IsIn
} from 'class-validator';

export class SePayWebhookDto {
    @IsNumber()
    @IsNotEmpty()
    id: number; // ID giao dịch trên hệ thống SePay

    @IsString()
    @IsNotEmpty()
    gateway: string; // Tên ngân hàng (VD: Vietcombank, MBBank)

    @IsString()
    @IsNotEmpty()
    transactionDate: string; // Thời gian giao dịch (VD: 2023-10-25 14:30:00)

    @IsString()
    @IsNotEmpty()
    accountNumber: string; // Số tài khoản ngân hàng của bạn nhận tiền

    @IsString()
    @IsOptional()
    subAccount?: string; // Tài khoản phụ (nếu có dùng SePay sub-account)

    @IsString()
    @IsIn(['in', 'out'])
    @IsNotEmpty()
    transferType: string; // Loại giao dịch: 'in' (tiền vào) hoặc 'out' (tiền ra)

    @IsNumber()
    @IsNotEmpty()
    transferAmount: number; // Số tiền giao dịch (Cực kỳ quan trọng để check đủ tiền)

    @IsNumber()
    @IsOptional()
    accumulatedBalance?: number; // Số dư tài khoản sau giao dịch (tùy chọn)

    @IsString()
    @IsOptional()
    code?: string; // Mã code riêng của SePay (nếu có)

    @IsString()
    @IsNotEmpty()
    content: string; // Nội dung chuyển khoản (Dùng để bóc tách mã YOUTUBE 1024)

    @IsString()
    @IsOptional()
    referenceNumber?: string; // Mã tham chiếu của ngân hàng (Dùng làm Idempotency Key chống trùng)

    @IsString()
    @IsOptional()
    body?: string; // Nội dung tin nhắn SMS gốc nguyên bản từ ngân hàng (tuỳ chọn)
}