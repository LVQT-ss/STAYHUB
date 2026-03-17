import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable, map } from 'rxjs';

interface TransformedResponse<T> {
  success: boolean;
  data: T;
  meta?: Record<string, unknown>;
}

interface ResponseWithMeta<T> {
  data: T;
  meta: Record<string, unknown>;
}

function isResponseWithMeta<T>(value: unknown): value is ResponseWithMeta<T> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'data' in value &&
    'meta' in value
  );
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, TransformedResponse<T>> {
  intercept(
    _context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<TransformedResponse<T>> {
    return next.handle().pipe(
      map((responseData) => {
        if (isResponseWithMeta<T>(responseData)) {
          return {
            success: true,
            data: responseData.data,
            meta: responseData.meta,
          };
        }

        return {
          success: true,
          data: responseData,
        };
      }),
    );
  }
}
